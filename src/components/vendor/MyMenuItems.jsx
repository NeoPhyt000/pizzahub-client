"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Eye, EyeOff, Loader2, Pencil, PlusCircle, Search, Trash2, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import LinkButton from "@/components/shared/LinkButton";
import ErrorState from "@/components/shared/ErrorState";
import StatusBadge from "@/components/shared/StatusBadge";
import PageHeader from "@/components/dashboard/PageHeader";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/constants";
import { useApi } from "@/lib/useApi";
import { cn } from "@/lib/utils";

const TABS = [
  { value: "", label: "All" },
  { value: "approved", label: "Approved" },
  { value: "pending", label: "Pending" },
  { value: "rejected", label: "Rejected" },
  { value: "inactive", label: "Hidden" },
];
const PAGE_SIZE = 8;

function RowSkeleton() {
  return (
    <div className="flex gap-4 rounded-2xl border-2 border-border bg-card p-4">
      <Skeleton className="size-24 shrink-0 rounded-xl" />
      <div className="flex-1 space-y-3">
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-9 w-2/3" />
      </div>
    </div>
  );
}

export default function MyMenuItems() {
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState(null);
  const [confirmItem, setConfirmItem] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, loading, error, reload } = useApi("/api/menu/vendor/mine", { query: { status, q, page, limit: PAGE_SIZE } });
  const items = data?.items ?? [];

  async function toggleAvailability(item) {
    setBusyId(item.id);
    try {
      const res = await api(`/api/menu/${item.id}/availability`, { method: "PATCH", body: { available: item.status === "inactive" } });
      toast.success(res.message);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    const item = confirmItem;
    setBusyId(item.id);
    try {
      const res = await api(`/api/menu/${item.id}`, { method: "DELETE" });
      toast.success(res.message);
      setConfirmItem(null);
      if (items.length === 1 && page > 1) setPage((p) => p - 1);
      else reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <PageHeader
        title="My menu items"
        description="Everything you have submitted, with its approval status."
        action={
          <LinkButton href="/dashboard/vendor/items/new">
            <PlusCircle className="size-4" /> Add menu item
          </LinkButton>
        }
      />

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by status">
          {TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={status === tab.value}
              onClick={() => {
                setStatus(tab.value);
                setPage(1);
              }}
              className={cn(
                "rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition-colors",
                status === tab.value ? "border-ink bg-accent shadow-hard-sm" : "border-border hover:border-ink"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search your items" className="pl-9" aria-label="Search your items" />
        </div>
      </div>

      {error ? (
        <ErrorState title="Could not load your menu items" message={error} onRetry={reload} />
      ) : loading && !data ? (
        <div className="space-y-4" aria-busy="true">
          {Array.from({ length: 4 }).map((_, i) => (
            <RowSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-ink p-10 text-center">
          <UtensilsCrossed className="size-10 text-primary" />
          <p className="font-bold">{status || q ? "No items match this filter" : "You have no menu items yet"}</p>
          <p className="max-w-md text-sm text-muted-foreground">
            {status || q ? "Try another status or clear the search." : "Add your first pizza. It goes live after an admin approves it."}
          </p>
          {!status && !q && <LinkButton href="/dashboard/vendor/items/new">Add your first item</LinkButton>}
        </div>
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
                    <h2 className="truncate text-lg">{item.itemName}</h2>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {item.category} &middot; {item.location} &middot; <span className="font-bold text-foreground">{formatPrice(item.price)}</span>
                  </p>
                  {item.status === "rejected" && <p className="mt-2 text-sm text-destructive">Rejected by an admin and hidden from customers. Edit and save to resubmit.</p>}
                  {item.status === "pending" && <p className="mt-2 text-sm text-muted-foreground">Waiting for admin approval.</p>}
                  {item.deactivatedByPlan && <p className="mt-2 text-sm text-muted-foreground">Hidden because your Premium plan ended. Upgrade to show it again.</p>}

                  <div className="mt-3 flex flex-wrap gap-2">
                    <LinkButton href={`/menu/${item.id}`} variant="outline" size="sm">
                      <Eye className="size-4" /> View
                    </LinkButton>
                    <LinkButton href={`/dashboard/vendor/items/${item.id}/edit`} variant="outline" size="sm">
                      <Pencil className="size-4" /> Edit
                    </LinkButton>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busy || item.status === "rejected"}
                      onClick={() => toggleAvailability(item)}
                      title={item.status === "rejected" ? "Edit and resubmit a rejected item first" : undefined}
                    >
                      {busy ? <Loader2 className="size-4 animate-spin" /> : item.status === "inactive" ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                      {item.status === "inactive" ? "Make available" : "Hide"}
                    </Button>
                    <Button variant="outline" size="sm" disabled={busy} onClick={() => setConfirmItem(item)} className="text-destructive">
                      <Trash2 className="size-4" /> Delete
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}

          {data.totalPages > 1 && (
            <nav className="flex items-center justify-center gap-4 pt-4" aria-label="Pagination">
              <Button variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                <ChevronLeft className="size-4" /> Previous
              </Button>
              <span className="text-sm font-semibold">
                Page {page} of {data.totalPages}
              </span>
              <Button variant="outline" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)}>
                Next <ChevronRight className="size-4" />
              </Button>
            </nav>
          )}
        </div>
      )}

      <Dialog open={!!confirmItem} onOpenChange={(open) => !open && busyId === null && setConfirmItem(null)}>
        <DialogContent className="border-2 border-ink">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Delete this item?</DialogTitle>
            <DialogDescription>
              &ldquo;{confirmItem?.itemName}&rdquo; will be removed for good. Orders already placed for it keep their details.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setConfirmItem(null)} disabled={busyId !== null}>
              Keep it
            </Button>
            <Button onClick={confirmDelete} disabled={busyId !== null}>
              {busyId !== null && <Loader2 className="size-4 animate-spin" />}
              Delete item
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}