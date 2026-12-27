import Link from "next/link";
import { requireUser } from "../../../lib/supabase";
import { address } from "../../../lib/projects";
import { changeProject } from "../../actions";
import Deploy from "../../../components/deploy";
import { siteUrl } from "../../../lib/sites";
import { Msg, btn, card, field } from "../../../components/ui";
export default async function Projects({ searchParams }: { searchParams: Promise<{m?:string}> }) {
  const { db } = await requireUser();
  const { data, error } = await db.from("projects").select("*").order("created_at", { ascending: false });
  return <><h1 className="text-2xl font-bold">Projects</h1><Msg m={(await searchParams).m}/>
    {error ? <p className="my-4 text-red-300">Could not load projects. Check that the migration has run.</p> : !data.length && <p className="my-4 text-slate-300">No projects yet.</p>}
    <ul className="my-4 space-y-3">{data?.map(p => <li key={p.id} className={card+" break-words"}><b>{p.name}</b><p className="text-sm text-slate-400">{p.status === "ready" ? p.slug : address(p.slug)}</p><p className="text-sm text-lilac">{p.framework}, {p.source}, {p.status.replace("_"," ")}</p>
      {p.status === "ready" && <a className="block break-all underline" href={siteUrl(p.slug)}>{siteUrl(p.slug)}</a>}<Deploy id={p.id}/>
      <details className="mt-3"><summary>Rename</summary><form action={changeProject} className="mt-2 space-y-2"><input type="hidden" name="id" value={p.id}/><label className="block">Name<input className={field} name="name" defaultValue={p.name} required maxLength={80}/></label><label className="block">Subdomain<input className={field} name="slug" defaultValue={p.slug} required maxLength={63}/></label><button className={btn}>Save changes</button></form></details>
      <details className="mt-2 text-red-300"><summary>Delete</summary><form action={changeProject}><input type="hidden" name="id" value={p.id}/><input type="hidden" name="op" value="delete"/><button className="mt-2 underline">Delete {p.name} permanently</button></form></details></li>)}</ul>
    <Link href="/dashboard/new" className={btn}>Create project</Link></>;
}
