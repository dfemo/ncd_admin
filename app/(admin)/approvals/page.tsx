"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Alert, Button, Card, Empty, Field, Modal, PageHeader, PageLoader, Tabs, Textarea } from "@/components/ui";
import { api, errorMessage, formatDate } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { canBranchApprove, canFinalApprove } from "@/lib/roles";
import { useApi } from "@/lib/useApi";
import type { PendingMember } from "@/lib/types";

type Stage = "branch" | "district";
type Action = { kind: "recommend" | "approve" | "reject"; member: PendingMember } | null;

export default function ApprovalsPage() {
  return (
    <Suspense>
      <Approvals />
    </Suspense>
  );
}

function Approvals() {
  const { user } = useAuth();
  const params = useSearchParams();
  const [stage, setStage] = useState<Stage>(params.get("stage") === "district" ? "district" : "branch");
  const list = useApi<PendingMember[]>(`/api/admin/approvals?stage=${stage}`);
  const [action, setAction] = useState<Action>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tabs: { value: Stage; label: string }[] = [];
  if (canBranchApprove(user)) tabs.push({ value: "branch", label: "Branch review" });
  if (canFinalApprove(user)) tabs.push({ value: "district", label: "Final approval" });

  async function submit() {
    if (!action) return;
    setBusy(true);
    setError(null);
    const id = action.member.id;
    try {
      if (action.kind === "recommend") await api(`/api/admin/approvals/${id}/recommend`, { body: { message: text } });
      if (action.kind === "approve") await api(`/api/admin/approvals/${id}/approve`, { method: "POST" });
      if (action.kind === "reject") await api(`/api/admin/approvals/${id}/reject`, { body: { note: text || null } });
      setAction(null);
      list.reload();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader title="Approvals" lead="New members are recommended by their branch president, then approved by the district president or a super admin." />
      {tabs.length > 1 && <Tabs value={stage} onChange={setStage} tabs={tabs} />}
      {tabs.length === 0 && <Alert tone="info">Only branch presidents and district leadership review sign-ups.</Alert>}
      {list.error && <Alert>{list.error}</Alert>}
      {list.loading && !list.data ? <PageLoader /> : list.data?.length === 0 ? (
        <Empty title="All caught up">{stage === "branch" ? "No sign-ups are waiting for branch review." : "No recommendations are waiting for final approval."}</Empty>
      ) : (
        <ul className="space-y-3">
          {list.data?.map((m) => (
            <li key={m.id}>
              <Card className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 text-sm">
                  <p className="text-lg">{m.fullName}</p>
                  <p className="text-muted">{m.branchName} · {m.phoneNumber}{m.email ? ` · ${m.email}` : ""}</p>
                  <p className="mt-1 text-xs text-muted">Signed up {formatDate(m.createdAt)}</p>
                  {m.branchApprovalMessage && (
                    <div className="mt-3 rounded-xl bg-soft p-3">
                      <p className="text-xs text-muted">Recommendation from {m.branchApprovedBy ?? "branch president"} · {formatDate(m.branchApprovedAt)}</p>
                      <p className="mt-1 whitespace-pre-line">{m.branchApprovalMessage}</p>
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => { setAction({ kind: "reject", member: m }); setText(""); }}>Reject</Button>
                  {stage === "branch"
                    ? <Button onClick={() => { setAction({ kind: "recommend", member: m }); setText(""); }}>Recommend</Button>
                    : <Button onClick={() => setAction({ kind: "approve", member: m })}>Approve</Button>}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={!!action}
        onClose={() => setAction(null)}
        title={action?.kind === "recommend" ? "Recommend for approval" : action?.kind === "approve" ? "Give final approval" : "Reject sign-up"}
      >
        {action && (
          <div className="space-y-5">
            <p className="text-sm text-muted"><span className="font-medium text-ink">{action.member.fullName}</span> · {action.member.branchName}</p>
            {error && <Alert>{error}</Alert>}
            {action.kind === "recommend" && (
              <Field label="Message to the district" htmlFor="msg" hint="The district president reads this before giving final approval.">
                <Textarea id="msg" required minLength={3} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. Known member of our branch, active in the choir since 2023." />
              </Field>
            )}
            {action.kind === "approve" && action.member.branchApprovalMessage && (
              <p className="rounded-xl bg-soft p-3 text-sm">“{action.member.branchApprovalMessage}”</p>
            )}
            {action.kind === "reject" && (
              <Field label="Reason (shown to the applicant)" htmlFor="why">
                <Textarea id="why" maxLength={500} value={text} onChange={(e) => setText(e.target.value)} />
              </Field>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setAction(null)}>Cancel</Button>
              <Button variant={action.kind === "reject" ? "danger" : "primary"} loading={busy} disabled={action.kind === "recommend" && text.trim().length < 3} onClick={submit}>
                {action.kind === "recommend" ? "Send recommendation" : action.kind === "approve" ? "Approve member" : "Reject"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
