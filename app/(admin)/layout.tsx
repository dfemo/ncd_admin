"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Sidebar } from "@/components/Sidebar";
import { Button, Card, PageLoader } from "@/components/ui";
import { useAuth } from "@/lib/auth";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) return <PageLoader />;
  if (!user.isAdmin || user.status !== "Active") {
    return (
      <main className="grid min-h-screen place-items-center p-4">
        <Card className="max-w-md text-center">
          <h1 className="display text-3xl">No admin access</h1>
          <p className="mt-3 text-sm text-muted">Your account doesn&apos;t hold a leadership role. Ask a super admin if you think this is wrong.</p>
          <Button variant="outline" className="mt-6" onClick={signOut}>Log out</Button>
        </Card>
      </main>
    );
  }

  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-3 p-3 lg:flex-row lg:gap-6">
      <Sidebar />
      <main className="min-w-0 flex-1 py-2 lg:py-4">{children}</main>
    </div>
  );
}
