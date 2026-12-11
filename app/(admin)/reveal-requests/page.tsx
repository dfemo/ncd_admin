"use client";

import { useState } from "react";
import { RevealList } from "@/components/RevealList";
import { Alert, PageHeader, PageLoader, Tabs } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { useApi } from "@/lib/useApi";
import type { RevealRequest } from "@/lib/types";

export default function RevealRequestsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<"pending" | "all">("pending");
  const list = useApi<RevealRequest[]>(`/api/reveal-requests/incoming?pendingOnly=${tab === "pending"}`);
  return (
    <div>
      <PageHeader
        title="Contact requests"
        lead="Leaders and members from other branches can't see your members' contact details unless you or the member approves."
      />
      <Tabs value={tab} onChange={setTab} tabs={[{ value: "pending", label: "Pending" }, { value: "all", label: "All" }]} />
      {list.error && <Alert>{list.error}</Alert>}
      {list.loading && !list.data ? <PageLoader /> : list.data && <RevealList items={list.data} mode="incoming" meId={user?.id} onChange={list.reload} />}
    </div>
  );
}
