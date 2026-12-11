"use client";

import { useRef, useState } from "react";
import { BranchSelect } from "@/components/BranchSelect";
import { Alert, Button, Card, Field, PageHeader } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import type { ImportResult } from "@/lib/types";

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  a.click();
  URL.revokeObjectURL(url);
}

export default function ImportPage() {
  const [branchId, setBranchId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function getTemplate() {
    setBusy("template");
    setError(null);
    try { download(await api<Blob>("/api/admin/import/template"), "ncd-youth-members-template.xlsx"); }
    catch (e) { setError(errorMessage(e)); } finally { setBusy(null); }
  }

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setBusy("upload");
    setError(null);
    setResult(null);
    const form = new FormData();
    form.append("branchId", branchId);
    form.append("file", file);
    try {
      setResult(await api<ImportResult>("/api/admin/import", { form }));
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
    } catch (err) { setError(errorMessage(err)); } finally { setBusy(null); }
  }

  function exportCodes() {
    if (!result) return;
    const esc = (s: string | null) => `"${(s ?? "").replace(/"/g, '""')}"`;
    const lines = ["Row,FullName,PhoneNumber,Outcome,ActivationCode,Note", ...result.rows.map((r) => [r.row, esc(r.fullName), esc(r.phoneNumber), r.outcome, r.activationCode ?? "", esc(r.error)].join(","))];
    download(new Blob([lines.join("\n")], { type: "text/csv" }), "import-results.csv");
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Bulk import" lead="Onboard a whole branch at once from the Excel template. Imported members are approved straight away." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <p className="text-sm text-muted">Step 1</p>
          <h2 className="mt-1 text-xl">Download the template</h2>
          <p className="mt-2 text-sm text-muted">It includes drop-downs for gender, department, post, title and marital status from your current settings. Full name and phone number are required.</p>
          <Button variant="outline" className="mt-5" loading={busy === "template"} onClick={getTemplate}>Download template (.xlsx)</Button>
        </Card>
        <Card>
          <p className="text-sm text-muted">Step 2</p>
          <h2 className="mt-1 text-xl">Upload for a branch</h2>
          <form onSubmit={upload} className="mt-4 space-y-4">
            <Field label="Branch" htmlFor="branch"><BranchSelect id="branch" required value={branchId} onChange={(e) => setBranchId(e.target.value)} placeholder="Select the members' branch" /></Field>
            <Field label="Filled template" htmlFor="file">
              <input ref={fileRef} id="file" type="file" required accept=".xlsx" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="block w-full text-sm file:mr-4 file:rounded-xl file:border-0 file:bg-soft file:px-4 file:py-2.5 file:text-sm" />
            </Field>
            <Button type="submit" loading={busy === "upload"} disabled={!file || !branchId}>Import members</Button>
          </form>
        </Card>
      </div>
      {error && <Alert>{error}</Alert>}
      {result && (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl">Import results</h2>
            <Button variant="dark" onClick={exportCodes}>Download results with codes (.csv)</Button>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-emerald-50 p-4"><p className="text-3xl tabular-nums">{result.created}</p><p className="text-xs text-muted">created</p></div>
            <div className="rounded-2xl bg-sun/25 p-4"><p className="text-3xl tabular-nums">{result.skipped}</p><p className="text-xs text-muted">skipped (already exist)</p></div>
            <div className="rounded-2xl bg-red-50 p-4"><p className="text-3xl tabular-nums">{result.failed}</p><p className="text-xs text-muted">failed</p></div>
          </div>
          <Alert tone="warning">Activation codes are shown only now. Download the results and send each member their code privately (valid 30 days). They activate at the members portal&apos;s Activate page.</Alert>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-xs text-muted"><tr><th className="py-2 font-normal">Row</th><th className="font-normal">Name</th><th className="font-normal">Phone</th><th className="font-normal">Outcome</th><th className="font-normal">Code</th><th className="font-normal">Note</th></tr></thead>
              <tbody>
                {result.rows.map((r) => (
                  <tr key={r.row} className="border-t border-line">
                    <td className="py-2 text-muted">{r.row}</td>
                    <td>{r.fullName}</td>
                    <td className="tabular-nums">{r.phoneNumber}</td>
                    <td className={r.outcome === "Created" ? "text-emerald-700" : r.outcome === "Failed" ? "text-red-600" : "text-muted"}>{r.outcome}</td>
                    <td className="font-mono tracking-wider">{r.activationCode ?? ""}</td>
                    <td className="text-xs text-muted">{r.error}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
