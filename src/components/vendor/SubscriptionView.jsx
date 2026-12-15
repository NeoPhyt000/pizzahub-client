"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Crown, Loader2, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import ErrorState from "@/components/shared/ErrorState";
import StatusBadge from "@/components/shared/StatusBadge";
import { EmptyState } from "@/components/dashboard/ListTools";
import PageHeader from "@/components/dashboard/PageHeader";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/constants";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { useApi } from "@/lib/useApi";
import { cn } from "@/lib/utils";

const FREE = ["Up to 3 active menu items", "Basic vendor dashboard", "Order management"];
const PREMIUM = ["Unlimited active menu items", "Premium vendor badge", "Featured placement on the home page", "Everything in Free"];

function PlanCard({ name, price, features, current, highlight, children }) {
  return (
    <section className={cn("flex flex-col rounded-2xl border-2 border-ink bg-card p-6", highlight ? "shadow-hard" : "shadow-hard-sm")}>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl">{name}</h2>
        {current && <span className="sticker">Current plan</span>}
      </div>
      <p className="mt-3 font-display text-4xl">
        {price}
        <span className="font-sans text-sm text-muted-foreground"> / month</span>
      </p>
      <ul className="mb-6 mt-5 space-y-2.5 text-sm">
        {features.map((f) => (
          <li key={f} className="flex gap-2">
            <Check className="mt-0.5 size-4 shrink-0 text-basil dark:text-secondary" /> {f}
          </li>
        ))}
      </ul>
      <div className="mt-auto">{children}</div>
    </section>
  );
}

function PaymentHistory() {
  const { data, loading, error, reload } = useApi("/api/payments/transactions");
  const payments = data?.items ?? [];

  if (error) return <ErrorState title="Could not load your payments" message={error} onRetry={reload} />;
  if (loading && !data) return <Skeleton className="h-32 rounded-2xl" />;
  if (!payments.length) return <EmptyState Icon={Receipt} title="No payments yet" text="Your Premium payments will be listed here." />;

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-ink bg-card shadow-hard-sm">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="px-4">Date</TableHead>
            <TableHead>Plan</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {payments.map((p) => (
            <TableRow key={p.id}>
              <TableCell className="px-4">{fmtDateTime(p.createdAt)}</TableCell>
              <TableCell className="capitalize">{p.plan}</TableCell>
              <TableCell className="font-bold">{formatPrice(p.amount)}</TableCell>
              <TableCell>
                <StatusBadge status={p.status} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default function SubscriptionView() {
  const { data, loading, error, reload } = useApi("/api/payments/subscription");
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const sub = data?.subscription;
  const premium = sub?.plan === "premium";

  async function upgrade() {
    setBusy(true);
    try {
      const { url } = await api("/api/payments/create-checkout-session", { method: "POST" });
      window.location.assign(url);
    } catch (err) {
      toast.error(err.message);
      setBusy(false);
    }
  }

  async function setCancel(cancelAtPeriodEnd) {
    setBusy(true);
    try {
      const res = await api("/api/payments/subscription", { method: "PATCH", body: { cancelAtPeriodEnd } });
      toast.success(res.message);
      setConfirming(false);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (error) {
    return (
      <>
        <PageHeader title="Subscription" />
        <ErrorState title="Could not load your subscription" message={error} onRetry={reload} />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Subscription" description="Choose the plan that fits your restaurant. Payments are handled by Stripe." />

      {!sub ? (
        <div className="grid gap-6 lg:grid-cols-2" aria-busy={loading}>
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <PlanCard name="Free" price="$0" features={FREE} current={!premium}>
            {!premium && (
              <p className="text-sm text-muted-foreground">
                {sub.activeItems} of {sub.freeLimit} menu slots used. Pending and approved items use a slot.
              </p>
            )}
          </PlanCard>

          <PlanCard name="Premium" price={formatPrice(sub.priceCents / 100)} features={PREMIUM} current={premium} highlight>
            {premium ? (
              <div className="space-y-3">
                <p className="text-sm">
                  {sub.cancelAtPeriodEnd ? "Ends on " : sub.canManage ? "Renews on " : "Active until "}
                  <b>{fmtDate(sub.expiresAt)}</b>
                  {sub.cancelAtPeriodEnd && `. After that only your ${sub.freeLimit} oldest items stay active.`}
                </p>
                {sub.canManage && sub.cancelAtPeriodEnd && (
                  <Button onClick={() => setCancel(false)} disabled={busy}>
                    {busy && <Loader2 className="size-4 animate-spin" />} Resume Premium
                  </Button>
                )}
                {sub.canManage && !sub.cancelAtPeriodEnd && (
                  <Button variant="outline" onClick={() => setConfirming(true)} disabled={busy}>
                    Cancel subscription
                  </Button>
                )}
              </div>
            ) : (
              <Button size="lg" className="w-full" onClick={upgrade} disabled={busy}>
                {busy ? <Loader2 className="size-4 animate-spin" /> : <Crown className="size-4" />}
                {busy ? "Opening Stripe..." : "Upgrade to Premium"}
              </Button>
            )}
          </PlanCard>
        </div>
      )}

      <section className="mt-10">
        <h2 className="mb-4 text-2xl">Payment history</h2>
        <PaymentHistory />
      </section>

      <Dialog open={confirming} onOpenChange={(open) => !open && !busy && setConfirming(false)}>
        <DialogContent className="border-2 border-ink">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Cancel Premium?</DialogTitle>
            <DialogDescription>
              You keep Premium until {fmtDate(sub?.expiresAt)}. You will not be charged again, and you can resume before that date.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setConfirming(false)} disabled={busy}>
              Keep Premium
            </Button>
            <Button onClick={() => setCancel(true)} disabled={busy}>
              {busy && <Loader2 className="size-4 animate-spin" />} Cancel subscription
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
