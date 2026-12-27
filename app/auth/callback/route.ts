import { NextResponse, type NextRequest } from "next/server";
import { supabase } from "../../../lib/supabase";
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams, code = q.get("code");
  const next = q.get("next") === "/reset-password" ? "/reset-password" : "/dashboard";
  const ok = code && !(await (await supabase()).auth.exchangeCodeForSession(code)).error;
  const base = process.env.NEXT_PUBLIC_SITE_URL || req.url;
  return NextResponse.redirect(new URL(ok ? next : "/login?m=failed", base));
}
