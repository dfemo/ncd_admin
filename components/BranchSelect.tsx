"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { BranchNode } from "@/lib/types";
import { Select } from "./ui";

/** Branches (with sub-branches) loaded from the backend. */
export function BranchSelect(props: React.SelectHTMLAttributes<HTMLSelectElement> & { placeholder?: string }) {
  const { placeholder = "Select your branch", ...rest } = props;
  const [branches, setBranches] = useState<BranchNode[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    api<BranchNode[]>("/api/branches").then(setBranches).catch(() => setFailed(true));
  }, []);

  return (
    <Select {...rest} disabled={rest.disabled || !branches}>
      <option value="">{failed ? "Couldn't load branches" : branches ? placeholder : "Loading branches…"}</option>
      {branches?.map((b) =>
        b.subBranches.length ? (
          <optgroup key={b.id} label={b.name}>
            <option value={b.id}>{b.name}</option>
            {b.subBranches.map((s) => <option key={s.id} value={s.id}>{b.name} — {s.name}</option>)}
          </optgroup>
        ) : (
          <option key={b.id} value={b.id}>{b.name}</option>
        ),
      )}
    </Select>
  );
}
