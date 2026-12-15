"use client";

import { CheckCircle2, Clock, ShoppingBag, XCircle } from "lucide-react";
import ErrorState from "@/components/shared/ErrorState";
import LinkButton from "@/components/shared/LinkButton";
import PageHeader from "@/components/dashboard/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import { ChartCard, OrdersBarChart, StatusDonut } from "@/components/dashboard/charts";
import { useSession } from "@/lib/auth-client";
import { useApi } from "@/lib/useApi";

export default function CustomerOverview() {
  const { data: session } = useSession();
  const { data, loading, error, reload } = useApi("/api/stats/customer");
  const user = session?.user;
  const s = data?.stats;
  const busy = loading && !s;

  return (
    <>
      <PageHeader
        title={`Hello${user ? `, ${user.name.split(" ")[0]}` : ""}`}
        description="Your pizza orders at a glance."
        action={<LinkButton href="/menu">Browse the menu</LinkButton>}
      />

      {error ? (
        <ErrorState title="Could not load your dashboard" message={error} onRetry={reload} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Total orders" value={s?.totalOrders} Icon={ShoppingBag} loading={busy} tone="bg-accent" />
            <StatCard label="Pending orders" value={s?.pending} hint="Waiting for the restaurant" Icon={Clock} loading={busy} tone="bg-secondary text-secondary-foreground" />
            <StatCard label="Accepted orders" value={s?.accepted} Icon={CheckCircle2} loading={busy} tone="bg-[#2f6b3f] text-[#fff8e6]" />
            <StatCard label="Rejected orders" value={s?.rejected} Icon={XCircle} loading={busy} tone="bg-primary text-primary-foreground" />
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-5">
            <div className="xl:col-span-3">
              <ChartCard title="Orders this week" description="Orders you placed in the last 7 days." loading={busy}>
                <OrdersBarChart data={s?.ordersLast7Days} />
              </ChartCard>
            </div>
            <div className="xl:col-span-2">
              <ChartCard title="Orders by status" description="All orders you have placed." loading={busy}>
                <StatusDonut counts={s?.ordersByStatus} emptyText="No orders yet" />
              </ChartCard>
            </div>
          </div>
        </>
      )}
    </>
  );
}
