"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { BranchSelect } from "@/components/BranchSelect";
import { Alert, Button, Card, Empty, Field, Input, Modal, PageHeader, PageLoader, Pager, Select, StatusBadge } from "@/components/ui";
import { api, errorMessage, formatDate, qs, ROLE_LABEL } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { canAssignRoles, has, isDistrict } from "@/lib/roles";
import { useApi } from "@/lib/useApi";
import type { AdminMember, Paged, Role } from "@/lib/types";

const ASSIGNABLE: Role[] = ["BranchPresident", "BranchAdmin", "DistrictAdmin", "DistrictPresident", "SuperAdmin"];

export default function MembersPage() {
  return (
    <Suspense>
      <Members />
    </Suspense>
  );
}

function Members() {
  const params = useSearchParams();
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const [branchId, setBranchId] = useState("");
  const [status, setStatus] = useState(params.get("status") ?? "");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminMember | null>(null);

  useEffect(() => {
    const t = setTimeout(() => { setDebounced(q); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const list = useApi<Paged<AdminMember>>(`/api/admin/members${qs({ q: debounced, branchId, status, page, pageSize: 50 })}`);

  return (
    <div>
      <PageHeader title="Members" lead="Everyone in your area. Click a member to manage roles, status or sign-in." />
      <div className="mb-5 grid gap-3 rounded-[1.5rem] bg-white p-3 md:grid-cols-[1fr_220px_220px]">
        <Input type="search" placeholder="Name, phone or email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
        <BranchSelect placeholder="All branches" value={branchId} onChange={(e) => { setBranchId(e.target.value); setPage(1); }} aria-label="Branch" />
        <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Status">
          <option value="">All statuses</option>
          <option value="Active">Active</option>
          <option value="PendingBranchApproval">Awaiting branch</option>
          <option value="PendingDistrictApproval">Awaiting district</option>
          <option value="Suspended">Suspended</option>
          <option value="Rejected">Rejected</option>
        </Select>
      </div>
      {list.error && <Alert>{list.error}</Alert>}
      {list.loading && !list.data ? <PageLoader /> : list.data?.items.length === 0 ? <Empty title="No members match" /> : (
        <Card className="overflow-x-auto p-0 sm:p-0">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-line text-xs text-muted">
              <tr>
                <th className="px-5 py-3 font-normal">Name</th>
                <th className="px-5 py-3 font-normal">Branch</th>
                <th className="px-5 py-3 font-normal">Phone</th>
                <th className="px-5 py-3 font-normal">Roles</th>
                <th className="px-5 py-3 font-normal">Status</th>
                <th className="px-5 py-3 font-normal">Sign-in</th>
              </tr>
            </thead>
            <tbody>
              {list.data?.items.map((m) => (
                <tr key={m.id} className="cursor-pointer border-b border-line last:border-0 hover:bg-soft" onClick={() => setSelected(m)}>
                  <td className="px-5 py-3">
                    <button className="text-left font-medium" onClick={() => setSelected(m)}>{m.fullName}</button>
                    {(m.department || m.post) && <p className="text-xs text-muted">{[m.post, m.department].filter(Boolean).join(" · ")}</p>}
                  </td>
                  <td className="px-5 py-3">{m.branchName}</td>
                  <td className="px-5 py-3 tabular-nums">{m.phoneNumber}</td>
                  <td className="px-5 py-3 text-xs">{m.roles.filter((r) => r !== "Member").map((r) => ROLE_LABEL[r]).join(", ") || <span className="text-muted">Member</span>}</td>
                  <td className="px-5 py-3"><StatusBadge status={m.status} /></td>
                  <td className="px-5 py-3 text-xs text-muted">{m.hasPassword ? (m.lastLoginAt ? `Last ${formatDate(m.lastLoginAt)}` : "Never") : "Not activated"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      {list.data && <Pager page={page} pageSize={list.data.pageSize} total={list.data.total} onPage={setPage} />}
      {selected && <MemberDrawer member={selected} onClose={() => setSelected(null)} onChanged={() => { list.reload(); }} />}
    </div>
  );
}

function MemberDrawer({ member, onClose, onChanged }: { member: AdminMember; onClose: () => void; onChanged: () => void }) {
  const { user } = useAuth();
  const [m, setM] = useState(member);
  const [roles, setRoles] = useState<Role[]>(member.roles);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState<{ code: string; expiresAt: string } | null>(null);
  const [moveTo, setMoveTo] = useState("");

  async function run(key: string, fn: () => Promise<unknown>) {
    setBusy(key);
    setError(null);
    try {
      await fn();
      setM(await api<AdminMember>(`/api/admin/members/${m.id}`));
      onChanged();
    } catch (e) { setError(errorMessage(e)); } finally { setBusy(null); }
  }

  const isSuper = has(user, "SuperAdmin");
  const toggle = (r: Role) => setRoles((rs) => (rs.includes(r) ? rs.filter((x) => x !== r) : [...rs, r]));
  const rolesChanged = [...roles].sort().join() !== [...m.roles].sort().join();

  return (
    <Modal open onClose={onClose} title={m.fullName} wide>
      <div className="space-y-6">
        {error && <Alert>{error}</Alert>}
        <dl className="grid gap-3 rounded-2xl bg-soft p-4 text-sm sm:grid-cols-2">
          <div><dt className="text-xs text-muted">Branch</dt><dd>{m.branchName}</dd></div>
          <div><dt className="text-xs text-muted">Status</dt><dd><StatusBadge status={m.status} /></dd></div>
          <div><dt className="text-xs text-muted">Phone</dt><dd>{m.phoneNumber}</dd></div>
          <div><dt className="text-xs text-muted">Email</dt><dd>{m.email ?? "—"}</dd></div>
          <div><dt className="text-xs text-muted">Date of birth</dt><dd>{m.dateOfBirth ? formatDate(m.dateOfBirth) : "—"}</dd></div>
          <div><dt className="text-xs text-muted">Joined</dt><dd>{formatDate(m.createdAt)}</dd></div>
        </dl>

        {canAssignRoles(user) && m.status === "Active" && (
          <section>
            <h3 className="mb-3 font-medium">Roles</h3>
            <div className="flex flex-wrap gap-2">
              {ASSIGNABLE.filter((r) => r !== "SuperAdmin" || isSuper).map((r) => (
                <label key={r} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm ${roles.includes(r) ? "border-violet bg-violet/5" : "border-line"}`}>
                  <input type="checkbox" checked={roles.includes(r)} onChange={() => toggle(r)} className="accent-violet" />
                  {ROLE_LABEL[r]}
                </label>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted">Every account keeps the Member role. Branch roles apply to the member&apos;s own branch and its sub-branches.</p>
            <Button className="mt-3" disabled={!rolesChanged} loading={busy === "roles"} onClick={() => run("roles", () => api(`/api/admin/members/${m.id}/roles`, { method: "PUT", body: { roles } }))}>Save roles</Button>
          </section>
        )}

        <section>
          <h3 className="mb-3 font-medium">Sign-in</h3>
          <p className="text-sm text-muted">
            {m.hasPassword ? "This member has set a password." : "This member hasn't activated their account yet."} Issue a one-time code (valid 7 days) to let them set a new password at the members portal&apos;s Activate page.
          </p>
          {code ? (
            <div className="mt-3 rounded-2xl bg-sun/30 p-4">
              <p className="text-xs text-muted">Activation code. Share it privately; it won&apos;t be shown again.</p>
              <p className="mt-1 font-mono text-2xl tracking-[0.3em]">{code.code}</p>
              <p className="mt-1 text-xs text-muted">Expires {formatDate(code.expiresAt)}</p>
            </div>
          ) : (
            <Button variant="outline" className="mt-3" loading={busy === "code"} onClick={() => run("code", async () => setCode(await api(`/api/admin/members/${m.id}/activation-code`, { method: "POST" })))}>
              Issue activation code
            </Button>
          )}
        </section>

        {isDistrict(user) && (
          <section>
            <h3 className="mb-3 font-medium">Move to another branch</h3>
            <div className="flex gap-2">
              <BranchSelect value={moveTo} onChange={(e) => setMoveTo(e.target.value)} placeholder="Choose branch" aria-label="New branch" />
              <Button variant="outline" disabled={!moveTo || moveTo === m.branchId} loading={busy === "move"} onClick={() => run("move", () => api(`/api/admin/members/${m.id}/branch`, { method: "PUT", body: { branchId: moveTo } }))}>Move</Button>
            </div>
          </section>
        )}

        {(m.status === "Active" || m.status === "Suspended") && m.id !== user?.id && (
          <section className="border-t border-line pt-5">
            {m.status === "Active" ? (
              <SuspendForm busy={busy === "suspend"} onSuspend={(reason) => run("suspend", () => api(`/api/admin/members/${m.id}/status`, { method: "PUT", body: { status: "Suspended", reason } }))} />
            ) : (
              <Button loading={busy === "reactivate"} onClick={() => run("reactivate", () => api(`/api/admin/members/${m.id}/status`, { method: "PUT", body: { status: "Active" } }))}>Reactivate member</Button>
            )}
          </section>
        )}
      </div>
    </Modal>
  );
}

function SuspendForm({ busy, onSuspend }: { busy: boolean; onSuspend: (reason: string) => void }) {
  const [reason, setReason] = useState("");
  return (
    <div className="flex flex-wrap items-end gap-2">
      <div className="min-w-60 flex-1"><Field label="Suspend with reason" htmlFor="reason"><Input id="reason" value={reason} onChange={(e) => setReason(e.target.value)} /></Field></div>
      <Button variant="danger" loading={busy} onClick={() => onSuspend(reason)}>Suspend</Button>
    </div>
  );
}
