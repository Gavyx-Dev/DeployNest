"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "../../components/ui";
import { logout } from "../actions";
const nav = [["Overview",""],["Projects","projects"],["New project","new"],["Deployments","deployments"],["Domains","domains"],["Analytics","analytics"],["Settings","settings"],["Account","account"]];
export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname(); const [open, setOpen] = useState(false);
  return <div className="md:flex min-h-screen">
    <aside className="border-line border-b p-4 md:w-56 md:border-r md:border-b-0">
      <div className="flex justify-between"><Logo/><button className="md:hidden" aria-expanded={open} onClick={()=>setOpen(!open)}>Menu</button></div>
      <nav className={(open?"block":"hidden")+" mt-4 md:block"}>{nav.map(([label,p])=>{const href="/dashboard"+(p?"/"+p:""); return <Link key={label} href={href} onClick={()=>setOpen(false)} className={"block rounded-lg px-3 py-2 "+(path===href?"bg-violet":"text-slate-300 hover:bg-panel")}>{label}</Link>})}<form action={logout}><button className="px-3 py-2 text-slate-300">Log out</button></form></nav>
    </aside><main className="flex-1 p-5 md:p-8">{children}</main></div>;
}
