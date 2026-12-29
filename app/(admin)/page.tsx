"use client";

import Link from "next/link";
import { Alert, Avatar, Card, PageHeader, PageLoader } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { canFinalApprove } from "@/lib/roles";
import { useApi } from "@/lib/useApi";
import type { Birthday, DashboardStats } from "@/lib/types";

export default function DashboardPage() {
  const { user } = useAuth();
  const stats = useApi<DashboardStats>("/api/admin/dashboard");
  const birthdays = useApi<Birthday[]>("/api/admin/birthdays?days=30");

  if (stats.loading && !stats.data) return <PageLoader />;
  if (stats.error) return <Alert>{stats.error}</Alert>;
  const s = stats.data!;
  const max = Math.max(1, ...s.byBranch.map((b) => b.members));

  const tiles = [
    { label: "Active members", value: s.activeMembers, href: "/members?status=Active", tone: "bg-wine text-white" },
    { label: "Awaiting branch review", value: s.pendingBranch, href: "/approvals", tone: "bg-gold" },
    ...(canFinalApprove(user) ? [{ label: "Awaiting final approval", value: s.pendingDistrict, href: "/approvals?stage=district", tone: "bg-plum text-white" }] : []),
    { label: "Wishlist to review", value: s.pendingWishes, href: "/wishlist", tone: "bg-white" },
    { label: "Contact requests pending", value: s.pendingReveals, href: "/reveal-requests", tone: "bg-white" },
    { label: "Marketplace items available", value: s.marketplaceAvailable, href: null, tone: "bg-white" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title={`Good to see you, ${user?.fullName.split(" ")[0]}`} lead={`${s.totalMembers} member${s.totalMembers === 1 ? "" : "s"} in your area, ${s.activeMembers} active.`} />
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {tiles.map((t) => {
          const body = (
            <>
              <p>{t.label}</p>
              <p className="mt-6 font-display text-5xl tabular-nums">{t.value}</p>
            </>
          );
          return (
            <li key={t.label}>
              {t.href ? <Link href={t.href} className={`block rounded-xl p-6 transition hover:shadow-[0_4px_20px_rgb(84_16_31/0.18)] ${t.tone}`}>{body}</Link>
                : <div className={`rounded-xl p-6 ${t.tone}`}>{body}</div>}
            </li>
          );
        })}
      </ul>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <Card>
          <h2 className="text-xl">Active members by branch</h2>
          {s.byBranch.length === 0 ? <p className="mt-4 text-sm text-muted">No active members yet.</p> : (
            <ul className="mt-5 space-y-3">
              {s.byBranch.map((b) => (
                <li key={b.branchId} className="grid grid-cols-[120px_1fr_40px] items-center gap-3 text-sm">
                  <span className="truncate">{b.branchName}</span>
                  <span className="h-2.5 overflow-hidden rounded-full bg-soft">
                    <span className="block h-full rounded-full bg-wine" style={{ width: `${(b.members / max) * 100}%` }} />
                  </span>
                  <span className="text-right tabular-nums text-muted">{b.members}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <h2 className="text-xl">Birthdays in the next 30 days</h2>
          {birthdays.data?.length ? (
            <ul className="mt-4 divide-y divide-line">
              {birthdays.data.map((b) => (
                <li key={b.id} className="flex items-center gap-3 py-3 text-sm">
                  <Avatar name={b.fullName} url={b.photoUrl} size={36} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{b.fullName}</span>
                    <span className="block text-xs text-muted">{b.branchName} · {new Date(b.dateOfBirth + "T00:00:00").toLocaleDateString(undefined, { day: "numeric", month: "long" })}</span>
                  </span>
                  <span className={`rounded-full px-2.5 py-1 text-xs ${b.daysAway === 0 ? "bg-plum text-white" : "bg-soft"}`}>
                    {b.daysAway === 0 ? "Today" : b.daysAway === 1 ? "Tomorrow" : `in ${b.daysAway} days`}
                  </span>
                </li>
              ))}
            </ul>
          ) : <p className="mt-4 text-sm text-muted">{birthdays.loading ? "Loading…" : "No birthdays coming up."}</p>}
        </Card>
      </div>
    </div>
  );
}
