"use client";

import { ROLE_LABEL } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { isDistrict } from "@/lib/roles";
import { type HeaderLink, menuItem, PortalHeader } from "./PortalHeader";

const PORTAL_URL = process.env.NEXT_PUBLIC_PORTAL_URL ?? "http://localhost:3001";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

const MAIN: HeaderLink[] = [
  { href: "/", label: "Dashboard" },
  { href: "/approvals", label: "Approvals" },
  { href: "/members", label: "Members" },
  { href: "/import", label: "Bulk import" },
  { href: "/wishlist", label: "Wishlist review" },
  { href: "/reveal-requests", label: "Contact requests" },
];
const SETTINGS: HeaderLink = {
  href: "/settings",
  label: "Settings",
  children: [
    { href: "/settings/branches", label: "Branches" },
    { href: "/settings/departments", label: "Departments" },
    { href: "/settings/posts", label: "Posts" },
    { href: "/settings/titles", label: "Titles" },
    { href: "/settings/marital-status", label: "Marital status" },
  ],
};

export function AdminNav() {
  const { user, signOut } = useAuth();
  if (!user) return null;
  const district = isDistrict(user);
  const leadership = user.roles.filter((r) => r !== "Member").map((r) => ROLE_LABEL[r]).join(" · ");

  return (
    <PortalHeader
      user={user}
      links={district ? [...MAIN, SETTINGS] : MAIN}
      mobileMenu
      caption={`${district ? "District" : user.branchName} administration`}
      utility={
        <>
          <a href={SITE_URL} className="hidden hover:underline md:block">Visit the website</a>
          <a href={PORTAL_URL} className="hover:underline">Members portal</a>
        </>
      }
      profileMenu={
        <>
          <p className="px-5 pt-2 text-lg leading-tight">{user.fullName}</p>
          <p className="px-5 pb-2 font-sans text-xs text-muted">{leadership}</p>
          <button onClick={signOut} className={`${menuItem} text-wine`}>Log out</button>
        </>
      }
    />
  );
}
