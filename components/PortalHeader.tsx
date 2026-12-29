"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Me } from "@/lib/types";
import { Avatar } from "./ui";

export type HeaderLink = { href: string; label: string; children?: { href: string; label: string }[] };

export const menuItem = "block w-full px-5 py-2.5 text-left font-display text-lg hover:bg-soft";
const underline = "border-b-[3px] pb-1 pt-1.5 transition-colors";
const panel = "bg-white shadow-[0_10px_30px_rgb(84_16_31/0.22)]";

/**
 * The website's header: a utility row that scrolls away above a white card that
 * stays pinned. It is h-32 tall; the page's Wash slides up behind it.
 */
export function PortalHeader({ user, links, utility, caption, profileMenu, mobileMenu = false }: {
  user: Me;
  links: HeaderLink[];
  utility: React.ReactNode;
  caption: string;
  profileMenu: React.ReactNode;
  /** Long navigation: collapse into a Menu button. Otherwise the page supplies its own small-screen navigation. */
  mobileMenu?: boolean;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(null);
  }
  useEffect(() => {
    const onClick = (e: MouseEvent) => { if (!cardRef.current?.contains(e.target as Node)) setOpen(null); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const toggle = (name: string) => setOpen((o) => (o === name ? null : name));
  const close = () => setOpen(null);
  const isActive = (l: HeaderLink) => (l.href === "/" ? pathname === "/" : pathname.startsWith(l.href));
  const edge = (l: HeaderLink) => (isActive(l) ? "border-gold" : "border-transparent hover:border-gold/50");

  return (
    <header className="sticky -top-10 z-40 h-32 px-3 font-display sm:px-4">
      <div className="flex h-12 items-center justify-between gap-6 px-3 text-white sm:px-6">
        <p className="truncate italic">{caption}</p>
        <div className="flex shrink-0 items-center gap-7">{utility}</div>
      </div>

      <div ref={cardRef} className="relative flex h-20 items-center justify-between gap-4 rounded-[1.25rem] bg-white px-4 shadow-[0_4px_20px_rgb(84_16_31/0.18)] sm:px-7">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="New Covenant District Youth — dashboard">
          <Image src="/crest.png" alt="" width={121} height={129} priority className="h-12 w-auto" />
          <span className="whitespace-nowrap leading-none">
            <span className="block text-xl">New Covenant</span>
            <span className="mt-1 block text-sm font-bold uppercase tracking-wide text-wine">District Youth</span>
          </span>
        </Link>

        <nav aria-label="Main" className={mobileMenu ? "hidden xl:block" : "hidden lg:block"}>
          <ul className={`flex items-center ${mobileMenu ? "gap-5 text-[1.0625rem]" : "gap-7 text-lg"}`}>
            {links.map((l) => (
              <li key={l.href} className="relative">
                {l.children ? (
                  <button onClick={() => toggle(l.href)} aria-expanded={open === l.href} className={`flex items-center gap-1.5 ${underline} ${edge(l)}`}>
                    {l.label}
                    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden className={`transition-transform ${open === l.href ? "rotate-180" : ""}`}>
                      <path d="M1.5 3.5L5 7l3.5-3.5" stroke="currentColor" strokeWidth="1.5" fill="none" />
                    </svg>
                  </button>
                ) : (
                  <Link href={l.href} aria-current={isActive(l) ? "page" : undefined} className={`block whitespace-nowrap ${underline} ${edge(l)}`}>{l.label}</Link>
                )}
                {l.children && open === l.href && (
                  <ul className={`absolute left-1/2 top-full mt-5 w-52 -translate-x-1/2 rounded-xl py-2 ${panel}`}>
                    {l.children.map((c) => (
                      <li key={c.href}><Link href={c.href} onClick={close} className={`${menuItem} ${isActive(c) ? "text-wine" : ""}`}>{c.label}</Link></li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <div className="relative">
            <button onClick={() => toggle("profile")} className="flex items-center gap-3 rounded-lg p-1 hover:bg-soft" aria-expanded={open === "profile"} aria-label="Your account">
              <Avatar name={user.fullName} url={user.photoUrl} size={40} />
              <span className={`hidden text-left leading-tight sm:block ${mobileMenu ? "xl:hidden 2xl:block" : ""}`}>
                <span className="block text-lg leading-tight">{user.fullName.split(" ")[0]}</span>
                <span className="block font-sans text-xs text-muted">{user.branchName}</span>
              </span>
            </button>
            {open === "profile" && <div onClick={close} className={`absolute right-0 top-full mt-4 w-64 rounded-xl py-2 ${panel}`}>{profileMenu}</div>}
          </div>
          {mobileMenu && (
            <button onClick={() => toggle("menu")} aria-expanded={open === "menu"} aria-label={open === "menu" ? "Close menu" : "Open menu"} className="flex h-11 items-center gap-2 px-1 text-lg xl:hidden">
              <span className="hidden sm:inline">Menu</span>
              <svg width="22" height="22" viewBox="0 0 20 20" aria-hidden className="text-wine">
                <path d={open === "menu" ? "M4 4l12 12M16 4L4 16" : "M2 5h16M2 10h16M2 15h16"} stroke="currentColor" strokeWidth="1.8" />
              </svg>
            </button>
          )}
        </div>

        {mobileMenu && open === "menu" && (
          <nav aria-label="Main" className={`absolute inset-x-0 top-[5.5rem] max-h-[calc(100dvh-9.5rem)] overflow-y-auto rounded-[1.25rem] p-5 xl:hidden ${panel}`}>
            <ul>
              {links.map((l) => (
                <li key={l.href} className="border-b border-line py-1 last:border-0">
                  {l.children ? <p className="py-2 text-xl">{l.label}</p> : (
                    <Link href={l.href} onClick={close} className="inline-block py-2 text-xl"><span className={`${underline} ${edge(l)}`}>{l.label}</span></Link>
                  )}
                  {l.children && (
                    <ul className="grid grid-cols-2 pb-2 pl-4">
                      {l.children.map((c) => <li key={c.href}><Link href={c.href} onClick={close} className="block py-2 text-lg text-wine">{c.label}</Link></li>)}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
}
