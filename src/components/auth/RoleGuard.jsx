"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageLoader from "@/components/shared/PageLoader";
import { signOut, useSession } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { dashboardPath } from "@/lib/roles";

/**
 * <RoleGuard allow={["vendor"]}> ... </RoleGuard>
 * - waits for the session (no redirect while loading, so a page reload keeps you logged in)
 * - not logged in -> Sign In, wrong role -> your own dashboard, blocked -> blocked screen
 */
export default function RoleGuard({ allow, children }) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const user = session?.user;
  const role = user?.role || "customer";
  const allowKey = allow.join(",");
  const allowed = !!user && !user.isBlocked && allow.includes(role);

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace(`/signin?redirect=${encodeURIComponent(pathname)}`);
    } else if (user.roleSelected === false) {
      router.replace("/onboarding");
    } else if (!user.isBlocked && !allow.includes(role)) {
      toast.error("You do not have access to that page", { id: "no-access" });
      router.replace(dashboardPath(role));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPending, user, role, allowKey, pathname, router]);

  async function handleLogout() {
    await signOut();
    clearToken();
    router.replace("/");
    router.refresh();
  }

  if (user?.isBlocked) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <Ban className="size-14 text-destructive" />
        <h1 className="section-title !text-3xl">Account blocked</h1>
        <p className="max-w-md text-muted-foreground">
          An admin has blocked this account, so dashboards and ordering are switched off. Contact support if you think this is a mistake.
        </p>
        <Button variant="outline" onClick={handleLogout}>
          Log out
        </Button>
      </div>
    );
  }

  if (isPending || !allowed) return <PageLoader label="Loading your dashboard..." />;

  return children;
}