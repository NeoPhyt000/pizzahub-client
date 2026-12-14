"use client";

import { SearchX } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import LinkButton from "@/components/shared/LinkButton";
import ErrorState from "@/components/shared/ErrorState";
import PageHeader from "@/components/dashboard/PageHeader";
import MenuItemForm from "@/components/vendor/MenuItemForm";
import { useApi } from "@/lib/useApi";
import { useSession } from "@/lib/auth-client";

export default function EditItemView({ id }) {
  const { data: session } = useSession();
  const { data, loading, error, reload } = useApi(`/api/menu/${id}`);
  const item = data?.item;

  if (loading && !data) {
    return (
      <>
        <PageHeader title="Edit menu item" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </>
    );
  }

  if (error) {
    return (
      <>
        <PageHeader title="Edit menu item" />
        <ErrorState title="Could not load this item" message={error} onRetry={reload} />
      </>
    );
  }

  
  if (!item || !session?.user || item.vendorId !== session.user.id) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-ink p-10 text-center">
        <SearchX className="size-12 text-destructive" />
        <h1 className="section-title !text-3xl">Item not found</h1>
        <p className="max-w-md text-sm text-muted-foreground">This item does not exist or it does not belong to your restaurant.</p>
        <LinkButton href="/dashboard/vendor/items">Back to my items</LinkButton>
      </div>
    );
  }

  return (
    <>
      <PageHeader title={`Edit ${item.itemName}`} description="Change anything you like, then save." />
      <MenuItemForm item={item} />
    </>
  );
}