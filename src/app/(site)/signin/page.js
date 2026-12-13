"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthShell from "@/components/auth/AuthShell";
import GoogleButton from "@/components/auth/GoogleButton";
import PasswordInput from "@/components/auth/PasswordInput";
import PageLoader from "@/components/shared/PageLoader";
import { signIn } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { safeNext } from "@/lib/roles";
import { validateSignIn } from "@/lib/validators";
import { useRedirectIfSignedIn } from "@/lib/useRedirectIfSignedIn";

const poster = {
  headline: "Your oven is warm. Welcome back.",
  points: [
    "Customers: check where your order is right now.",
    "Vendors: accept new orders and update your menu.",
    "Admins: review items and keep the platform tidy.",
  ],
};

function SignInForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("redirect"));
  const checking = useRedirectIfSignedIn(next);

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateSignIn(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    const { error } = await signIn.email({ email: form.email.trim(), password: form.password });
    if (error) {
      setLoading(false);
      toast.error(error.message || "Invalid email or password");
      return;
    }

    clearToken();
    toast.success("Welcome back!");
    // /auth/redirect decides the destination based on the user's role
    router.replace(`/auth/redirect${next ? `?next=${encodeURIComponent(next)}` : ""}`);
  }

  if (checking) return <PageLoader label="Checking your session..." />;

  return (
    <AuthShell title="Sign in" subtitle="Enter your details to pick up where you left off." poster={poster}>
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" value={form.email} onChange={update("email")} aria-invalid={!!errors.email} />
          {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <PasswordInput id="password" autoComplete="current-password" value={form.password} onChange={update("password")} aria-invalid={!!errors.password} />
          {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="size-4 animate-spin" />}
          {loading ? "Signing in..." : "Sign in"}
        </Button>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
        </div>

        <GoogleButton label="Sign in with Google" next={next} />

        <p className="text-center text-sm text-muted-foreground">
          New to PizzaHub?{" "}
          <Link href="/signup" className="font-bold text-primary underline-offset-4 hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}

// useSearchParams needs a Suspense boundary
export default function SignInPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <SignInForm />
    </Suspense>
  );
}