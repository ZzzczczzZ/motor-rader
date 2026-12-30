import {build} from "esbuild";
import {readFileSync,writeFileSync,renameSync,mkdirSync,existsSync} from "node:fs";
import {resolve,dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {merge,empty} from "../lib/feed.ts";
import {instructions} from "../lib/instructions.ts";

process.chdir(resolve(dirname(fileURLToPath(import.meta.url)),".."));
const json=file=>JSON.parse(readFileSync(file,"utf8").replace(/^\uFEFF/,""));
const state="work/feed.json";
mkdirSync("work",{recursive:true});
let feed=existsSync(state)?json(state):merge(empty,json("lib/first-review.json"),"2026-12-30 08:16");
if(process.argv[2]==="review"){
  const local={...instructions,
    write:"在 motor-radar 目录以 UTF-8 保存 work/review.json。base 使用本次读取的版本号。verified 提交完整可投集合，原样的旧岗只写 ID 字符串，新增或实质变化的岗位填完整 job 对象。无法核验的旧岗从 verified 略去，明确关闭才把 ID 加入 closed。sources 只写实际检索的企业，note 记录覆盖范围。运行 node scripts/local.mjs update 后核对结果。不访问网站写接口。",
    body:{...instructions.body,base:feed.revision}
  };
  console.log(JSON.stringify({instructions:local,base:feed.revision,last:feed.runs[0],items:feed.items},null,2));
  process.exit(0);
}
if(process.argv[2]==="update"){
  feed=merge(feed,json("work/review.json"));
}
const bundle=await build({stdin:{contents:`
import {createRoot} from "react-dom/client";
import Dashboard from "./app/dashboard";
import {bj} from "./lib/feed";
const data=JSON.parse(document.querySelector("#feed").textContent);
createRoot(document.getElementById("app")).render(<Dashboard data={data} initialNow={bj()}/>);
`,loader:"tsx",resolveDir:process.cwd()},define:{"process.env.NODE_ENV":'"production"'},bundle:true,minify:true,write:false,platform:"browser",jsx:"automatic",target:"es2022"});
const toUrl=file=>"data:image/"+(file.endsWith("svg")?"svg+xml":file.endsWith("ico")?"x-icon":"png")+";base64,"+readFileSync("public/"+file).toString("base64");
const icon=toUrl("favicon.svg");
const icons=Object.fromEntries(["megmeet.png","sinee.ico","silan.ico","leadrive.ico","agibot.ico","fortior.ico","tars.png"].map(f=>["/brands/"+f,toUrl("brands/"+f)]));
const css=readFileSync("app/globals.css","utf8").replace("/motor.svg",toUrl("motor.svg"));
const assets=JSON.stringify({...icons,"/favicon.svg":icon});
const js=bundle.outputFiles[0].text.replaceAll("</script","<\\/script");
const html=s=>String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const last=feed.runs[0];
const visible=feed.items.filter(j=>[...last.added,...last.changes].includes(j.id)&&j.status==="open");
const fallback=`<main class="wrap"><h1>电机控制算法岗位</h1><p>2027 届硕士校招 · ${html(last.at)} 核验记录。请在官网确认最新状态。</p><br/><section class="jobs">${visible.map(j=>
  `<article><h2>${html(j.title)}</h2><p class="meta">${html(j.company)} · ${html(j.cities.join("、"))} · ${html(j.degree)}</p><p class="tags">${html(j.requirements)}</p><p class="why">${html(j.reason)}</p><footer><a class="official" href="${html(j.url)}" rel="noopener noreferrer" target="_blank">官方投递</a></footer></article>`).join("")||"本次暂无新增或有实质变化的岗位"}</section></main>`;
const body=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>电驱职讯 · 电机控制算法岗位</title><link rel="icon" href="${icon}"><style>${css}</style></head><body><div id="app">${fallback}</div><script id="feed" type="application/json">${JSON.stringify(feed).replaceAll("<","\\u003c")}</script><script>window.motorImages=${assets};</script><script>${js}</script></body></html>`;
const dest="../电驱职讯.html";
function output(f,s){writeFileSync(f+".tmp",s);renameSync(f+".tmp",f)}
output(dest,body);
output(state,JSON.stringify(feed,null,2));
console.log(JSON.stringify({revision:feed.revision,review:feed.runs[0].at,added:feed.runs[0].added.length,changed:feed.runs[0].changes.length,total:feed.runs[0].total,size:body.length}));
