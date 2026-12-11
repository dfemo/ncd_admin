"use client";

import { useState } from "react";
import { Alert, Avatar, Button, Card, Empty, Field, Modal, PageHeader, PageLoader, Tabs, Textarea } from "@/components/ui";
import { api, errorMessage, formatDate } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { Wish } from "@/lib/types";

type Status = "PendingApproval" | "Listed" | "Rejected" | "Fulfilled";

export default function WishlistReviewPage() {
  const [status, setStatus] = useState<Status>("PendingApproval");
  const list = useApi<Wish[]>(`/api/admin/wishlist?status=${status}`);
  const [deciding, setDeciding] = useState<{ wish: Wish; approve: boolean } | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function decide() {
    if (!deciding) return;
    setBusy(true);
    setError(null);
    try {
      await api(`/api/admin/wishlist/${deciding.wish.id}/${deciding.approve ? "approve" : "reject"}`, { body: { note: note || null } });
      setDeciding(null);
      list.reload();
    } catch (e) { setError(errorMessage(e)); } finally { setBusy(false); }
  }

  return (
    <div>
      <PageHeader title="Wishlist review" lead="Help requests from members of your branch. Approved requests are listed for every signed-in member." />
      <Tabs value={status} onChange={setStatus} tabs={[
        { value: "PendingApproval", label: "To review" }, { value: "Listed", label: "Listed" },
        { value: "Fulfilled", label: "Fulfilled" }, { value: "Rejected", label: "Rejected" },
      ]} />
      {list.error && <Alert>{list.error}</Alert>}
      {list.loading && !list.data ? <PageLoader /> : list.data?.length === 0 ? <Empty title="Nothing here" /> : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {list.data?.map((w) => (
            <li key={w.id}>
              <Card className="flex h-full flex-col">
                <div className="flex items-center gap-3">
                  <Avatar name={w.requesterName} url={w.requesterPhotoUrl} size={36} />
                  <div className="text-sm"><p className="font-medium">{w.requesterName}</p><p className="text-xs text-muted">{w.requesterBranch} · {formatDate(w.createdAt)}</p></div>
                  {w.category && <span className="ml-auto rounded-full bg-soft px-2.5 py-1 text-xs">{w.category}</span>}
                </div>
                <p className="mt-4 text-lg">{w.title}</p>
                <p className="mt-2 whitespace-pre-line text-sm text-muted">{w.description}</p>
                {w.reviewNote && <p className="mt-3 rounded-xl bg-soft p-3 text-xs">Note: {w.reviewNote}</p>}
                {status === "Listed" && <p className="mt-3 text-xs text-muted">{w.pledgeCount} pledge{w.pledgeCount === 1 ? "" : "s"}</p>}
                {status === "PendingApproval" && (
                  <div className="mt-auto flex justify-end gap-2 pt-5">
                    <Button variant="outline" onClick={() => { setDeciding({ wish: w, approve: false }); setNote(""); }}>Reject</Button>
                    <Button onClick={() => { setDeciding({ wish: w, approve: true }); setNote(""); }}>Approve & list</Button>
                  </div>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}
      <Modal open={!!deciding} onClose={() => setDeciding(null)} title={deciding?.approve ? "List this request?" : "Reject this request?"}>
        {deciding && (
          <div className="space-y-5">
            <p className="text-sm">“{deciding.wish.title}” from {deciding.wish.requesterName}</p>
            {error && <Alert>{error}</Alert>}
            <Field label={deciding.approve ? "Note to the member (optional)" : "Reason (shown to the member)"} htmlFor="note">
              <Textarea id="note" maxLength={500} className="min-h-20" value={note} onChange={(e) => setNote(e.target.value)} />
            </Field>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setDeciding(null)}>Cancel</Button>
              <Button variant={deciding.approve ? "primary" : "danger"} loading={busy} onClick={decide}>{deciding.approve ? "Approve & list" : "Reject"}</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
