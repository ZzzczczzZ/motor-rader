"use client";
import { useEffect, useState, useRef, type ReactNode } from "react";
import { Bookmark, History, Search, ChevronDown, X, Check, MapPin, Clock3, GraduationCap, LayoutGrid, List, CircleHelp, AudioLines, TimerReset, Building2, SlidersHorizontal, RotateCcw, BookOpenCheck, CalendarDays, CircleCheck, Link2, Target, CalendarClock, ShieldCheck, SearchX, Layers3, ClipboardList } from "lucide-react";
import { type Feed, type Item, type Run, available, bj } from "@/lib/feed";

const cityGroups=[
  ["一线城市","北京","上海","广州","深圳"],
  ["苏南","南京","苏州","无锡","常州","镇江"],
  ["成渝","成都","重庆"]
];
const directions=["PMSM","FOC","控制策略","ASW"];
const labels=["岗位推荐","我的收藏","检索记录"];

const cls=(on:boolean)=>on?"on":"";
const icons:Record<string,string>={"正弦电气":"sinee.ico","智元机器人":"agibot.ico","士兰微":"silan.ico","峰岹科技":"fortior.ico","臻驱科技":"leadrive.ico","它石智航":"tars.png","麦格米特":"megmeet.png"};
const localAssets = (globalThis as {motorImages?: Record<string,string>}).motorImages;
const favKey="motor.v1.marks";

function Logo({company}:{company:string}){
  const icon=icons[company];
  return <div aria-hidden className={"emblem "+(company==="小米集团"?"xiaomi":icon?.split(".")[0]||"generic")}>
    {company==="小米集团"?<svg viewBox="0 0 40 40" width="100%" height="100%" fill="#fff"><path d="M7 12h14c4.4 0 6.6 2.6 6.6 6.8v9.5h-4.7v-9c0-2-1-3.2-3.4-3.2h-7.8v12.2H7zm8 6.4h4.6v9.9H15zM30 12h4.6v16.3H30z"/></svg>:icon?<img src={localAssets?.["/brands/"+icon]??("/brands/"+icon)} alt=""/>:company.slice(0,1)}
  </div>
}
function Save({on,toggle}:{on:boolean;toggle:()=>void}){
  return <button className={"save "+cls(on)} onClick={toggle} title={on?"取消收藏":"收藏岗位"} aria-label={on?"取消收藏":"收藏岗位"} aria-pressed={on}><Bookmark size={21} fill={on?"currentColor":"none"}/></button>
}
function Tags({job,full=false}:{job:Item;full?:boolean}){
  return <div className="tags">{(full?job.tags:job.tags.slice(0,4)).map(t=><span key={t}>{t}</span>)}</div>
}
function Official({job}:{job:Item}){
  return <a onClick={e=>e.stopPropagation()} className="official" href={job.url} rel="noopener noreferrer" target="_blank"><Link2 size={17}/>官方投递</a>
}
function Meta({job}:{job:Item}){
  return <div className="meta"><strong>{job.company}</strong><span><MapPin/>{job.cities.join("、")}</span><span><GraduationCap/>{job.degree}</span></div>
}
function Status({job,live,initial}:{job:Item;live:boolean;initial:boolean}){
  const changed=job.kind==="changed";
  return <span className={"badge "+(!live?"off":changed?"changed":"")}>{!live?(job.status==="closed"?"已关闭":"待复核"):changed?"有变化":initial?"首次收录":"新增"}</span>
}

function Dialog({title,close,children}:{title:string;close:()=>void;children:ReactNode}){
  const el=useRef<HTMLDialogElement>(null);
  useEffect(()=>{const d=el.current!; d.showModal();const old=document.body.style.overflow;document.body.style.overflow="hidden";return ()=>{d.close();document.body.style.overflow=old}},[]);
  return <dialog ref={el} onCancel={close} aria-label={title} onClick={e=>{if(e.target===el.current)close()}}>
    <div className="paper">
      <header><h2>{title}</h2><button className="iconBtn" onClick={close} aria-label="关闭"><X size={22}/></button></header>
      {children}
    </div>
  </dialog>
}

