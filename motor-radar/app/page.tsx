import { loadFeed } from "@/lib/db-feed";
import { bj, empty, merge } from "@/lib/feed";
import Dashboard from "./dashboard";
import seed from "@/lib/first-review.json";

export const dynamic = "force-dynamic";

export default async function Home(){
  const feed=await loadFeed();
  const board=feed.revision?feed:merge(empty,seed,"2026-12-30 08:16");
  return <Dashboard data={board} initialNow={bj()}/>;
}
