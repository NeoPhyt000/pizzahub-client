"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, Pizza } from "lucide-react";
import { Button } from "@/components/ui/button";
import LinkButton from "@/components/shared/LinkButton";
import SectionHeader from "@/components/shared/SectionHeader";
import MenuCard, { MenuCardSkeleton } from "@/components/menu/MenuCard";
import { api } from "@/lib/api";

export default function FeaturedItems() {
  const [state, setState] = useState({ status: "loading", items: [], error: "" });

  const fetchItems = useCallback(
    () =>
      api("/api/menu/featured", { auth: false, query: { limit: 6 } })
        .then((data) => setState({ status: "ready", items: data.items, error: "" }))
        .catch((err) => setState({ status: "error", items: [], error: err.message })),
    []
  );

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  function retry() {
    setState({ status: "loading", items: [], error: "" });
    fetchItems();
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <SectionHeader
        title="Featured on the menu"
        description="Fresh picks from approved restaurants. Premium shops show up first."
        action={
          <LinkButton href="/menu" variant="outline">
            See full menu
          </LinkButton>
        }
      />

      {state.status === "loading" && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <MenuCardSkeleton key={i} />
          ))}
        </div>
      )}

      {state.status === "error" && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-ink p-10 text-center">
          <AlertTriangle className="size-10 text-destructive" />
          <p className="font-bold">We could not load the menu</p>
          <p className="max-w-md text-sm text-muted-foreground">{state.error}</p>
          <Button onClick={retry}>Try again</Button>
        </div>
      )}

      {state.status === "ready" && state.items.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-ink p-10 text-center">
          <Pizza className="size-10 text-primary" />
          <p className="font-bold">No pizzas on the menu yet</p>
          <p className="max-w-md text-sm text-muted-foreground">Restaurants are adding their menus. Check back soon.</p>
        </div>
      )}

      {state.status === "ready" && state.items.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {state.items.map((item) => (
            <MenuCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </section>
  );
}