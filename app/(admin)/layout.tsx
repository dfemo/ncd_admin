"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AdminNav } from "@/components/AdminNav";
import { Button, Card, PageLoader } from "@/components/ui";
import { Wash } from "@/components/Wash";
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
          <h1 className="text-3xl">No admin access</h1>
          <p className="mt-3 text-sm text-muted">Your account doesn&apos;t hold a leadership role. Ask a super admin if you think this is wrong.</p>
          <Button variant="outline" className="mt-6" onClick={signOut}>Log out</Button>
        </Card>
      </main>
    );
  }

  return (
    <div className="pb-14">
      <AdminNav />
      <Wash className="-mt-32 h-56 sm:h-60" />
      <main className="mx-auto mt-6 max-w-[1240px] px-4 sm:px-8">{children}</main>
    </div>
  );
}
