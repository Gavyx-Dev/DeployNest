import Link from "next/link";
import { requireUser } from "../../../lib/supabase";
import { saveProfile, logout } from "../../actions";
import { Msg, btn, field } from "../../../components/ui";
export default async function Account({ searchParams }: { searchParams: Promise<{m?:string}> }) {
  const { db, user } = await requireUser();
  const { data } = await db.from("profiles").select("display_name").eq("id", user.id).single();
  return <div className="max-w-lg space-y-4"><h1 className="text-2xl font-bold">Account</h1><Msg m={(await searchParams).m}/><p className="break-all text-slate-300">{user.email}</p>
    <form action={saveProfile} className="space-y-3"><label className="block">Display name<input className={field} name="display_name" maxLength={80} defaultValue={data?.display_name}/></label><button className={btn}>Save profile</button></form>
    <p><Link className="text-lilac underline" href="/reset-password">Change password</Link></p>
    <form action={logout}><button className="text-red-300 underline">Log out</button></form></div>;
}
