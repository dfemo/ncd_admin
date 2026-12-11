"use client";

import { useState } from "react";
import { Alert, Button, Card, Field, Input, Modal, PageHeader, PageLoader, Select } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { Branch } from "@/lib/types";

type Form = { id?: string; name: string; code: string; location: string; parentBranchId: string; isActive: boolean; sortOrder: number };
const EMPTY: Form = { name: "", code: "", location: "", parentBranchId: "", isActive: true, sortOrder: 0 };

export default function BranchesSettingsPage() {
  const list = useApi<Branch[]>("/api/admin/branches");
  const [form, setForm] = useState<Form | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parents = (list.data ?? []).filter((b) => !b.parentBranchId && b.id !== form?.id);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setBusy(true);
    setError(null);
    const body = { name: form.name, code: form.code, location: form.location || null, parentBranchId: form.parentBranchId || null, isActive: form.isActive, sortOrder: Number(form.sortOrder) || 0 };
    try {
      if (form.id) await api(`/api/admin/branches/${form.id}`, { method: "PUT", body });
      else await api("/api/admin/branches", { body });
      setForm(null);
      list.reload();
    } catch (err) { setError(errorMessage(err)); } finally { setBusy(false); }
  }

  async function remove(b: Branch) {
    if (!confirm(`Delete ${b.name}? This can't be undone.`)) return;
    setError(null);
    try { await api(`/api/admin/branches/${b.id}`, { method: "DELETE" }); list.reload(); }
    catch (err) { setError(errorMessage(err)); }
  }

  return (
    <div>
      <PageHeader title="Branches" lead="Branches and sub-branches members choose when they sign up. Branch presidents manage their branch and its sub-branches." action={<Button onClick={() => { setForm({ ...EMPTY }); setError(null); }}>Add branch</Button>} />
      {error && !form && <div className="mb-4"><Alert>{error}</Alert></div>}
      {list.loading && !list.data ? <PageLoader /> : (
        <Card className="overflow-x-auto p-0 sm:p-0">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line text-xs text-muted">
              <tr><th className="px-5 py-3 font-normal">Branch</th><th className="px-5 py-3 font-normal">Code</th><th className="px-5 py-3 font-normal">Location</th><th className="px-5 py-3 font-normal">Members</th><th className="px-5 py-3 font-normal">Status</th><th className="px-5 py-3" /></tr>
            </thead>
            <tbody>
              {list.data?.map((b) => (
                <tr key={b.id} className="border-b border-line last:border-0">
                  <td className={`px-5 py-3 ${b.parentBranchId ? "pl-12 text-muted" : "font-medium"}`}>{b.parentBranchId && <span aria-hidden>↳ </span>}{b.name}</td>
                  <td className="px-5 py-3 font-mono text-xs">{b.code}</td>
                  <td className="px-5 py-3">{b.location ?? "—"}</td>
                  <td className="px-5 py-3 tabular-nums">{b.memberCount}</td>
                  <td className="px-5 py-3">{b.isActive ? <span className="text-emerald-700">Active</span> : <span className="text-muted">Inactive</span>}</td>
                  <td className="px-5 py-3 text-right">
                    <Button variant="ghost" className="px-3 py-1.5" onClick={() => { setError(null); setForm({ id: b.id, name: b.name, code: b.code, location: b.location ?? "", parentBranchId: b.parentBranchId ?? "", isActive: b.isActive, sortOrder: b.sortOrder }); }}>Edit</Button>
                    {b.memberCount === 0 && <Button variant="ghost" className="px-3 py-1.5 text-red-600" onClick={() => remove(b)}>Delete</Button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? "Edit branch" : "Add branch"}>
        {form && (
          <form onSubmit={save} className="space-y-5">
            {error && <Alert>{error}</Alert>}
            <div className="grid gap-5 sm:grid-cols-[1fr_140px]">
              <Field label="Name" htmlFor="bname"><Input id="bname" required maxLength={120} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
              <Field label="Code" htmlFor="bcode"><Input id="bcode" required maxLength={20} className="uppercase" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} /></Field>
            </div>
            <Field label="Location" htmlFor="bloc"><Input id="bloc" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></Field>
            <Field label="Parent branch" htmlFor="bparent" hint="Leave empty for a main branch.">
              <Select id="bparent" value={form.parentBranchId} onChange={(e) => setForm({ ...form, parentBranchId: e.target.value })}>
                <option value="">None (main branch)</option>
                {parents.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </Select>
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Display order" htmlFor="border"><Input id="border" type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} /></Field>
              <label className="flex items-center gap-2 self-end pb-3 text-sm"><input type="checkbox" className="accent-violet" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active (shown at sign-up)</label>
            </div>
            <div className="flex justify-end gap-2"><Button type="button" variant="ghost" onClick={() => setForm(null)}>Cancel</Button><Button type="submit" loading={busy}>Save</Button></div>
          </form>
        )}
      </Modal>
    </div>
  );
}
