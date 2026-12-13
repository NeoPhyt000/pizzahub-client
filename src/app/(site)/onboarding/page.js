"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthShell from "@/components/auth/AuthShell";
import PageLoader from "@/components/shared/PageLoader";
import { useSession } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { dashboardPath } from "@/lib/roles";
import { cn } from "@/lib/utils";

const ROLES = [
  { value: "customer", title: "Customer", text: "Order pizza from local shops" },
  { value: "vendor", title: "Vendor", text: "I own a restaurant" },
];

const poster = {
  headline: "One last thing before the first slice.",
  points: ["Pick how you will use PizzaHub.", "You can only choose this once, so choose carefully."],
};

export default function OnboardingPage() {
  const router = useRouter();
  const { data: session, isPending, refetch } = useSession();
  const user = session?.user;

  const [role, setRole] = useState("customer");
  const [businessName, setBusinessName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isPending) return;
    if (!user) router.replace("/signin");
    else if (user.roleSelected !== false) router.replace(dashboardPath(user.role));
  }, [isPending, user, router]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (role === "vendor" && businessName.trim().length < 2) {
      toast.error("Enter your restaurant name");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, businessName }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Could not save your choice");

      clearToken();
      await refetch();
      toast.success("All set! Welcome to PizzaHub.");
      router.replace(dashboardPath(role));
    } catch (err) {
      toast.error(err.message);
      setLoading(false);
    }
  }

  if (isPending || !user || user.roleSelected !== false) return <PageLoader label="Getting things ready..." />;

  return (
    <AuthShell title={`Welcome, ${user.name.split(" ")[0]}`} subtitle="Tell us how you will use PizzaHub." poster={poster}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account role">
          {ROLES.map((r) => (
            <button
              key={r.value}
              type="button"
              role="radio"
              aria-checked={role === r.value}
              onClick={() => setRole(r.value)}
              className={cn(
                "rounded-xl border-2 p-3 text-left transition-all",
                role === r.value ? "border-ink bg-accent shadow-hard-sm" : "border-border bg-background hover:border-ink"
              )}
            >
              <span className="block font-bold">{r.title}</span>
              <span className="block text-xs text-muted-foreground">{r.text}</span>
            </button>
          ))}
        </div>

        {role === "vendor" && (
          <div className="space-y-1.5">
            <Label htmlFor="businessName">Restaurant name</Label>
            <Input id="businessName" value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
          </div>
        )}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="size-4 animate-spin" />}
          {loading ? "Saving..." : "Continue"}
        </Button>
      </form>
    </AuthShell>
  );
}