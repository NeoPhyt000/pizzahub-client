import Link from "next/link";
import { cn } from "@/lib/utils";
import { PizzaSlice } from "@/components/shared/icons";

// One logo style everywhere (navbar, footer, auth pages)
export default function Logo({ className, onClick }) {
  return (
    <Link href="/" onClick={onClick} aria-label="PizzaHub home" className={cn("inline-flex items-center gap-2", className)}>
      <PizzaSlice className="size-8" />
      <span className="font-display text-2xl leading-none">PizzaHub</span>
    </Link>
  );
}