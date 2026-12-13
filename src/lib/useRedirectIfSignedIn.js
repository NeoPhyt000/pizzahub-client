"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

// Used on /signin and /signup. Returns true while we are checking or leaving the page.
export function useRedirectIfSignedIn(next) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const signedIn = !!session?.user;

  useEffect(() => {
    if (signedIn) router.replace(`/auth/redirect${next ? `?next=${encodeURIComponent(next)}` : ""}`);
  }, [signedIn, next, router]);

  return isPending || signedIn;
}