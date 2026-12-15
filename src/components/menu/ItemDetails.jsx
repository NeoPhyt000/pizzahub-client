"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, ArrowLeft, MapPin, SearchX, Store } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import LinkButton from "@/components/shared/LinkButton";
import OrderDialog from "@/components/menu/OrderDialog";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { dashboardPath } from "@/lib/roles";
import { formatPrice } from "@/lib/constants";
import { cn } from "@/lib/utils";

const STATUS_NOTE = {
  pending: "This item is waiting for admin approval. Customers cannot see or order it yet.",
  rejected: "This item was rejected by an admin and is hidden from customers.",
  inactive: "This item is switched off and hidden from customers.",
};

function DetailsSkeleton() {
  return (
    <div className="grid gap-10 lg:grid-cols-2" aria-busy="true">
      <div className="space-y-3">
        <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
        <div className="flex gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="size-20 rounded-xl" />
          ))}
        </div>
      </div>
      <div className="space-y-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-8 w-28" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-40 w-full rounded-2xl" />
      </div>
    </div>
  );
}

function Notice({ Icon, title, text, children }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-ink p-10 text-center">
      <Icon className="size-12 text-destructive" />
      <h1 className="section-title !text-3xl">{title}</h1>
      <p className="max-w-md text-sm text-muted-foreground">{text}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">{children}</div>
    </div>
  );
}

export default function ItemDetails({ id }) {
  const { data: session } = useSession();
  const user = session?.user;
  const role = user?.role || "customer";

  const [state, setState] = useState({ status: "loading" });
  const [active, setActive] = useState(0);
  const [orderOpen, setOrderOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    api(`/api/menu/${id}`)
      .then((data) => !cancelled && setState({ status: "ready", item: data.item }))
      .catch((err) => {
        if (cancelled) return;
        setState(err.status === 404 ? { status: "notfound" } : { status: "error", error: err.message });
      });
    return () => {
      cancelled = true;
    };
  }, [id, reloadKey]);

  if (state.status === "loading") return <Shell><DetailsSkeleton /></Shell>;

  if (state.status === "notfound") {
    return (
      <Shell>
        <Notice Icon={SearchX} title="Item not found" text="This item does not exist, or it is no longer available. The link may be wrong or the restaurant may have removed it.">
          <LinkButton href="/menu">Back to the menu</LinkButton>
        </Notice>
      </Shell>
    );
  }

  if (state.status === "error") {
    return (
      <Shell>
        <Notice Icon={AlertTriangle} title="Could not load this item" text={state.error}>
          <Button
            onClick={() => {
              setState({ status: "loading" });
              setReloadKey((k) => k + 1);
            }}
          >
            Try again</Button>
          <LinkButton href="/menu" variant="outline">
            Back to the menu
          </LinkButton>
        </Notice>
      </Shell>
    );
  }

  const item = state.item;
  const isOwner = !!user && user.id === item.vendorId;
  const vendorName = item.vendor?.businessName || item.vendor?.name || "Local restaurant";

  return (
    <Shell>
      <div className="grid gap-10 lg:grid-cols-2">
        {/* gallery */}
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border-2 border-ink bg-muted shadow-hard">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.images?.[active]} alt={`${item.itemName}, photo ${active + 1}`} className="size-full object-cover" />
            {item.vendor?.isPremium && <span className="sticker absolute left-4 top-4">Premium</span>}
          </div>
          {item.images?.length > 1 && (
            <div className="mt-4 flex flex-wrap gap-3">
              {item.images.map((src, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Show photo ${i + 1}`}
                  aria-current={i === active}
                  className={cn("size-20 overflow-hidden rounded-xl border-2 transition-all", i === active ? "border-ink shadow-hard-sm" : "border-border opacity-70 hover:opacity-100")}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* details */}
        <div>
          <Badge variant="secondary">{item.category}</Badge>
          <h1 className="section-title mt-3">{item.itemName}</h1>

          <p className="mt-4 inline-block rounded-full border-2 border-ink bg-secondary px-4 py-1 text-2xl font-extrabold text-secondary-foreground">
            {formatPrice(item.price)}
          </p>

          <p className="mt-5 flex items-center gap-2 text-muted-foreground">
            <MapPin className="size-4 shrink-0" /> {item.location}
          </p>

          <p className="mt-5 max-w-prose leading-relaxed">{item.description}</p>

          <div className="mt-6 flex items-center gap-3 rounded-2xl border-2 border-ink bg-card p-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent">
              <Store className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Sold by</p>
              <p className="truncate font-bold">{vendorName}</p>
              {item.vendor?.businessName && item.vendor?.name && <p className="truncate text-xs text-muted-foreground">{item.vendor.name}</p>}
            </div>
            {item.vendor?.isPremium && <span className="sticker ml-auto">Premium</span>}
          </div>

          {/* order area */}
          <div className="ticket mt-6 p-5">
            <p className="text-sm font-bold">ORDER THIS ITEM</p>
            <div className="perforation my-3" />

            {item.canOrder ? (
              <>
                <p className="mb-4 font-sans text-sm text-muted-foreground">Choose a delivery date and address. You can cancel while the order is pending.</p>
                <Button size="lg" className="w-full" onClick={() => setOrderOpen(true)}>
                  Order now
                </Button>
              </>
            ) : item.status !== "approved" ? (
              <p className="font-sans text-sm">{STATUS_NOTE[item.status] || "This item cannot be ordered."}</p>
            ) : isOwner ? (
              <div className="space-y-3 font-sans text-sm">
                <p>This is your own item, so you cannot order it.</p>
                <LinkButton href={dashboardPath(role)} variant="outline">
                  Go to dashboard
                </LinkButton>
              </div>
            ) : (
              <p className="font-sans text-sm">{role === "admin" ? "Admins cannot place orders." : "Vendor accounts cannot place orders."} Sign in with a customer account to order.</p>
            )}
          </div>
        </div>
      </div>

      {item.canOrder && <OrderDialog item={item} open={orderOpen} onOpenChange={setOrderOpen} />}
    </Shell>
  );
}

function Shell({ children }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <LinkButton href="/menu" variant="ghost" size="sm" className="mb-6 -ml-2">
        <ArrowLeft className="size-4" /> Back to menu
      </LinkButton>
      {children}
    </div>
  );
}