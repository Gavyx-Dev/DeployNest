"use client";
import { createBrowserClient } from "@supabase/ssr";
import { unzipSync } from "fflate";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { siteUrl, sitesUrl } from "../lib/sites";
const MAX = 25e6;
export default function Deploy({ id }: { id: string }) {
  const [status, setStatus] = useState(""); const [busy, setBusy] = useState(false); const router = useRouter();
  async function deploy(zip: File) {
    if (!sitesUrl) throw new Error("NEXT_PUBLIC_SITES_URL is not set.");
    if (zip.size > MAX) throw new Error("ZIP must be under 25 MB.");
    const db = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
    const api = async (path: string, method = "POST", body?: BodyInit) => {
      const { data } = await db.auth.getSession();
      const r = await fetch(`${sitesUrl}/_api/${id}/${path}`, { method, body, headers: { authorization: `Bearer ${data.session?.access_token}` } });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || `Upload server error ${r.status}`);
      return j;
    };
    setStatus("Reading ZIP…");
    let total = 0, count = 0;
    let files = Object.entries(unzipSync(new Uint8Array(await zip.arrayBuffer()), { filter: f => {
      if (f.name.endsWith("/") || /(^|\/)(__MACOSX|node_modules|\.(?!well-known\/)[^/]*)(\/|$)/.test(f.name)) return false;
      total += f.originalSize;
      if (++count > 200 || total > MAX) throw new Error("Limit: 200 files, 25 MB unzipped.");
      return true;
    } }));
    const hasIndex = () => files.some(([n]) => n === "index.html");
    if (!hasIndex() && files.length) {
      const top = files[0][0].split("/")[0] + "/";
      if (files.every(([n]) => n.startsWith(top))) files = files.map(([n, d]) => [n.slice(top.length), d]);
    }
    if (!hasIndex()) throw new Error("No index.html found in the ZIP.");
    const { id: dep } = await api("start");
    for (const [i, [name, data]] of files.entries()) {
      setStatus(`Uploading ${i + 1}/${files.length}: ${name}`);
      await api(`${dep}/file?path=${encodeURIComponent(name)}`, "PUT", data as BodyInit);
    }
    const url = siteUrl((await api(`${dep}/publish`)).slug);
    setStatus("Checking the public URL…");
    const res = await fetch(url, { cache: "no-store" });
    if (res.headers.get("x-deploynest-deployment") !== dep) throw new Error("Uploaded, but the URL is not reachable. Not marked live.");
    await api(`${dep}/confirm`);
    setStatus("Live: " + url);
  }
  return <div className="mt-3">
    <label className="block">Upload website ZIP<input type="file" accept=".zip" disabled={busy} className="mt-1 block w-full text-sm" onChange={async e => {
      const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
      setBusy(true);
      try { await deploy(f); } catch (err) { setStatus(err instanceof Error ? err.message : "Upload failed"); }
      setBusy(false); router.refresh();
    }} /></label>
    <p role="status" className="break-all text-sm text-lilac">{status}</p></div>;
}
