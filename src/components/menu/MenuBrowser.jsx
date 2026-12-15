"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { AlertTriangle, ChevronLeft, ChevronRight, Pizza, Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import MenuCard, { MenuCardSkeleton } from "@/components/menu/MenuCard";
import { api } from "@/lib/api";
import { CATEGORIES } from "@/lib/constants";

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "name", label: "Name: A to Z" },
];
const PAGE_SIZE = 12;

export default function MenuBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  
  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const location = params.get("location") ?? "";
  const sort = params.get("sort") ?? "newest";
  const minPrice = params.get("minPrice") ?? "";
  const maxPrice = params.get("maxPrice") ?? "";
  const page = Math.max(Number(params.get("page")) || 1, 1);
  
  const categoryLabel = category || "All categories";
  const locationLabel = location || "All locations";
  const sortLabel = SORTS.find((s) => s.value === sort)?.label ?? "Newest first";

  const setParams = useCallback(
    (patch) => {
      const next = new URLSearchParams(params.toString());
      Object.entries(patch).forEach(([key, value]) => {
        const empty =
          value === undefined || value === null || value === "" || value === "all" ||
          (key === "sort" && value === "newest") || (key === "page" && Number(value) === 1);
        if (empty) next.delete(key);
        else next.set(key, String(value));
      });
      if (!("page" in patch)) next.delete("page"); 
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [params, pathname, router]
  );

  /* ---------- search box (debounced) ---------- */
  const inputRef = useRef(null);
  const latest = useRef({});
  const [search, setSearch] = useState(q);

  useEffect(() => {
    latest.current = { q, setParams };
  }, [q, setParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (search.trim() !== latest.current.q) latest.current.setParams({ q: search.trim() });
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
   
    if (document.activeElement !== inputRef.current) setSearch(q);
  }, [q]);

  /* ---------- price range (applied on blur / Enter) ---------- */
  const [price, setPrice] = useState({ min: minPrice, max: maxPrice });
  const urlPrice = `${minPrice}|${maxPrice}`;
  const [syncedPrice, setSyncedPrice] = useState(urlPrice);
  if (syncedPrice !== urlPrice) {
    // The URL changed (chip removed, back button), so the inputs follow it
    setSyncedPrice(urlPrice);
    setPrice({ min: minPrice, max: maxPrice });
  }

  function commitPrice() {
    if (price.min === minPrice && price.max === maxPrice) return;
    if (price.min !== "" && price.max !== "" && Number(price.min) > Number(price.max)) {
      toast.error("Minimum price cannot be higher than the maximum");
      return;
    }
    setParams({ minPrice: price.min, maxPrice: price.max });
  }
  const priceKeys = (e) => e.key === "Enter" && commitPrice();

  /* ---------- location list ---------- */
  const [locations, setLocations] = useState([]);
  useEffect(() => {
    api("/api/menu/locations", { auth: false })
      .then((data) => setLocations(data.locations))
      .catch(() => {});
  }, []);

  /* ---------- results ---------- */
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = JSON.stringify([q, category, location, sort, minPrice, maxPrice, page, reloadKey]);
  const [result, setResult] = useState({ key: null });

  useEffect(() => {
    let cancelled = false;
    api("/api/menu", {
      auth: false,
      query: { q, category, location, sort, minPrice, maxPrice, page, limit: PAGE_SIZE },
    })
      .then((data) => !cancelled && setResult({ key: requestKey, ok: true, ...data }))
      .catch((err) => !cancelled && setResult({ key: requestKey, ok: false, error: err.message }));
    return () => {
      cancelled = true;
    };
  }, [requestKey]); 

  const loading = result.key !== requestKey;
  const failed = !loading && !result.ok;
  const items = !loading && result.ok ? result.items : [];
  const total = !loading && result.ok ? result.total : 0;
  const totalPages = !loading && result.ok ? result.totalPages : 1;

  /* ---------- active filter chips ---------- */
  const chips = [
    q && { label: `Search: ${q}`, clear: { q: "" } },
    category && { label: category, clear: { category: "" } },
    location && { label: location, clear: { location: "" } },
    (minPrice || maxPrice) && {
      label: `Price: ${minPrice ? `$${minPrice}` : "any"} to ${maxPrice ? `$${maxPrice}` : "any"}`,
      clear: { minPrice: "", maxPrice: "" },
    },
  ].filter(Boolean);

  function clearAll() {
    setSearch("");
    router.replace(pathname, { scroll: false });
  }

  function goToPage(p) {
    setParams({ page: p });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <h1 className="section-title">Browse the menu</h1>
        <p className="mt-2 max-w-xl text-muted-foreground">Search every approved item from local pizza shops. Sign in to see details and order.</p>
      </header>

      {/* filters */}
      <div className="rounded-2xl border-2 border-ink bg-card p-4 shadow-hard sm:p-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="search">Search</Label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="search"
                ref={inputRef}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Pizza, shop or area"
                className="pl-9"
                autoComplete="off"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="category">Category</Label>
            <Select value={category || "all"} onValueChange={(v) => setParams({ category: v })}>
              <SelectTrigger id="category" className="w-full">
                <SelectValue>{categoryLabel}</SelectValue>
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

          <div className="space-y-1.5">
            <Label htmlFor="location">Location</Label>
            <Select value={location || "all"} onValueChange={(v) => setParams({ location: v })}>
              <SelectTrigger id="location" className="w-full">
                <SelectValue>{locationLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All locations</SelectItem>
                {locations.map((l) => (
                  <SelectItem key={l} value={l}>
                    {l}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sort">Sort by</Label>
            <Select value={sort} onValueChange={(v) => setParams({ sort: v })}>
              <SelectTrigger id="sort" className="w-full">
                <SelectValue>{sortLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {SORTS.map((s) => (
                  <SelectItem key={s.value} value={s.value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="minPrice">Price ($)</Label>
            <div className="flex items-center gap-2">
              <Input
                id="minPrice"
                type="number"
                min="0"
                inputMode="decimal"
                placeholder="Min"
                value={price.min}
                onChange={(e) => setPrice((p) => ({ ...p, min: e.target.value }))}
                onBlur={commitPrice}
                onKeyDown={priceKeys}
              />
              <Input
                aria-label="Maximum price"
                type="number"
                min="0"
                inputMode="decimal"
                placeholder="Max"
                value={price.max}
                onChange={(e) => setPrice((p) => ({ ...p, max: e.target.value }))}
                onBlur={commitPrice}
                onKeyDown={priceKeys}
              />
            </div>
          </div>
        </div>

        {chips.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t-2 border-dashed border-ink pt-4">
            {chips.map((chip) => (
              <Badge key={chip.label} variant="secondary" className="gap-1 pr-1">
                {chip.label}
                <button
                  type="button"
                  onClick={() => setParams(chip.clear)}
                  aria-label={`Remove filter ${chip.label}`}
                  className="rounded-full p-0.5 hover:bg-background"
                >
                  <X className="size-3" />
                </button>
              </Badge>
            ))}
            <Button variant="link" size="sm" onClick={clearAll}>
              Clear all
            </Button>
          </div>
        )}
      </div>

      {/* results */}
      <p className="mb-4 mt-8 text-sm font-semibold text-muted-foreground" aria-live="polite">
        {loading ? "Searching..." : failed ? "" : `${total} ${total === 1 ? "item" : "items"} found`}
      </p>

      {loading && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true">
          {Array.from({ length: 8 }).map((_, i) => (
            <MenuCardSkeleton key={i} />
          ))}
        </div>
      )}

      {failed && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-ink p-10 text-center">
          <AlertTriangle className="size-10 text-destructive" />
          <p className="font-bold">We could not load the menu</p>
          <p className="max-w-md text-sm text-muted-foreground">{result.error}</p>
          <Button onClick={() => setReloadKey((k) => k + 1)}>Try again</Button>
        </div>
      )}

      {!loading && !failed && items.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-ink p-10 text-center">
          <Pizza className="size-10 text-primary" />
          <p className="font-bold">{chips.length ? "No pizzas match your filters" : "No pizzas on the menu yet"}</p>
          <p className="max-w-md text-sm text-muted-foreground">
            {chips.length ? "Try a different spelling, another category or a wider price range." : "Restaurants are adding their menus. Check back soon."}
          </p>
          {chips.length > 0 && <Button onClick={clearAll}>Clear filters</Button>}
        </div>
      )}

      {!loading && !failed && items.length > 0 && (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((item) => (
              <MenuCard key={item.id} item={item} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav className="mt-10 flex items-center justify-center gap-4" aria-label="Pagination">
              <Button variant="outline" disabled={page <= 1} onClick={() => goToPage(page - 1)}>
                <ChevronLeft className="size-4" /> Previous
              </Button>
              <span className="text-sm font-semibold">
                Page {page} of {totalPages}
              </span>
              <Button variant="outline" disabled={page >= totalPages} onClick={() => goToPage(page + 1)}>
                Next <ChevronRight className="size-4" />
              </Button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}