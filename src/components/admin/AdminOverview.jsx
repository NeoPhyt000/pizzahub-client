"use client";

import { Clock, CreditCard, Store, User, Users, UtensilsCrossed } from "lucide-react";
import ErrorState from "@/components/shared/ErrorState";
import LinkButton from "@/components/shared/LinkButton";
import PageHeader from "@/components/dashboard/PageHeader";
import StatCard from "@/components/dashboard/StatCard";
import { ChartCard, RevenueBarChart, StatusDonut } from "@/components/dashboard/charts";
import { formatPrice } from "@/lib/constants";
import { useApi } from "@/lib/useApi";

export default function AdminOverview() {
  const { data, loading, error, reload } = useApi("/api/stats/admin");
  const s = data?.stats;
  const busy = loading && !s;

  return (
    <>
      <PageHeader
        title="Admin overview"
        description="The whole platform in numbers."
        action={<LinkButton href="/dashboard/admin/menu">Review menu items</LinkButton>}
      />

      {error ? (
        <ErrorState title="Could not load the overview" message={error} onRetry={reload} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard label="Registered users" value={s?.totalUsers} Icon={Users} loading={busy} tone="bg-accent" />
            <StatCard label="Vendors" value={s?.totalVendors} Icon={Store} loading={busy} tone="bg-secondary text-secondary-foreground" />
            <StatCard label="Customers" value={s?.totalCustomers} Icon={User} loading={busy} tone="bg-[#2f6b3f] text-[#fff8e6]" />
            <StatCard label="Menu items" value={s?.totalMenuItems} Icon={UtensilsCrossed} loading={busy} tone="bg-accent" />
            <StatCard label="Pending menu items" value={s?.pendingMenuItems} hint="Waiting for your review" Icon={Clock} loading={busy} tone="bg-secondary text-secondary-foreground" />
            <StatCard
              label="Transactions"
              value={s?.totalTransactions}
              hint={s ? `${formatPrice(s.totalRevenue)} received` : undefined}
              Icon={CreditCard}
              loading={busy}
              tone="bg-primary text-primary-foreground"
            />
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-5">
            <div className="xl:col-span-3">
              <ChartCard title="Premium revenue" description="Paid subscriptions by month, last 6 months." loading={busy}>
                <RevenueBarChart data={s?.revenueByMonth} />
              </ChartCard>
            </div>
            <div className="xl:col-span-2">
              <ChartCard title="Menu items by status" description="Everything vendors have submitted." loading={busy}>
                <StatusDonut counts={s?.itemsByStatus} emptyText="No menu items yet" />
              </ChartCard>
            </div>
          </div>
        </>
      )}
    </>
  );
}
