import { PizzaSlice } from "@/components/shared/icons";
import { cn } from "@/lib/utils";

export default function PageLoader({ label = "Loading...", className }) {
  return (
    <div role="status" aria-live="polite" className={cn("flex min-h-[60vh] flex-col items-center justify-center gap-4", className)}>
      <PizzaSlice className="size-14 animate-spin [animation-duration:1.6s]" />
      <p className="text-sm font-semibold text-muted-foreground">{label}</p>
    </div>
  );
}