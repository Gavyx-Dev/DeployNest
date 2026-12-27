import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
export async function supabase() {
  const jar = await cookies();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) redirect("/docs?m=config");
  return createServerClient(url, key, { cookies: { getAll: () => jar.getAll(), setAll: all => { try { all.forEach(c => jar.set(c.name, c.value, c.options)); } catch {} } } });
}
export async function requireUser() {
  const db = await supabase();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");
  return { db, user };
}
