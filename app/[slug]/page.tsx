import Link from "next/link";
import { notFound } from "next/navigation";
import { Logo, Msg, btn, card, field } from "../../components/ui";
import { auth } from "../actions";
const titles: Record<string,string> = { docs:"Documentation", login:"Log in", signup:"Create your account", "forgot-password":"Reset your password", "reset-password":"Choose a new password" };
export default async function Page({ params, searchParams }: { params: Promise<{slug:string}>; searchParams: Promise<{m?:string}> }) {
  const { slug } = await params; if (!Object.hasOwn(titles, slug)) notFound();
  const { m } = await searchParams;
  return <main className="mx-auto max-w-md p-5"><Logo/><div className={card+" mt-8"}><h1 className="text-2xl font-bold">{titles[slug]}</h1><Msg m={m}/>
    {slug === "docs" ? <p className="mt-3 text-slate-300">Sign up, then create projects in the dashboard. They are saved to your account. To publish, open Projects and upload a ZIP with index.html.</p> :
    <form action={auth} className="mt-4 space-y-4"><input type="hidden" name="mode" value={slug}/>
      {slug !== "reset-password" && <label className="block">Email<input className={field} name="email" type="email" autoComplete="email" required/></label>}
      {slug !== "forgot-password" && <label className="block">Password<input className={field} name="password" type="password" required minLength={slug==="login"?undefined:8} autoComplete={slug==="login"?"current-password":"new-password"}/></label>}
      <button className={btn+" w-full"}>{titles[slug]}</button></form>}
    <p className="mt-4 flex flex-wrap gap-4 text-sm text-lilac"><Link href="/login">Log in</Link><Link href="/signup">Sign up</Link><Link href="/forgot-password">Forgot password?</Link></p></div></main>;
}
