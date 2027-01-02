"use client";
import { useActionState, useState } from "react";
import { createProject } from "../../actions";
import { slugify, address } from "../../../lib/projects";
import { btn, field } from "../../../components/ui";
export default function NewProject() {
  const [error, action, busy] = useActionState(createProject, "");
  const [name,setName] = useState(""); const [slug,setSlug] = useState("");
  const preview = slugify(slug || name);
  return <form action={action} className="max-w-lg space-y-4"><h1 className="text-2xl font-bold">New project</h1>
    <label className="block">Project name<input className={field} name="name" required maxLength={80} value={name} onChange={e=>setName(e.target.value)}/></label>
    <label className="block">Subdomain (optional)<input className={field} name="slug" maxLength={63} value={slug} onChange={e=>setSlug(e.target.value)}/></label>
    <p className="break-all text-sm text-slate-400">{preview ? address(preview) : "Generated from the name"}</p>
    <label className="block">Source<select className={field} name="source"><option value="zip">ZIP</option><option value="github">GitHub</option></select></label>
    <label className="block">Framework<select className={field} name="framework"><option value="static">HTML/CSS/JS</option><option value="react">React</option><option value="vite">Vite</option><option value="nextjs">Next.js</option><option value="node">Node.js</option></select></label>
    <p className="text-sm text-slate-400">Only HTML/CSS/JS sites can be published now. Upload the ZIP from the Projects page.</p>
    {error && <p role="alert" className="text-red-300">{error}</p>}
    <button className={btn} disabled={busy}>{busy ? "Saving…" : "Save project"}</button></form>;
}
