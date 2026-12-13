"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GoogleIcon } from "@/components/shared/icons";
import { signIn } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";

export default function GoogleButton({ label = "Continue with Google" }) {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    clearToken();
    // After Google finishes, /auth/redirect sends the user to their own dashboard
    const { error } = await signIn.social({ provider: "google", callbackURL: "/auth/redirect" });
    if (error) {
      toast.error(error.message || "Google sign in failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <Button type="button" variant="outline" className="w-full" onClick={handleClick} disabled={loading}>
      {loading ? <Loader2 className="size-4 animate-spin" /> : <GoogleIcon className="size-5" />}
      {label}
    </Button>
  );
}