"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import PageLoader from "@/components/shared/PageLoader";
import { signOut, useSession } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { dashboardPath, safeNext } from "@/lib/roles";

function Redirector() {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));

  useEffect(() => {
    if (isPending) return;
    const user = session?.user;

    if (!user) {
      router.replace("/signin");
      return;
    }
    if (user.isBlocked) {
      signOut().then(() => {
        clearToken();
        toast.error("Your account has been blocked. Please contact support.", { id: "blocked" });
        router.replace("/signin");
      });
      return;
    }
    if (user.roleSelected === false) {
      router.replace("/onboarding");
      return;
    }
    router.replace(next || dashboardPath(user.role));
  }, [isPending, session, next, router]);

  return <PageLoader label="Taking you to your dashboard..." className="min-h-screen" />;
}

export default function AuthRedirect() {
  return (
    <Suspense fallback={<PageLoader className="min-h-screen" />}>
      <Redirector />
    </Suspense>
  );
}