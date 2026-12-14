"use client";

import { Crown } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import LinkButton from "@/components/shared/LinkButton";
import PageHeader from "@/components/dashboard/PageHeader";
import MenuItemForm from "@/components/vendor/MenuItemForm";
import { useApi } from "@/lib/useApi";

export default function NewItemView() {
  const { data, loading } = useApi("/api/stats/vendor");
  const s = data?.stats;

  
  const used = s ? s.itemsByStatus.pending + s.itemsByStatus.approved : 0;
  const atLimit = !!s && s.plan === "free" && used >= s.freeLimit;

  return (
    <>
      <PageHeader title="Add menu item" description="Fill in the details and add photos. An admin reviews every new item." />

      {loading && !s ? (
        <Skeleton className="h-96 w-full rounded-2xl" />
      ) : (
        <>
          {atLimit && (
            <div className="mb-6 flex flex-col gap-4 rounded-2xl border-2 border-ink bg-secondary p-5 text-secondary-foreground shadow-hard-sm sm:flex-row sm:items-center">
              <Crown className="size-8 shrink-0" />
              <div className="flex-1">
                <p className="font-bold">You have used all {s.freeLimit} free menu slots</p>
                <p className="text-sm">Upgrade to Premium to publish unlimited items, or hide an existing item to free up a slot.</p>
              </div>
              <LinkButton href="/dashboard/vendor/subscription">Upgrade to Premium</LinkButton>
            </div>
          )}
          <MenuItemForm atLimit={atLimit} />
        </>
      )}
    </>
  );
}