function Rules(){
  return <div className="body rules">
    <h3><GraduationCap/>招聘对象</h3><p>2027 届硕士可以申请的正式校招，包括明确接受硕士的本科及以上岗位。只收录有届别依据的职位。</p>
    <h3><MapPin/>检索城市</h3><p>北京、上海、广州、深圳，苏南的南京、苏州、无锡、常州和镇江，成都、重庆，以及杭州、武汉、合肥、西安、长沙等一二线城市。</p>
    <h3><AudioLines/>技术范围</h3><p>关注 PMSM、FOC、电机控制策略及相关 ASW 开发。有明确算法开发职责的软硬件综合岗也会收录。排除纯 BSW 配置、纯测试和纯硬件岗。</p>
    <h3><ShieldCheck/>收录与复核</h3><p>以企业招聘页和官方投递系统为准。首次收录代表第一次发现该岗位。之后仅在地点、职责、核心要求、截止日等实质变化或确认重新开放时再推荐。暂时无法核验和已关闭的岗位不会出现在推荐中。</p>
    <h3><Clock3/>每日检索</h3><p>计划于每天北京时间 09:00 检索，结果以「检索记录」为准。官网可能随时调整状态，投递需你本人在官网完成。</p>
  </div>
}

function JobDetail({job,live,saved,toggle}:{job:Item;live:boolean;saved:boolean;toggle:()=>void}){
  return <>
    <div className="body">
      <div className="identity"><Logo company={job.company}/><div><h2>{job.title}</h2><Meta job={job}/></div></div>
      <Tags job={job} full/>
      {job.change&&<div className="delta">本次变化　{job.change}</div>}
      <h3><Target/>匹配理由</h3><p>{job.reason}</p>
      <h3><ClipboardList/>工作内容</h3><p>{job.work}</p>
      <h3><Layers3/>技术要求</h3><p>{job.requirements}</p>
      <h3><BookOpenCheck/>校招与投递核验</h3><p>{job.proof} {job.cohortUrl&&<a className="textBtn" target="_blank" rel="noopener noreferrer" href={job.cohortUrl}>校招简章</a>}</p>
      <div className="dates"><span>首次收录　{job.first}</span><span>最近核验　{job.seen}</span>{job.published&&<span>官网发布　{job.published}</span>}<span>截止时间　{job.deadline??"官网未注明"}</span></div>
    </div>
    <footer><Save on={saved} toggle={toggle}/><small>{live?"仅跳转至官网，需本人投递":"此岗位未通过当前开放状态核验"}</small>{live&&<Official job={job}/>}</footer>
  </>
}

