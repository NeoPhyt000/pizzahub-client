import { cn } from "@/lib/utils";


const STYLES = {
  pending: "bg-[#f2a03d] text-[#2a1812]",
  approved: "bg-[#2f6b3f] text-[#fff8e6]",
  accepted: "bg-[#2f6b3f] text-[#fff8e6]",
  paid: "bg-[#2f6b3f] text-[#fff8e6]",
  rejected: "bg-[#d6301f] text-[#fff8e6]",
  failed: "bg-[#d6301f] text-[#fff8e6]",
  cancelled: "bg-[#8a7766] text-[#fff8e6]",
  inactive: "bg-[#8a7766] text-[#fff8e6]",
};

export default function StatusBadge({ status, className }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-bold capitalize",
        STYLES[status] ?? "bg-muted text-foreground",
        className
      )}
    >
      {status}
    </span>
  );
}