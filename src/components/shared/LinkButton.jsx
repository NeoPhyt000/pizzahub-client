import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";


export default function LinkButton({ href, variant, size, className, children, ...props }) {
  return (
    <Link href={href} data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...props}>
      {children}
    </Link>
  );
}