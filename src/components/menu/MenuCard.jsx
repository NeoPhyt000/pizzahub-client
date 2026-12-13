import { MapPin, Store } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import LinkButton from "@/components/shared/LinkButton";
import { formatPrice } from "@/lib/constants";

export default function MenuCard({ item }) {
  const vendorName = item.vendor?.businessName || item.vendor?.name || "Local restaurant";

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border-2 border-ink bg-card shadow-hard">
      <div className="relative aspect-[4/3] overflow-hidden border-b-2 border-ink bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.images?.[0]} alt={item.itemName} loading="lazy" className="size-full object-cover" />
        {item.vendor?.isPremium && <span className="sticker absolute left-3 top-3">Premium</span>}
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-1 text-xl">{item.itemName}</h3>
          <span className="shrink-0 rounded-full border-2 border-ink bg-secondary px-2.5 py-0.5 text-sm font-extrabold text-secondary-foreground">
            {formatPrice(item.price)}
          </span>
        </div>

        <Badge variant="secondary" className="w-fit">
          {item.category}
        </Badge>

        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-4 shrink-0" />
          <span className="line-clamp-1">{item.location}</span>
        </p>
        <p className="flex items-center gap-1.5 text-sm">
          <Store className="size-4 shrink-0 text-muted-foreground" />
          <span className="line-clamp-1">{vendorName}</span>
        </p>

        <LinkButton href={`/menu/${item.id}`} className="mt-auto w-full">
          View Details
        </LinkButton>
      </div>
    </article>
  );
}

export function MenuCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border-2 border-border bg-card">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
}