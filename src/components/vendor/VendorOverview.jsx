"use client";

import { CheckCircle2, Clock, Crown, PlusCircle, ShoppingBag, UtensilsCrossed } from "lucide-react";
import LinkButton from "@/components/shared/LinkButton";
import ErrorState from "@/components/shared/ErrorState";
import PageHeader from "@/components/dashboard/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import { ChartCard, OrdersBarChart, StatusDonut } from "@/components/dashboard/charts";
import { useApi } from "@/lib/useApi";
import { useSession } from "@/lib/auth-client";

const fmtDate = (d) => new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

export default function VendorOverview() {
  const { data: session } = useSession();
  const { data, loading, error, reload } = useApi("/api/stats/vendor");
  const user = session?.user;
  const s = data?.stats;
  const busy = loading && !s;

  const header = (
    <PageHeader
      title={`Welcome back${user ? `, ${user.name.split(" ")[0]}` : ""}`}
      description={user?.businessName ? `Here is how ${user.businessName} is doing.` : "Here is how your restaurant is doing."}
      action={
        <LinkButton href="/dashboard/vendor/items/new">
          <PlusCircle className="size-4" /> Add menu item
        </LinkButton>
      }
    />
  );

  if (error) {
    return (
      <>
        {header}
        <ErrorState title="Could not load your dashboard" message={error} onRetry={reload} />
      </>
    );
  }

  const premium = s?.plan === "premium";
  const used = s ? s.itemsByStatus.pending + s.itemsByStatus.approved : 0;
  const percent = s ? Math.min(100, Math.round((used / s.freeLimit) * 100)) : 0;

  return (
    <>
      {header}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard label="Total menu items" value={s?.totalItems} Icon={UtensilsCrossed} loading={busy} tone="bg-accent" />
        <StatCard label="Active menu items" value={s?.activeItems} hint="Approved and visible" Icon={CheckCircle2} loading={busy} tone="bg-[#2f6b3f] text-[#fff8e6]" />
        <StatCard label="Pending orders" value={s?.pendingOrders} hint="Waiting for you" Icon={Clock} loading={busy} tone="bg-secondary" />
        <StatCard label="Accepted orders" value={s?.acceptedOrders} Icon={ShoppingBag} loading={busy} tone="bg-primary text-primary-foreground" />
        <StatCard
          label="Current plan"
          value={premium ? "Premium" : "Free"}
          hint={premium ? (s.subscriptionExpiresAt ? `${s.cancelAtPeriodEnd ? "Ends" : "Renews"} ${fmtDate(s.subscriptionExpiresAt)}` : "Unlimited items") : `${used} of ${s?.freeLimit ?? 3} free slots used`}
          Icon={Crown}
          loading={busy}
          tone="bg-secondary"
        />
      </div>

      {!busy && !premium && (
        <section className="mt-6 flex flex-col gap-4 rounded-2xl border-2 border-ink bg-card p-5 shadow-hard-sm sm:flex-row sm:items-center">
          <div className="flex-1">
            <p className="font-bold">
              {used >= s.freeLimit ? "You have used all your free menu slots" : `${s.freeLimit - used} free menu ${s.freeLimit - used === 1 ? "slot" : "slots"} left`}
            </p>
            <div className="mt-3 h-3 overflow-hidden rounded-full border-2 border-ink bg-muted" role="progressbar" aria-valuenow={used} aria-valuemin={0} aria-valuemax={s.freeLimit} aria-label="Free menu slots used">
              <div className="h-full bg-primary transition-all" style={{ width: `${percent}%` }} />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">Pending and approved items use a slot. Premium removes the limit and puts you on the home page.</p>
          </div>
          <LinkButton href="/dashboard/vendor/subscription" variant="secondary">
            Upgrade to Premium
          </LinkButton>
        </section>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <ChartCard title="Orders this week" description="New orders received in the last 7 days." loading={busy}>
            <OrdersBarChart data={s?.ordersLast7Days} />
          </ChartCard>
        </div>
        <div className="xl:col-span-2">
          <ChartCard title="Orders by status" description="All orders you have received." loading={busy}>
            <StatusDonut counts={s?.ordersByStatus} emptyText="No orders yet" />
          </ChartCard>
        </div>
      </div>
    </>
  );
}