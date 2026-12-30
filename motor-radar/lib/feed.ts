import { z } from "zod/v4";

const line = z.string().trim().min(1).max(600);
const key = z.string().regex(/^[a-zA-Z0-9._-]{2,95}$/);
const day = z.iso.date();
const link = z.url().refine(s => {
  const u = new URL(s);
  return u.protocol === "https:" && !u.username && !u.password && u.hostname.includes(".")
    && !/(?:^|\.)(?:nowcoder\.com|zhipin\.com|xiaozhaobao\.com\.cn|offerseek\.ai|liepin\.com|51job\.com)$/.test(u.hostname);
}, "请填写企业官方职位页或官方校招系统的 HTTPS 链接");
const jobSchema = z.object({
  id:key, company:line, title:line, cities:z.array(line).min(1).max(25),
  degree:z.enum(["硕士及以上","硕士","本科及以上","学历不限"]),
  cohort:z.literal(2027), tags:z.array(line).min(1).max(10),
  scope:z.array(z.enum(["PMSM","FOC","控制策略","ASW"])).min(1),
  work:line, requirements:line, reason:line, url:link,
  proof:line, cohortUrl:link.optional(), published:day.optional(), deadline:day.optional(),
  change:z.string().trim().min(5).max(240).optional(),
}).strict().refine(j =>
  /电机|伺服|电驱|PMSM|FOC/i.test(j.title+j.work) &&
  /控制算法|控制策略|FOC|矢量控制|控制环|电流环|驱动算法|电机算法|三环|应用层|力矩控制|转矩控制|ASW/i.test(j.work) &&
  !/纯BSW|仅做配置|纯配置|纯底层|仅配置|仅负责BSW|纯AUTOSAR配置/i.test(j.work+j.title) &&
  !/实习|社招|博士后/.test(j.title) && !/已关闭|已结束|已截止|已下架|不可投递/.test(j.proof),
  "须为仍可投递的电机控制算法、策略或相关应用层正式校招岗位");
export const inputSchema = z.object({
  base:z.number().int().nonnegative(),
  sources:z.array(line).min(1).max(120),
  verified:z.array(z.union([key,jobSchema])).max(250),
  closed:z.array(key).max(400), note:z.string().trim().max(300).default(""),
}).strict();

export type Job = z.infer<typeof jobSchema>;
export type Item = Job & {first:string; seen:string; event:string; kind:"new"|"changed"; status:"open"|"unknown"|"closed"};
export type Run = { at:string; sources:string[]; note:string; added:string[]; changes:string[]; total:number; initial:boolean };
export type Feed = {revision:number; items:Item[]; runs:Run[]};
export const empty:Feed = {revision:0,items:[],runs:[]};
export const bj = (timestamp=Date.now()) => new Date(timestamp+28800000).toISOString().slice(0,16).replace("T"," ");
const normalize = (s:string) => s.toLowerCase().replace(/2027届?|27届|应届生|校园招聘|校招|[\s·()（）/，.、\-—]/g,"");
function urlKey(s:string) {
  const u = new URL(s);
  for(const p of [...u.searchParams.keys()]) if(/^(utm_|source$|ref$|from$|share|track)/i.test(p)) u.searchParams.delete(p);
  u.searchParams.sort();
  return u.host+u.pathname.replace(/\/$/,"")+u.search;
}
function same(a:Job,b:Job) {
  return a.id===b.id || (urlKey(a.url)===urlKey(b.url) && !/\/list|\/school\.html/.test(a.url)) ||
   (normalize(a.company)===normalize(b.company) && normalize(a.title)===normalize(b.title)
   && a.cities.some(city => b.cities.includes(city)));
}
const comparable=(j:Job)=>[...j.cities].sort().join(",")+"|"+[j.degree,j.deadline,normalize(j.work),normalize(j.requirements)].join("|");

export function merge(previous:Feed, raw:unknown, at=bj()):Feed {
  const payload = inputSchema.parse(raw);
  if(payload.base!==previous.revision) throw new Error("版本已更新，请重新读取");
  const date=at.slice(0,10);
  const closed=new Set(payload.closed);
  const seen=new Set<string>();
  const previousIds=new Map(previous.items.map(j=>[j.id,j]));
  for (const id of closed) if(!previousIds.has(id)) throw new Error("下架记录不存在 "+id);
  const open:Item[]=[];
  for (const value of payload.verified) {
    const obj=typeof value==="string"? previousIds.get(value):value;
    if(!obj) throw new Error("新岗位必须提供完整详情 "+value);
    const current = previousIds.get(obj.id) ?? previous.items.find(p=>same(p,obj));
    const id=current?.id??obj.id;
    if(closed.has(id) || seen.has(id) || open.some(p=>same(p,obj))) throw new Error("同一岗位不能重复提交 "+id);
    if(obj.deadline && obj.deadline<date) throw new Error("已过截止日 "+id);
    if(obj.published && obj.published>date) throw new Error("发布日期在未来 "+id);
    if(current && current.company !== obj.company) throw new Error("请复核公司名称与原始编号 "+id);
    seen.add(id);
    const reopened=current?.status==="closed";
    const changed=current && comparable(current)!==comparable(obj) && typeof value!=="string" && !!value.change && value.change!==current.change;
    const event= !current || reopened || changed ? date : current.event;
    const kind = !current?"new":reopened || changed ? "changed":current.kind;
    const change = reopened?"官网重新开放投递":changed?obj.change:current?.change;
    open.push({...obj,id,first:current?.first??date,seen:at,event,kind,change,status:"open"});
  }
  const other=previous.items.filter(j=>!seen.has(j.id)).map((j):Item=>({...j,status:
    closed.has(j.id) || j.status==="closed" || (j.deadline && j.deadline<date) ? "closed":"unknown"}));
  const today=previous.runs[0]?.at.startsWith(date);
  const report:Run = {at, note:payload.note, sources:[...new Set(payload.sources)],
    added:open.filter(j=>j.event===date && j.kind==="new").map(j=>j.id),
    changes:open.filter(j=>j.event===date && j.kind==="changed").map(j=>j.id),
    total:open.length, initial: !previous.revision || !!(today && previous.runs[0]?.initial)};
  return {revision:previous.revision+1,items:[...open,...other],runs:[report,...previous.runs.slice(today?1:0,89)]};
}
export function available(j:Item, now=bj()) {
  return j.status==="open" && (!j.deadline || j.deadline>=now.slice(0,10)) &&
    Date.parse(now.replace(" ","T")+":00Z") - Date.parse(j.seen.replace(" ","T")+":00Z") <= 30*3600000;
}
