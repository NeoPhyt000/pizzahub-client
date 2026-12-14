import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function StatCard({ label, value, hint, Icon, tone = "bg-accent text-accent-foreground", loading }) {
  return (
    <div className="flex items-start justify-between gap-3 rounded-2xl border-2 border-ink bg-card p-5 shadow-hard-sm">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-muted-foreground">{label}</p>
        {loading ? (
          <Skeleton className="mt-2 h-9 w-16" />
        ) : (
          <p className="mt-1 truncate font-display text-4xl leading-none">{value}</p>
        )}
        {hint && !loading && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
      </div>
      <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-ink", tone)}>
        <Icon className="size-5" />
      </span>
    </div>
  );
}