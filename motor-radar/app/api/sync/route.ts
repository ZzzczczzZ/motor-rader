import {bj,merge} from "@/lib/feed";
import {loadFeed,putFeed} from "@/lib/db-feed";
import {instructions} from "@/lib/instructions";
export const dynamic = "force-dynamic";
const respond=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
export async function GET(){
  const {revision,items,runs}=await loadFeed();
  return respond({instructions,base:revision,now:bj(),last:runs[0]??null,items});
}
// Sites dispatch authenticates this owner-only Site. No browser or cross-origin writes.
export async function POST(request:Request){
  if(request.headers.has("origin") || request.headers.has("sec-fetch-site") ||
    request.headers.get("x-motor-sync")!=="reviewed" ||
    !request.headers.get("content-type")?.startsWith("application/json")) return respond({error:"仅允许经过核验的定时任务写入"},403);
  const body=await request.text();
  if(body.length>400000) return respond({error:"输入过长"},413);
  const original=await loadFeed();
  let next;
  try{next=merge(original,JSON.parse(body))}catch(e){
    return respond({error:String(e).slice(0,1400)},String(e).includes("版本")?409:400);
  }
  if(!await putFeed(next)) return respond({error:"请重新读取最新数据"},409);
  return respond({base:next.revision,last:next.runs[0]});
}
