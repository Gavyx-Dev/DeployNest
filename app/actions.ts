"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { supabase, requireUser } from "../lib/supabase";
import { slugify } from "../lib/projects";
const get = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const site = () => process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function auth(f: FormData) {
  const mode = get(f,"mode"), email = get(f,"email"), password = String(f.get("password") ?? "");
  const db = await supabase();
  if (mode === "forgot-password") {
    const { error } = await db.auth.resetPasswordForEmail(email, { redirectTo: site()+"/auth/callback?next=/reset-password" });
    redirect(`/forgot-password?m=${error ? "failed" : "sent"}`);
  }
  if (mode === "reset-password") {
    const { db } = await requireUser();
    if (password.length < 8 || (await db.auth.updateUser({ password })).error) redirect("/reset-password?m=failed");
    redirect("/dashboard/account");
  }
  if (mode === "signup") {
    if (password.length < 8) redirect("/signup?m=short");
    const { data, error } = await db.auth.signUp({ email, password, options: { emailRedirectTo: site()+"/auth/callback" } });
    if (error) redirect("/signup?m=failed");
    redirect(data.session ? "/dashboard" : "/login?m=confirm");
  }
  if ((await db.auth.signInWithPassword({ email, password })).error) redirect("/login?m=invalid");
  redirect("/dashboard");
}
export async function logout() { await (await supabase()).auth.signOut(); redirect("/login"); }

export async function createProject(_: string, f: FormData) {
  const { db } = await requireUser();
  const name = get(f,"name"), custom = get(f,"slug"), base = slugify(custom || name);
  const source = get(f,"source"), framework = get(f,"framework");
  if (!name || name.length > 80 || !base) return "Enter a name (up to 80 characters, with letters a–z or numbers).";
  for (let n = 1; n <= 20; n++) {
    const slug = n === 1 ? base : `${base.slice(0,58)}-${n}`;
    const { error } = await db.from("projects").insert({ name, slug, source, framework });
    if (!error) redirect("/dashboard/projects");
    if (!["23505","23514"].includes(error.code)) return "Could not save the project.";
    if (custom) return "That subdomain is taken or reserved.";
  }
  return "Choose a custom subdomain.";
}
export async function changeProject(f: FormData) {
  const { db } = await requireUser();
  const id = get(f,"id"), name = get(f,"name"), slug = slugify(get(f,"slug"));
  const table = db.from("projects");
  const { data, error } = await (get(f,"op") === "delete" ? table.delete() : table.update({ name, slug })).eq("id", id).select("id");
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/projects" + (error || !data?.length ? "?m=failed" : ""));
}
export async function saveProfile(f: FormData) {
  const { db, user } = await requireUser();
  const { error } = await db.from("profiles").update({ display_name: get(f,"display_name") }).eq("id", user.id);
  redirect("/dashboard/account?m=" + (error ? "failed" : "saved"));
}
