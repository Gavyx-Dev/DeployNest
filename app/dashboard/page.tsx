import Link from "next/link";
import { requireUser } from "../../lib/supabase";
import { btn, card } from "../../components/ui";
export default async function Overview() {
  const { db } = await requireUser();
  const count = async (t: string) => (await db.from(t).select("*", { count: "exact", head: true })).count ?? "?";
  const [p, d, m] = await Promise.all(["projects","deployments","domains"].map(count));
  return <><h1 className="text-2xl font-bold">Overview</h1><div className="my-5 grid gap-4 sm:grid-cols-3">{[["Projects",p],["Deployments",d],["Domains",m]].map(([l,v])=><div key={String(l)} className={card}><p className="text-slate-400">{l}</p><p className="text-3xl font-bold">{v}</p></div>)}</div><Link href="/dashboard/new" className={btn}>Create project</Link></>;
}
