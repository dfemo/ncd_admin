"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Alert, Button, Field, Input, PageLoader } from "@/components/ui";
import { api, errorMessage, tokenStore } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { AuthResponse, Me } from "@/lib/types";

const PORTAL_URL = process.env.NEXT_PUBLIC_PORTAL_URL ?? "http://localhost:3001";

function adminProblem(u: Me) {
  if (u.status !== "Active") return "Your account isn't active yet.";
  if (!u.isAdmin) return "This account doesn't have access to the admin dashboard. Use the members portal instead.";
  return null;
}

export default function AdminLoginPage() {
  const router = useRouter();
  const { signIn, refresh } = useAuth();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Single sign-in from the members portal: the token arrives in the URL fragment (never sent to a server).
  const hash = useSyncExternalStore(() => () => {}, () => window.location.hash, () => "");
  const handoffToken = hash.match(/handoff=([^&]+)/)?.[1];
  const [handoffDone, setHandoffDone] = useState(false);

  useEffect(() => {
    if (!handoffToken) return;
    history.replaceState(null, "", window.location.pathname);
    tokenStore.set(decodeURIComponent(handoffToken));
    refresh().then((u) => {
      const problem = u ? adminProblem(u) : "That session has expired. Please log in.";
      if (!problem) return router.replace("/");
      tokenStore.clear();
      setError(problem);
      setHandoffDone(true);
    });
  }, [handoffToken, refresh, router]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await api<AuthResponse>("/api/auth/login", { body: { phoneNumber: phone, password } });
      const problem = adminProblem(res.user);
      if (problem) { tokenStore.clear(); setError(problem); return; }
      signIn(res);
      router.replace("/");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (handoffToken && !handoffDone) return <PageLoader />;

  return (
    <main className="grid min-h-screen place-items-center p-4">
      <div className="w-full max-w-md rounded-[2rem] bg-white p-8 sm:p-10">
        <p className="flex items-center gap-2.5 text-lg font-semibold"><Image src="/crest.png" alt="" width={121} height={129} priority className="h-11 w-auto" />New Covenant District Youth <span className="ml-1 rounded-lg bg-ink px-2 py-0.5 align-middle text-xs font-normal text-white">admin</span></p>
        <h1 className="display mt-8 text-4xl">Operations dashboard</h1>
        <p className="mt-2 text-sm text-muted">Use your normal member login. Leadership roles unlock this dashboard.</p>
        <form onSubmit={submit} className="mt-8 space-y-5">
          {error && <Alert>{error}</Alert>}
          <Field label="Mobile number" htmlFor="phone"><Input id="phone" type="tel" required autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
          <Field label="Password" htmlFor="pw"><Input id="pw" type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></Field>
          <Button type="submit" variant="dark" loading={busy} className="w-full py-3.5">Log in</Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted"><a href={PORTAL_URL} className="underline underline-offset-4">Go to the members portal</a></p>
      </div>
    </main>
  );
}
