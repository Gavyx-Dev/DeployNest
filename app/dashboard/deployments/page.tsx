import { requireUser } from "../../../lib/supabase";
import { card } from "../../../components/ui";
export default async function Deployments() {
  const { db } = await requireUser();
  const { data, error } = await db.from("deployments").select("id,status,created_at,projects!deployments_project_id_fkey(name)").order("created_at", { ascending: false }).limit(50);
  return <><h1 className="text-2xl font-bold">Deployments</h1>
    {error ? <p className="mt-4 text-red-300">Could not load history.</p> : !data.length && <p className="mt-4 text-slate-300">No deployments yet.</p>}
    <ul className="mt-4 space-y-3">{data?.map((d: any) => <li key={d.id} className={card}><b>{d.projects?.name}</b><p className="text-lilac">{d.status === "building" ? "incomplete or unverified" : d.status}</p><p className="text-sm text-slate-400">{new Date(d.created_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</p></li>)}</ul></>;
}