export default function Dashboard({data,initialNow}:{data:Feed;initialNow:string}){
  const [now,setNow]=useState(initialNow),[nav,setNav]=useState(0),[tab,setTab]=useState(0);
  const [q,query]=useState(""),[city,setCity]=useState(""),[dir,setDir]=useState(""),[drop,setDrop]=useState("");
  const [view,setView]=useState("grid"),[ids,setIds]=useState<string[]>([]);
  const [modal,setModal]=useState<Item|"rules"|null>(null),[day,setDay]=useState<Run|null>(null);
  const [toast,notify]=useState(""),[sort,setSort]=useState("默认排序");
  const panel=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    try {const s=JSON.parse(localStorage.getItem(favKey)||"[]");if(Array.isArray(s))setIds(s);setView(localStorage.getItem("motor.view")==="list"?"list":"grid")}catch{}
    const outside=(e:Event)=>{if(!panel.current?.contains(e.target as Node))setDrop("")};
    const escape=(e:KeyboardEvent)=>{if(e.key==="Escape")setDrop("")};
    const id=setInterval(()=>setNow(bj()),60000);
    const refresh=async()=>{if(localAssets||document.hidden||document.querySelector("dialog[open]"))return;try{const r=await fetch("/api/revision",{cache:"no-store"});if(r.ok && (await r.json() as {revision:number}).revision>data.revision)location.reload()}catch{}};
    const tick=setInterval(refresh,300000);
    document.addEventListener("visibilitychange",refresh);
    document.addEventListener("pointerdown",outside);document.addEventListener("keydown",escape);
    return ()=>{clearInterval(id);clearInterval(tick);document.removeEventListener("visibilitychange",refresh);document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape)}
  },[data.revision]);
  useEffect(()=>{if(!toast)return;const t=setTimeout(()=>notify(""),2200);return()=>clearTimeout(t)},[toast]);
  const save=(key:string)=>{
    const on=ids.includes(key); const next=on?ids.filter(id=>id!==key):[key,...ids];setIds(next);
    try{localStorage.setItem(favKey,JSON.stringify(next));notify(on?"已取消收藏":"已收藏到此浏览器")}catch{notify("当前为临时收藏，浏览器未启用本地存储")}
  };
  const reset=()=>{query("");setDir("");setCity("");setDrop("");setTab(0);setSort("默认排序")};
  const go=(n:number)=>{setNav(n);setDay(null);reset();window.scrollTo(0,0)};
  const latest=data.runs[0],run=day||latest;
  const open=data.items.filter(j=>available(j,now));
  const pool=nav===1?data.items.filter(j=>ids.includes(j.id)):open.filter(j=>run.added.includes(j.id)||run.changes.includes(j.id));
  const other=Array.from(new Set(data.items.flatMap(j=>j.cities))).filter(c=>!cityGroups.flat().includes(c));
  const criteria=!!(q.trim()||city||dir);
  const rows=pool.filter(j=>(!city||j.cities.includes(city))&&(!dir||j.scope.some(s=>s===dir))&&
    q.trim().toLowerCase().split(/\s+/).every(word=>[j.title,j.company,...j.cities,...j.tags,...j.scope,j.work,j.requirements,j.reason].join(" ").toLowerCase().includes(word)));
  const buckets=[rows,rows.filter(j=>run.added.includes(j.id)),rows.filter(j=>run.changes.includes(j.id))];
  const list=[...buckets[tab]];
  if(sort==="按公司名称")list.sort((a,b)=>a.company.localeCompare(b.company,"zh-CN"));
  if(sort==="按工作城市")list.sort((a,b)=>a.cities[0].localeCompare(b.cities[0],"zh-CN"));
  if(sort==="截止日优先")list.sort((a,b)=>(a.deadline||"9999").localeCompare(b.deadline||"9999"));
  const switchDrop=(name:string)=>setDrop(drop===name?"":name);
  const choice=(value:string,label:string,active:string,update:(v:string)=>void)=><button key={label} type="button" className={cls(value===active)} onClick={()=>{update(value);setDrop("")}}>{label}{active===value&&<Check size={15}/>}</button>;
  return <>
    <header className="top"><div className="wrap topbar">
      <a href="/" className="brand" onClick={e=>{e.preventDefault();go(0)}}><img src={localAssets?.["/favicon.svg"]??"/favicon.svg"} alt=""/>电驱职讯</a>
      <nav>{labels.map((v,i)=><button key={v} aria-current={nav===i?"page":undefined} onClick={()=>go(i)}>{v}{i===1&&ids.length>0&&<b>{ids.length}</b>}</button>)}</nav>
      <div className="tools"><span className="schedule"><i/>每日 09:00 检索</span><button className="ruleBtn" onClick={()=>setModal("rules")}><CircleHelp size={17}/>检索规则</button></div>
    </div></header>
    <main ref={panel}>
      <section className="hero"><div className="wrap banner">
        <div className="art" aria-hidden="true"/>
        <div className="copy">
          <div className="kicker"><GraduationCap size={20}/>2027 届硕士校招</div>
          <h1>{nav===0?"电机控制算法岗位":labels[nav]}</h1>
          <div className="stamp">{nav===0?<><Clock3 size={16}/><span>最近更新 {latest.at.replaceAll("-",".")}</span><i/><span>已核验 <b>{new Set(open.map(j=>j.company)).size}</b> 家在招企业</span></>:nav===1?"收藏保存在当前浏览器，失效岗位会标注状态。":"按北京时间记录每次检索与核验结果。"}</div>
        </div>
      </div></section>
      <div className="wrap content">
        {nav!==2?<><form role="search" className="filters" onSubmit={e=>{e.preventDefault();setDrop("");setTab(0);document.getElementById("result")?.focus({preventScroll:true})}}>
          <label className="query"><Search size={21}/><input aria-label="搜索岗位、公司或技术关键词" value={q} onChange={e=>{query(e.target.value);setTab(0)}} placeholder="搜索岗位、公司或技术关键词"/>{q&&<button aria-label="清除关键词" type="button" onClick={()=>query("")}><X size={17}/></button>}</label>
          <div className="sel city"><button type="button" className={city?"selected":""} aria-expanded={drop==="city"} onClick={()=>switchDrop("city")}><MapPin/>{city||"全部城市"}<ChevronDown/></button>
          {drop==="city"&&<div className="menu citymenu">
            {choice("","全部城市",city,setCity)}
            {[...cityGroups,...(other.length?[["其他城市",...other]]:[])].map(([name,...cities])=><div key={name}><small>{name}</small><div>{cities.map(c=>choice(c,c,city,setCity))}</div></div>)}
          </div>}</div>
          <div className="sel direction"><button type="button" aria-expanded={drop==="dir"} className={dir?"selected":""} onClick={()=>switchDrop("dir")}><Layers3/>{dir||"技术方向"}<ChevronDown/></button>
          {drop==="dir"&&<div className="menu">{["",...directions].map(d=>choice(d,d||"全部方向",dir,setDir))}</div>}</div>
          <button className="primary" type="submit">搜索岗位</button>
        </form>
        {day&&<div className="previous"><CalendarDays size={17}/>{day.at.slice(0,10)} 的记录 · 仅显示目前仍开放的岗位<button onClick={()=>go(0)}>返回最新</button></div>}
        <div className="bar" id="result" tabIndex={-1}>
          <div className="tabs">{nav===1?<h2>已收藏 · {rows.length}</h2>:["全部动态","新增岗位","有变化"].map((name,i)=><button key={name} className={cls(tab===i)} aria-pressed={tab===i} onClick={()=>setTab(i)}>{name}<em>{buckets[i].length}</em></button>)}</div>
          <div className="options">
            {criteria&&<button className="reset" onClick={reset} aria-label="清空筛选"><RotateCcw size={15}/><span>清空筛选</span></button>}
            <div className="sel sort"><button onClick={()=>switchDrop("sort")} aria-label="排序方式" aria-expanded={drop==="sort"}><SlidersHorizontal/><span>{sort}</span><ChevronDown/></button>
              {drop==="sort"&&<div className="menu">{["默认排序","按公司名称","按工作城市","截止日优先"].map(t=>choice(t,t,sort,setSort))}</div>}
            </div>
            <div className="switch">{["grid","list"].map((s,i)=><button key={s} className={cls(view===s)} aria-label={i?"列表视图":"卡片视图"} aria-pressed={view===s} onClick={()=>{setView(s);try{localStorage.setItem("motor.view",s)}catch{}}}>{i?<List/>:<LayoutGrid/>}</button>)}</div>
          </div>
        </div>
        {list.length?<section className={"jobs "+view} aria-label="岗位列表">{list.map(job=>{
          const live=available(job,now),saved=ids.includes(job.id);
          return <article key={job.id} className={live?"":"inactive"} onClick={()=>setModal(job)}>
            <div className="headline"><Logo company={job.company}/><div className="name">
              <div><h2><button onClick={()=>setModal(job)}>{job.title}</button></h2><Status job={job} live={live} initial={job.first===data.runs.at(-1)?.at.slice(0,10)&&!!data.runs.at(-1)?.initial}/></div>
              <Meta job={job}/>
            </div><div onClick={e=>e.stopPropagation()}><Save on={saved} toggle={()=>save(job.id)}/></div></div>
            <Tags job={job}/>
            <div className="why"><Target size={17}/><p><strong>匹配理由</strong>{job.reason}</p></div>
            {job.change&&<div className="delta">变化　{job.change}</div>}
            <footer><button className="details" onClick={()=>setModal(job)}><ClipboardList size={16}/>岗位详情</button>{live&&<Official job={job}/>}</footer>
          </article>
        })}</section>:<div className="empty">
          {nav===1&&!ids.length?<Bookmark/>:<SearchX/>}
          <h2>{criteria?"没有符合筛选条件的岗位":nav===1?"还未收藏岗位":tab===2?"本次没有实质变化":tab===1?"本次没有新增岗位":"本次暂无可推荐的岗位"}</h2>
          <p>{criteria?"试试其他关键词、城市或技术方向。":nav===1?"点击岗位卡片右上角的书签，即可在这里查看。":day?"该次检索没有符合当前条件的岗位。":"仅展示新增或有实质变化、且通过投递核验的岗位。"}</p>
          <button className="textBtn" onClick={()=>criteria?reset():nav===1||day?go(0):tab?setTab(0):go(2)}>{criteria?"清空筛选":nav===1||day?"返回最新岗位":tab?"查看全部动态":"查看检索记录"}</button>
        </div>}
        </>:<section className="history">{data.runs.map(r=><article key={r.at}>
          <div className="line"><h2><CalendarClock/>{r.at}</h2><button className="textBtn" onClick={()=>{go(0);setDay(r)}}>查看当次岗位</button></div>
          <div className="totals"><span>{r.initial?"首次收录":"新增"} <b>{r.added.length}</b></span><span>实质变化 <b>{r.changes.length}</b></span><span>核验可投 <b>{r.total}</b></span></div>
          <p><strong>已查渠道</strong>　{r.sources.join("、")}</p>{r.note&&<p>{r.note}</p>}
          </article>)}</section>}
        <div className="foot"><ShieldCheck size={16}/>仅提供官方投递链接，不会自动投递简历</div>
      </div>
    </main>
    {modal&&<Dialog title={modal==="rules"?"检索规则":"岗位详情"} close={()=>setModal(null)}>{modal==="rules"?<Rules/>:<JobDetail job={modal} live={available(modal,now)} saved={ids.includes(modal.id)} toggle={()=>save(modal.id)}/>}</Dialog>}
    {toast&&<div className="toast" role="status"><CircleCheck size={17}/>{toast}</div>}
  </>
}
