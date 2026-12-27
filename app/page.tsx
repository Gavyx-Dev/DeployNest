import Link from "next/link";
import { Logo, btn, card } from "../components/ui";
const features = [["ZIP deploys","Upload a static site and publish it.","Phase 3"],["GitHub deploys","Push to a branch and rebuild.","Phase 4"],["Custom domains","DNS verification and HTTPS.","Phase 5"]];
const plans = [["Free","For your first projects."],["Pro","For working developers."],["Business","For teams."]];
export default function Home() {
  return <div className="mx-auto max-w-5xl px-5">
    <header className="flex items-center justify-between py-5"><Logo/><nav className="flex gap-4 text-sm"><a href="#features">Features</a><a href="#pricing">Pricing</a><Link href="/docs">Docs</Link><Link href="/login">Log in</Link></nav></header>
    <section className="py-16"><h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl">Build. Deploy.<br/>Go Live.</h1>
      <p className="mt-5 max-w-xl text-slate-300">A home for your websites. DeployNest is in early development: you can plan projects today, and hosting is not live yet.</p>
      <div className="mt-8 flex flex-wrap items-center gap-4"><Link href="/dashboard" className={btn}>Open dashboard</Link><Link href="/signup">Sign up</Link></div></section>
    <section id="features" className="py-10"><h2 className="text-2xl font-bold">Features on the way</h2><ul className="mt-4 divide-y divide-line border-y border-line">{features.map(([t,d,p])=><li key={t} className="flex justify-between gap-4 py-4"><div><b>{t}</b><p className="text-slate-400">{d}</p></div><span className="shrink-0 text-sm text-lilac">{p}</span></li>)}</ul></section>
    <section id="pricing" className="py-10"><h2 className="text-2xl font-bold">Pricing</h2><div className="mt-4 grid gap-4 sm:grid-cols-3">{plans.map(([n,d],i)=><div key={n} className={card}><h3 className="text-xl font-bold">{n}</h3><p className="text-slate-400">{d}</p><p className="mt-3 text-lilac">{i?"Not available yet":"₹0"}</p></div>)}</div></section>
    <footer className="py-8 text-sm text-slate-400">DeployNest</footer></div>;
}
