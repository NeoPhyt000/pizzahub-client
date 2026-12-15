"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Eye, EyeOff, Loader2, Trash2, UtensilsCrossed, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ErrorState from "@/components/shared/ErrorState";
import LinkButton from "@/components/shared/LinkButton";
import StatusBadge from "@/components/shared/StatusBadge";
import { EmptyState, FilterTabs, ListSkeleton, Pager, SearchBox } from "@/components/dashboard/ListTools";
import PageHeader from "@/components/dashboard/PageHeader";
import { api } from "@/lib/api";
import { CATEGORIES, formatPrice } from "@/lib/constants";
import { fmtDate } from "@/lib/format";
import { useApi } from "@/lib/useApi";
import { cn } from "@/lib/utils";

const TABS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "inactive", label: "Inactive" },
];

export default function ManageMenu() {
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const { data, loading, error, reload } = useApi("/api/admin/menu", { query: { status, category, q, page, limit: 8 } });
  const items = data?.items ?? [];

  // Every filter change starts again from page 1
  const filter = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  // Runs a request, then refreshes. Steps back a page when the last row of a page disappears.
  async function run(item, path, options, leavesList) {
    setBusyId(item.id);
    try {
      const res = await api(path, options);
      toast.success(res.message);
      setDeleting(null);
      if (leavesList && items.length === 1 && page > 1) setPage((p) => p - 1);
      else reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  const changeStatus = (item, next) => run(item, `/api/admin/menu/${item.id}/status`, { method: "PATCH", body: { status: next } }, !!status);
  const removeItem = () => run(deleting, `/api/admin/menu/${deleting.id}`, { method: "DELETE" }, true);

  return (
    <>
      <PageHeader title="Manage menu items" description="Review new items. Only approved items show on the public menu." />

      <div className="mb-6 space-y-4">
        <FilterTabs tabs={TABS} value={status} onChange={filter(setStatus)} label="Filter by status" />
        <div className="flex flex-col gap-3 sm:flex-row">
          <SearchBox placeholder="Search item, vendor or area" onSearch={filter(setQ)} />
          <Select value={category || "all"} onValueChange={(v) => filter(setCategory)(v === "all" ? "" : v)}>
            <SelectTrigger className="w-full sm:w-64" aria-label="Filter by category">
              <SelectValue>{category || "All categories"}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {CATEGORIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {error ? (
        <ErrorState title="Could not load menu items" message={error} onRetry={reload} />
      ) : loading && !data ? (
        <ListSkeleton />
      ) : items.length === 0 ? (
        <EmptyState Icon={UtensilsCrossed} title="No items match" text="Try another status, category or search." />
      ) : (
        <div className={cn("space-y-4 transition-opacity", loading && "opacity-60")}>
          {items.map((item) => {
            const busy = busyId === item.id;
            return (
              <article key={item.id} className="flex flex-col gap-4 rounded-2xl border-2 border-ink bg-card p-4 shadow-hard-sm sm:flex-row">
                <div className="size-24 shrink-0 overflow-hidden rounded-xl border-2 border-ink bg-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.images?.[0]} alt={item.itemName} className="size-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg">{item.itemName}</h2>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.category} &middot; {item.location} &middot; <span className="font-bold text-foreground">{formatPrice(item.price)}</span>
                  </p>
                  <p className="mt-1 text-sm">
                    <b>{item.vendor?.businessName || item.vendor?.name || "Unknown vendor"}</b>
                    <span className="text-muted-foreground"> &middot; submitted {fmtDate(item.createdAt)}</span>
                  </p>
                  <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{item.description}</p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.status !== "approved" && (
                      <Button size="sm" disabled={busy} onClick={() => changeStatus(item, "approved")}>
                        {busy ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} Approve
                      </Button>
                    )}
                    {item.status !== "rejected" && (
                      <Button variant="outline" size="sm" disabled={busy} onClick={() => changeStatus(item, "rejected")}>
                        <X className="size-4" /> Reject
                      </Button>
                    )}
                    {item.status === "approved" && (
                      <Button variant="outline" size="sm" disabled={busy} onClick={() => changeStatus(item, "inactive")}>
                        <EyeOff className="size-4" /> Set inactive
                      </Button>
                    )}
                    <LinkButton href={`/menu/${item.id}`} variant="outline" size="sm">
                      <Eye className="size-4" /> View
                    </LinkButton>
                    <Button variant="outline" size="sm" className="text-destructive" disabled={busy} onClick={() => setDeleting(item)}>
                      <Trash2 className="size-4" /> Delete
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
          <Pager page={page} totalPages={data.totalPages} onChange={setPage} />
        </div>
      )}

      <Dialog open={!!deleting} onOpenChange={(open) => !open && !busyId && setDeleting(null)}>
        <DialogContent className="border-2 border-ink">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Delete this item?</DialogTitle>
            <DialogDescription>&ldquo;{deleting?.itemName}&rdquo; will be removed for good. To only hide it, reject it instead.</DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setDeleting(null)} disabled={!!busyId}>
              Keep it
            </Button>
            <Button onClick={removeItem} disabled={!!busyId}>
              {busyId && <Loader2 className="size-4 animate-spin" />} Delete item
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
