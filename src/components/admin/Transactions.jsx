"use client";

import { useState } from "react";
import { CreditCard } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import ErrorState from "@/components/shared/ErrorState";
import StatusBadge from "@/components/shared/StatusBadge";
import { EmptyState, FilterTabs, ListSkeleton, Pager, SearchBox } from "@/components/dashboard/ListTools";
import PageHeader from "@/components/dashboard/PageHeader";
import { formatPrice } from "@/lib/constants";
import { fmtDateTime } from "@/lib/format";
import { useApi } from "@/lib/useApi";
import { cn } from "@/lib/utils";

const TABS = [
  { value: "", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
];

export default function Transactions() {
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useApi("/api/admin/transactions", { query: { status, q, page, limit: 10 } });
  const rows = data?.items ?? [];
  const filtered = !!(status || q);

  // Every filter change starts again from page 1
  const filter = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  return (
    <>
      <PageHeader title="Transactions" description="Premium payments confirmed by Stripe. These records are read only." />

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs tabs={TABS} value={status} onChange={filter(setStatus)} label="Filter by payment status" />
        <SearchBox placeholder="Search by vendor" onSearch={filter(setQ)} />
      </div>

      {error ? (
        <ErrorState title="Could not load transactions" message={error} onRetry={reload} />
      ) : loading && !data ? (
        <ListSkeleton />
      ) : rows.length === 0 ? (
        <EmptyState
          Icon={CreditCard}
          title={filtered ? "No transactions match" : "No transactions yet"}
          text={filtered ? "Try another filter or search." : "Payments appear here when a vendor upgrades to Premium."}
        />
      ) : (
        <div className={cn("transition-opacity", loading && "opacity-60")}>
          <div className="overflow-hidden rounded-2xl border-2 border-ink bg-card shadow-hard-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="px-4">Vendor</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="px-4">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="px-4 py-3">
                      <p className="font-bold">{t.vendor?.businessName || t.vendor?.name || "Deleted vendor"}</p>
                      <p className="text-xs text-muted-foreground">{t.vendor?.email}</p>
                    </TableCell>
                    <TableCell className="capitalize">{t.plan}</TableCell>
                    <TableCell className="font-bold">
                      {formatPrice(t.amount)} <span className="text-xs font-normal uppercase text-muted-foreground">{t.currency}</span>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={t.status} />
                    </TableCell>
                    <TableCell className="px-4">{fmtDateTime(t.createdAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <Pager page={page} totalPages={data.totalPages} onChange={setPage} />
        </div>
      )}
    </>
  );
}
