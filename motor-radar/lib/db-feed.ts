import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { feeds } from "@/db/schema";
import { empty, type Feed } from "./feed";

export async function loadFeed():Promise<Feed> {
  const [row]=await getDb().select().from(feeds).where(eq(feeds.id,1)).limit(1);
  return row? JSON.parse(row.data):empty;
}
export async function putFeed(feed:Feed){
  const values={revision:feed.revision,data:JSON.stringify(feed)};
  if(values.data.length>500000) throw new Error("岗位记录过大，请检查本次输入");
  const result = await getDb().insert(feeds).values({id:1,...values}).onConflictDoUpdate({
    target:feeds.id,set:values,setWhere:eq(feeds.revision,feed.revision-1)
  }).returning({rev:feeds.revision});
  return result.length===1;
}
