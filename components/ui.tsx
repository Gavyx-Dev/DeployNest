import Link from "next/link";
export const Logo = () => <Link href="/" className="flex items-center gap-2 text-lg font-bold"><img src="/icon.svg" alt="" width={28} height={28}/>DeployNest</Link>;
export const btn = "inline-block rounded-lg bg-violet px-4 py-2.5 font-medium transition hover:brightness-110";
export const card = "rounded-xl border border-line bg-panel p-5";
export const Empty = ({title,text}:{title:string;text:string}) => <><h1 className="text-2xl font-bold">{title}</h1><div className={card+" mt-5 text-slate-300"}>{text}</div></>;
export const field = "mt-1 block w-full rounded-lg border border-line bg-navy p-3";
const messages: Record<string,string> = { config:"Supabase is not configured yet. See the README.", invalid:"Could not log in. Check your email, password and confirmation email.", confirm:"Check your email to confirm your account.", short:"Use at least 8 characters.", sent:"If that account exists, a reset link is on its way.", failed:"That did not work. Check your entries and try again.", saved:"Saved." };
export const Msg = ({m}:{m?:string}) => m && messages[m] ? <p role="status" className="my-3 text-lilac">{messages[m]}</p> : null;
