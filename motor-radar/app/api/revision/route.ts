import {getDb} from "@/db";
import {feeds} from "@/db/schema";
export const dynamic="force-dynamic";
export async function GET(){
  const [row]=await getDb().select({revision:feeds.revision}).from(feeds).limit(1);
  return Response.json({revision:row?.revision??0},{headers:{"Cache-Control":"private, no-store"}});
}
