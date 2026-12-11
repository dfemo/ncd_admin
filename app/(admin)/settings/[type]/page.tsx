"use client";

import { notFound, useParams } from "next/navigation";
import { useState } from "react";
import { Alert, Button, Card, Input, PageHeader, PageLoader } from "@/components/ui";
import { api, errorMessage } from "@/lib/api";
import { useApi } from "@/lib/useApi";
import type { Lookup } from "@/lib/types";

const TYPES: Record<string, { type: string; title: string; lead: string }> = {
  departments: { type: "Department", title: "Departments", lead: "Members choose one in their profile guide, or “None”." },
  posts: { type: "Post", title: "Posts", lead: "Positions a member may hold, e.g. Secretary." },
  titles: { type: "Title", title: "Titles", lead: "Shown before a member's name, e.g. Bro., Sis., Dr." },
  "marital-status": { type: "MaritalStatus", title: "Marital status", lead: "Options shown in the profile guide." },
};

export default function LookupSettingsPage() {
  const { type: slug } = useParams<{ type: string }>();
  const cfg = TYPES[slug];
  const list = useApi<Lookup[]>(cfg ? `/api/admin/lookups?type=${cfg.type}` : null);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (!cfg) notFound();

  async function run(key: string, fn: () => Promise<unknown>) {
    setBusy(key);
    setError(null);
    try { await fn(); list.reload(); return true; } catch (e) { setError(errorMessage(e)); return false; } finally { setBusy(null); }
  }

  const save = (l: Lookup, patch: Partial<Lookup>) =>
    run(l.id, () => api(`/api/admin/lookups/${l.id}`, { method: "PUT", body: { type: cfg.type, name: patch.name ?? l.name, isActive: patch.isActive ?? l.isActive, sortOrder: patch.sortOrder ?? l.sortOrder } }));

  return (
    <div className="max-w-3xl">
      <PageHeader title={cfg.title} lead={cfg.lead} />
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}
      <Card>
        <form
          className="flex gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            const ok = await run("add", () => api("/api/admin/lookups", { body: { type: cfg.type, name, isActive: true, sortOrder: list.data?.length ?? 0 } }));
            if (ok) setName("");
          }}
        >
          <Input required maxLength={80} placeholder={`New ${cfg.title.toLowerCase().replace(/s$/, "")}`} value={name} onChange={(e) => setName(e.target.value)} aria-label="Name" />
          <Button type="submit" loading={busy === "add"}>Add</Button>
        </form>
        {list.loading && !list.data ? <PageLoader /> : (
          <ul className="mt-5 divide-y divide-line">
            {list.data?.map((l, i) => (
              <li key={l.id} className="flex items-center gap-3 py-3">
                {editing?.id === l.id ? (
                  <form className="flex flex-1 gap-2" onSubmit={async (e) => { e.preventDefault(); if (await save(l, { name: editing.name })) setEditing(null); }}>
                    <Input autoFocus required maxLength={80} value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} aria-label="Name" />
                    <Button type="submit" loading={busy === l.id}>Save</Button>
                    <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
                  </form>
                ) : (
                  <>
                    <span className={`flex-1 ${l.isActive ? "" : "text-muted line-through"}`}>{l.name}</span>
                    <div className="flex items-center gap-1 text-sm">
                      <button className="rounded-lg px-2 py-1 hover:bg-soft disabled:opacity-30" disabled={i === 0} onClick={async () => { const prev = list.data![i - 1]!; if (await save(l, { sortOrder: i - 1 })) await save(prev, { sortOrder: i }); }} aria-label={`Move ${l.name} up`}>↑</button>
                      <button className="rounded-lg px-3 py-1 hover:bg-soft" onClick={() => setEditing({ id: l.id, name: l.name })}>Rename</button>
                      <button className="rounded-lg px-3 py-1 hover:bg-soft" onClick={() => save(l, { isActive: !l.isActive })}>{l.isActive ? "Hide" : "Show"}</button>
                      <button
                        className="rounded-lg px-3 py-1 text-red-600 hover:bg-red-50"
                        onClick={() => { if (confirm(`Delete “${l.name}”? Members using it will have it cleared.`)) run("del" + l.id, () => api(`/api/admin/lookups/${l.id}`, { method: "DELETE" })); }}
                      >Delete</button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
