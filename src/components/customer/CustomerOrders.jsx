"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ClipboardList, Eye, Loader2, MapPin, MessageSquare, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import ErrorState from "@/components/shared/ErrorState";
import LinkButton from "@/components/shared/LinkButton";
import StatusBadge from "@/components/shared/StatusBadge";
import OrderTimeline from "@/components/customer/OrderTimeline";
import { EmptyState, FilterTabs, ListSkeleton, Pager } from "@/components/dashboard/ListTools";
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

const vendorName = (order) => order.vendor?.businessName || order.vendor?.name || "Restaurant";

export default function CustomerOrders() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const [viewOpen, setViewOpen] = useState(false); // separate, so the content stays while the dialog fades out
  const [cancelling, setCancelling] = useState(null);
  const [busy, setBusy] = useState(false);

  const { data, loading, error, reload } = useApi("/api/orders/mine", { query: { status, page, limit: 6 } });
  const orders = data?.items ?? [];

  function changeStatus(value) {
    setStatus(value);
    setPage(1);
  }

  function openDetails(order) {
    setViewing(order);
    setViewOpen(true);
  }

  async function cancelOrder() {
    setBusy(true);
    try {
      const res = await api(`/api/orders/${cancelling.id}/cancel`, { method: "PATCH" });
      toast.success(res.message);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
      setCancelling(null);
      reload();
    }
  }

  return (
    <>
      <PageHeader
        title="My orders"
        description="Track every order. You can cancel while it is pending."
        action={<LinkButton href="/menu">Order a pizza</LinkButton>}
      />

      <div className="mb-6">
        <FilterTabs tabs={TABS} value={status} onChange={changeStatus} label="Filter by status" />
      </div>

      {error ? (
        <ErrorState title="Could not load your orders" message={error} onRetry={reload} />
      ) : loading && !data ? (
        <ListSkeleton />
      ) : orders.length === 0 ? (
        <EmptyState
          Icon={ClipboardList}
          title={status ? `No ${status} orders` : "No orders yet"}
          text={status ? "Try another tab." : "Find something tasty and your first order will show up here."}
        >
          {!status && <LinkButton href="/menu">Browse the menu</LinkButton>}
        </EmptyState>
      ) : (
        <div className={cn("space-y-5 transition-opacity", loading && "opacity-60")}>
          {orders.map((order) => (
            <article key={order.id} className="ticket overflow-hidden">
              <header className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                <p className="text-sm font-bold">ORDER #{shortId(order.id)}</p>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs text-muted-foreground">Requested {fmtDateTime(order.createdAt)}</span>
                  <StatusBadge status={order.status} />
                </div>
              </header>
              <div className="perforation" />

              <div className="grid gap-5 p-5 md:grid-cols-2">
                <div className="flex min-w-0 gap-3">
                  <div className="size-16 shrink-0 overflow-hidden rounded-lg border-2 border-ink bg-muted">
                    {order.item?.images?.[0] && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={order.item.images[0]} alt={order.itemName} className="size-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-bold">{order.itemName}</p>
                    <p className="truncate text-sm text-muted-foreground">{vendorName(order)}</p>
                    <p className="text-sm">{formatPrice(order.price)}</p>
                  </div>
                </div>
                <div className="min-w-0 text-sm">
                  <p className="text-xs text-muted-foreground">Deliver on</p>
                  <p className="font-bold">{fmtDate(order.deliveryDate)}</p>
                  <p className="mt-2 flex items-start gap-1.5">
                    <MapPin className="mt-0.5 size-4 shrink-0" />
                    <span className="min-w-0 break-words">{order.deliveryAddress}</span>
                  </p>
                </div>
              </div>

              <div className="perforation" />
              <div className="flex flex-wrap justify-end gap-3 p-4">
                <Button variant="outline" onClick={() => openDetails(order)}>
                  <Eye className="size-4" /> Details
                </Button>
                {order.status === "pending" && (
                  <Button variant="outline" className="text-destructive" onClick={() => setCancelling(order)}>
                    <X className="size-4" /> Cancel order
                  </Button>
                )}
              </div>
            </article>
          ))}
          <Pager page={page} totalPages={data.totalPages} onChange={setPage} />
        </div>
      )}

      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto border-2 border-ink sm:max-w-lg">
          {viewing && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-2xl">{viewing.itemName}</DialogTitle>
                <DialogDescription>
                  Order #{shortId(viewing.id)} from {vendorName(viewing)}, {formatPrice(viewing.price)}
                </DialogDescription>
              </DialogHeader>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">Deliver on</dt>
                  <dd className="font-bold">{fmtDate(viewing.deliveryDate)}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Address</dt>
                  <dd className="break-words">{viewing.deliveryAddress}</dd>
                </div>
              </dl>
              {viewing.message && (
                <p className="flex items-start gap-2 rounded-lg border-2 border-dashed border-ink p-3 text-sm">
                  <MessageSquare className="mt-0.5 size-4 shrink-0" />
                  <span className="min-w-0 break-words">{viewing.message}</span>
                </p>
              )}
              <div>
                <h3 className="mb-3 text-lg">Status timeline</h3>
                <OrderTimeline order={viewing} />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!cancelling} onOpenChange={(open) => !open && !busy && setCancelling(null)}>
        <DialogContent className="border-2 border-ink">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">Cancel this order?</DialogTitle>
            <DialogDescription>
              &ldquo;{cancelling?.itemName}&rdquo; for {fmtDate(cancelling?.deliveryDate)} will be cancelled. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setCancelling(null)} disabled={busy}>
              Keep order
            </Button>
            <Button onClick={cancelOrder} disabled={busy}>
              {busy && <Loader2 className="size-4 animate-spin" />}
              Cancel order
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
