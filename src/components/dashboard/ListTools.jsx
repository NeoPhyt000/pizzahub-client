"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// Small pieces shared by the dashboard lists: filter tabs, search, pager, empty and loading states

export function FilterTabs({ tabs, value, onChange, label }) {
  return (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label={label}>
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          onClick={() => onChange(tab.value)}
          className={cn(
            "rounded-full border-2 px-4 py-1.5 text-sm font-semibold transition-colors",
            value === tab.value ? "border-ink bg-accent shadow-hard-sm" : "border-border hover:border-ink"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

// Calls onSearch 400ms after typing stops
export function SearchBox({ onSearch, placeholder }) {
  const [text, setText] = useState("");
  const first = useRef(true);
  const callback = useRef(onSearch);

  useEffect(() => {
    callback.current = onSearch;
  }, [onSearch]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const timer = setTimeout(() => callback.current(text.trim()), 400);
    return () => clearTimeout(timer);
  }, [text]);

  return (
    <div className="relative w-full lg:max-w-xs">
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="pl-9" />
    </div>
  );
}

export function Pager({ page, totalPages, onChange }) {
  if (!(totalPages > 1)) return null;
  return (
    <nav className="mt-6 flex items-center justify-center gap-4" aria-label="Pagination">
      <Button variant="outline" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        <ChevronLeft className="size-4" /> Previous
      </Button>
      <span className="text-sm font-semibold">
        Page {page} of {totalPages}
      </span>
      <Button variant="outline" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        Next <ChevronRight className="size-4" />
      </Button>
    </nav>
  );
}

export function EmptyState({ Icon, title, text, children }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-ink p-10 text-center">
      <Icon className="size-10 text-primary" />
      <p className="font-bold">{title}</p>
      {text && <p className="max-w-md text-sm text-muted-foreground">{text}</p>}
      {children}
    </div>
  );
}

export function ListSkeleton({ rows = 4 }) {
  return (
    <div className="space-y-4" aria-busy="true">
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-24 w-full rounded-2xl" />
      ))}
    </div>
  );
}
