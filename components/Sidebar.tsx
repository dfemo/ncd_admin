"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ROLE_LABEL } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { isDistrict } from "@/lib/roles";
import { Avatar } from "./ui";

const PORTAL_URL = process.env.NEXT_PUBLIC_PORTAL_URL ?? "http://localhost:3001";

type Item = { href: string; label: string; icon: string; districtOnly?: boolean };
const MAIN: Item[] = [
  { href: "/", label: "Dashboard", icon: "◧" },
  { href: "/approvals", label: "Approvals", icon: "✓" },
  { href: "/members", label: "Members", icon: "◎" },
  { href: "/import", label: "Bulk import", icon: "⇪" },
  { href: "/wishlist", label: "Wishlist review", icon: "♡" },
  { href: "/reveal-requests", label: "Contact requests", icon: "⚿" },
];
const SETTINGS: Item[] = [
  { href: "/settings/branches", label: "Branches", icon: "" },
  { href: "/settings/departments", label: "Departments", icon: "" },
  { href: "/settings/posts", label: "Posts", icon: "" },
  { href: "/settings/titles", label: "Titles", icon: "" },
  { href: "/settings/marital-status", label: "Marital status", icon: "" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(pathname.startsWith("/settings"));
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(false);
  }
  if (!user) return null;
  const district = isDistrict(user);
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const leadership = user.roles.filter((r) => r !== "Member").map((r) => ROLE_LABEL[r]).join(" · ");

  const nav = (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <Link href="/" className="flex items-center gap-2.5 px-3 text-white">
        <Image src="/crest.png" alt="" width={121} height={129} priority className="h-11 w-auto" />
        <span className="whitespace-nowrap leading-none">
          <span className="block font-semibold">New Covenant</span>
          <span className="mt-1 block text-[0.7rem] font-medium uppercase tracking-[0.14em] text-rose">District Youth</span>
        </span>
      </Link>
      <p className="mt-1 px-3 text-xs text-white/50">{district ? "District" : user.branchName} administration</p>
      <ul className="mt-8 space-y-1 text-sm">
        {MAIN.map((i) => (
          <li key={i.href}>
            <Link href={i.href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${active(i.href) ? "bg-white text-ink" : "text-white/75 hover:bg-white/10 hover:text-white"}`}>
              <span className="w-4 text-center" aria-hidden>{i.icon}</span>{i.label}
            </Link>
          </li>
        ))}
        {district && (
          <li>
            <button onClick={() => setSettingsOpen((s) => !s)} aria-expanded={settingsOpen} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 ${pathname.startsWith("/settings") ? "text-white" : "text-white/75"} hover:bg-white/10`}>
              <span className="w-4 text-center" aria-hidden>⚙</span>Settings
              <span className={`ml-auto text-xs transition ${settingsOpen ? "rotate-180" : ""}`} aria-hidden>▾</span>
            </button>
            {settingsOpen && (
              <ul className="ml-5 mt-1 space-y-1 border-l border-white/15 pl-3">
                {SETTINGS.map((i) => (
                  <li key={i.href}>
                    <Link href={i.href} className={`block rounded-lg px-3 py-2 ${active(i.href) ? "bg-white text-ink" : "text-white/65 hover:text-white"}`}>{i.label}</Link>
                  </li>
                ))}
              </ul>
            )}
          </li>
        )}
      </ul>
      <div className="mt-auto rounded-2xl bg-white/10 p-3">
        <div className="flex items-center gap-3">
          <Avatar name={user.fullName} url={user.photoUrl} size={36} />
          <div className="min-w-0 text-sm text-white">
            <p className="truncate">{user.fullName}</p>
            <p className="truncate text-xs text-white/55">{leadership}</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
          <a href={PORTAL_URL} className="rounded-lg bg-white/10 px-2 py-2 text-center text-white hover:bg-white/20">Members portal</a>
          <button onClick={signOut} className="rounded-lg bg-white/10 px-2 py-2 text-white hover:bg-white/20">Log out</button>
        </div>
      </div>
    </nav>
  );

  return (
    <>
      <aside className="sticky top-3 hidden h-[calc(100vh-1.5rem)] w-64 shrink-0 rounded-[1.75rem] bg-violet-night p-4 lg:block">{nav}</aside>
      <div className="flex items-center justify-between rounded-2xl bg-violet-night px-4 py-3 lg:hidden">
        <span className="flex items-center gap-2 font-semibold text-white"><Image src="/crest.png" alt="" width={121} height={129} priority className="h-8 w-auto" />NCD Youth admin</span>
        <button onClick={() => setOpen(true)} className="rounded-lg bg-white/10 px-3 py-1.5 text-sm text-white" aria-label="Open menu">Menu</button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 bg-ink/50 lg:hidden" onClick={() => setOpen(false)}>
          <aside className="h-full w-72 overflow-y-auto bg-violet-night p-4" onClick={(e) => e.stopPropagation()}>{nav}</aside>
        </div>
      )}
    </>
  );
}
