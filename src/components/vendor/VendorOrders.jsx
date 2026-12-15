"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, ChevronLeft, ChevronRight, ClipboardList, Loader2, MapPin, MessageSquare, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import ErrorState from "@/components/shared/ErrorState";
import StatusBadge from "@/components/shared/StatusBadge";
import PageHeader from "@/components/dashboard/PageHeader";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/constants";
import { fmtDate, fmtDateTime, shortId } from "@/lib/format";
import { useApi } from "@/lib/useApi";
import { cn } from "@/lib/utils";

const TABS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];
const PAGE_SIZE = 6;

const initials = (name = "") => name.split(" ").filter(Boolean).slice(0, 2).map((n) => n[0].toUpperCase()).join("") || "C";

function OrderSkeleton() {
  return (
    <div className="rounded-lg border-2 border-border bg-card p-5">
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="my-4 h-px w-full" />
      <div className="grid gap-4 md:grid-cols-3">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    </div>
  );
}

export default function VendorOrders() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState(null); 
  const [rejecting, setRejecting] = useState(null);

  const { data, loading, error, reload } = useApi("/api/orders/vendor", { query: { status, page, limit: PAGE_SIZE } });
  const orders = data?.items ?? [];

  async function decide(order, decision) {
    setBusy({ id: order.id, action: decision });
    try {
      const res = await api(`/api/orders/${order.id}/status`, { method: "PATCH", body: { status: decision } });
      toast.success(res.message);
      setRejecting(null);
    } catch (err) {
      toast.error(err.message); 
    } finally {
      setBusy(null);
      reload();
    }
  }

  return (
    <>
      <PageHeader title="Customer orders" description="Accept or reject new orders. Each pending order can be decided once." />

      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter by status">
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

      {error ? (
        <ErrorState title="Could not load your orders" message={error} onRetry={reload} />
      ) : loading && !data ? (
        <div className="space-y-5" aria-busy="true">
          {Array.from({ length: 3 }).map((_, i) => (
            <OrderSkeleton key={i} />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-ink p-10 text-center">
          <ClipboardList className="size-10 text-primary" />
          <p className="font-bold">{status ? `No ${status} orders` : "No orders yet"}</p>
          <p className="max-w-md text-sm text-muted-foreground">
            {status ? "Try another tab." : "When a customer orders one of your items it shows up here."}
          </p>
        </div>
      ) : (
        <div className={cn("space-y-5 transition-opacity", loading && "opacity-60")}>
          {orders.map((order) => {
            const working = busy?.id === order.id;
            return (
              <article key={order.id} className="ticket overflow-hidden">
                <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                  <p className="text-sm font-bold">ORDER #{shortId(order.id)}</p>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground">Placed {fmtDateTime(order.createdAt)}</span>
                    <StatusBadge status={order.status} />
                  </div>
                </header>
                <div className="perforation" />

                <div className="grid gap-5 p-5 md:grid-cols-3">
                
                  <div className="flex gap-3">
                    <div className="size-16 shrink-0 overflow-hidden rounded-lg border-2 border-ink bg-muted">
                      {order.item?.images?.[0] && (
                        
                        <img src={order.item.images[0]} alt={order.itemName} className="size-full object-cover" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">Item</p>
                      <p className="truncate font-bold">{order.itemName || order.item?.itemName}</p>
                      <p className="text-sm">{formatPrice(order.price ?? order.item?.price)}</p>
                    </div>
                  </div>

                 
                  <div className="flex gap-3">
                    <Avatar className="size-12 border-2 border-ink">
                      <AvatarImage src={order.customer?.image || undefined} alt={order.customer?.name} />
                      <AvatarFallback className="bg-secondary font-bold text-secondary-foreground">{initials(order.customer?.name)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">Customer</p>
                      <p className="truncate font-bold">{order.customer?.name || "Customer"}</p>
                      <p className="truncate text-sm">{order.customer?.email}</p>
                    </div>
                  </div>

                  
                  <div className="min-w-0 text-sm">
                    <p className="text-xs text-muted-foreground">Deliver on</p>
                    <p className="font-bold">{fmtDate(order.deliveryDate)}</p>
                    <p className="mt-2 flex items-start gap-1.5">
                      <MapPin className="mt-0.5 size-4 shrink-0" />
                      <span className="break-words">{order.deliveryAddress}</span>
                    </p>
                  </div>
                </div>

                {order.message && (
                  <div className="mx-5 mb-5 flex items-start gap-2 rounded-lg border-2 border-dashed border-ink bg-background p-3 text-sm">
                    <MessageSquare className="mt-0.5 size-4 shrink-0" />
                    <p className="break-words">{order.message}</p>
                  </div>
                )}

                {order.status === "pending" && (
                  <>
                    <div className="perforation" />
                    <div className="flex flex-wrap justify-end gap-3 p-4">
                      <Button variant="outline" disabled={working} onClick={() => setRejecting(order)}>
                        <X className="size-4" /> Reject
                      </Button>
                      <Button disabled={working} onClick={() => decide(order, "accepted")}>
                        {working && busy.action === "accepted" ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}
                        Accept order
                      </Button>
                    </div>
                  </>
                )}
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

      <Dialog open={!!rejecting} onOpenChange={(open) => !open && !busy && setRejecting(null)}>
        <DialogContent className="border-2 border-ink">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Reject this order?</DialogTitle>
            <DialogDescription>
              {rejecting?.customer?.name || "The customer"} will see it as rejected. You cannot change the decision afterwards.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setRejecting(null)} disabled={!!busy}>
              Go back
            </Button>
            <Button onClick={() => decide(rejecting, "rejected")} disabled={!!busy}>
              {busy && <Loader2 className="size-4 animate-spin" />}
              Reject order
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}