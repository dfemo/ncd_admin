"use client";

import Link from "next/link";
import { useState } from "react";
import { api, errorMessage, formatDate } from "@/lib/api";
import type { RevealRequest } from "@/lib/types";

const PORTAL_URL = process.env.NEXT_PUBLIC_PORTAL_URL ?? "http://localhost:3001";
import { Alert, Button, Empty, Field, Input, Modal, StatusBadge } from "./ui";

/** Incoming or outgoing requests to view contact details. Shared by both portals. */
export function RevealList({ items, mode, meId, onChange }: { items: RevealRequest[]; mode: "incoming" | "outgoing"; meId?: string; onChange: () => void }) {
  const [deciding, setDeciding] = useState<RevealRequest | null>(null);
  const [note, setNote] = useState("");
  const [days, setDays] = useState("30");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function act(key: string, fn: () => Promise<unknown>) {
    setBusy(key);
    setError(null);
    try { await fn(); setDeciding(null); onChange(); } catch (e) { setError(errorMessage(e)); } finally { setBusy(null); }
  }

  if (items.length === 0)
    return <Empty title={mode === "incoming" ? "No requests to review" : "You haven't sent any requests"}>
      {mode === "incoming" ? "When someone asks to see contact details, it shows up here." : "Requests you send from the members portal appear here."}
    </Empty>;

  return (
    <>
      {error && !deciding && <div className="mb-4"><Alert>{error}</Alert></div>}
      <ul className="space-y-3">
        {items.map((r) => (
          <li key={r.id} className="rounded-[1.5rem] bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="text-sm">
                {mode === "incoming" ? (
                  <p>
                    <Link target="_blank" href={`${PORTAL_URL}/directory/${r.requesterId}`} className="font-medium">{r.requesterName}</Link>
                    <span className="text-muted"> ({r.requesterBranch}) asked to see </span>
                    {r.targetUserId === meId ? <span className="font-medium">your details</span> : <Link target="_blank" href={`${PORTAL_URL}/directory/${r.targetUserId}`} className="font-medium">{r.targetName}&apos;s details</Link>}
                    {r.targetUserId !== meId && <span className="text-muted"> ({r.targetBranch})</span>}
                  </p>
                ) : (
                  <p><span className="text-muted">You asked to see </span><Link target="_blank" href={`${PORTAL_URL}/directory/${r.targetUserId}`} className="font-medium">{r.targetName}</Link><span className="text-muted"> ({r.targetBranch})</span></p>
                )}
                <p className="mt-2 rounded-xl bg-soft px-3 py-2">“{r.reason}”</p>
                <p className="mt-2 text-xs text-muted">
                  {formatDate(r.createdAt)}
                  {r.decisionNote && <> · Note: {r.decisionNote}</>}
                  {r.expiresAt && r.status === "Approved" && <> · Access until {formatDate(r.expiresAt)}</>}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={r.status} />
                {mode === "incoming" && r.status === "Pending" && <Button className="px-3 py-1.5" onClick={() => { setDeciding(r); setNote(""); }}>Review</Button>}
                {mode === "incoming" && r.status === "Approved" && (
                  <Button variant="outline" className="px-3 py-1.5" loading={busy === r.id} onClick={() => act(r.id, () => api(`/api/reveal-requests/${r.id}/revoke`, { method: "POST" }))}>Revoke</Button>
                )}
                {mode === "outgoing" && r.status === "Pending" && (
                  <Button variant="ghost" className="px-3 py-1.5" loading={busy === r.id} onClick={() => act(r.id, () => api(`/api/reveal-requests/${r.id}/revoke`, { method: "POST" }))}>Cancel</Button>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <Modal open={!!deciding} onClose={() => setDeciding(null)} title="Share contact details?">
        {deciding && (
          <div className="space-y-5">
            <p className="text-sm text-muted">
              <span className="font-medium text-ink">{deciding.requesterName}</span> from {deciding.requesterBranch} would see the mobile number, email, birthday and address of{" "}
              <span className="font-medium text-ink">{deciding.targetUserId === meId ? "you" : deciding.targetName}</span>.
            </p>
            <p className="rounded-xl bg-soft px-4 py-3 text-sm">“{deciding.reason}”</p>
            {error && <Alert>{error}</Alert>}
            <Field label="Note (optional)" htmlFor="note"><Input id="note" value={note} onChange={(e) => setNote(e.target.value)} /></Field>
            <Field label="Access lasts" htmlFor="days">
              <select id="days" value={days} onChange={(e) => setDays(e.target.value)} className="w-full rounded-xl border border-line px-4 py-3 text-sm">
                <option value="7">7 days</option>
                <option value="30">30 days</option>
                <option value="90">90 days</option>
                <option value="">Until revoked</option>
              </select>
            </Field>
            <div className="flex justify-end gap-2">
              <Button variant="outline" loading={busy === "no"} onClick={() => act("no", () => api(`/api/reveal-requests/${deciding.id}/decide`, { body: { approve: false, note: note || null } }))}>Decline</Button>
              <Button loading={busy === "yes"} onClick={() => act("yes", () => api(`/api/reveal-requests/${deciding.id}/decide`, { body: { approve: true, note: note || null, validForDays: days ? Number(days) : null } }))}>Approve</Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
