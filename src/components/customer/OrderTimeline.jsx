import { Ban, Check, Clock, X } from "lucide-react";
import { fmtDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

const STEP = {
  pending: { label: "Order placed", Icon: Clock, tone: "bg-[#f2a03d] text-[#2a1812]" },
  accepted: { label: "Accepted by the restaurant", Icon: Check, tone: "bg-[#2f6b3f] text-[#fff8e6]" },
  rejected: { label: "Rejected by the restaurant", Icon: X, tone: "bg-[#d6301f] text-[#fff8e6]" },
  cancelled: { label: "Cancelled by you", Icon: Ban, tone: "bg-[#8a7766] text-[#fff8e6]" },
};

export default function OrderTimeline({ order }) {
  const history = order.statusHistory?.length ? order.statusHistory : [{ status: "pending", at: order.createdAt }];
  const waiting = order.status === "pending";

  return (
    <ol>
      {history.map(({ status, at }, i) => {
        const { label, Icon, tone } = STEP[status] ?? STEP.pending;
        const isEnd = i === history.length - 1 && !waiting;
        return (
          <li key={`${status}-${at}`} className="relative flex gap-3 pb-5">
            {!isEnd && <span className="absolute bottom-0 left-[15px] top-8 w-0.5 bg-border" />}
            <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-ink", tone)}>
              <Icon className="size-4" />
            </span>
            <div>
              <p className="text-sm font-bold">{label}</p>
              <p className="text-xs text-muted-foreground">{fmtDateTime(at)}</p>
            </div>
          </li>
        );
      })}
      {waiting && (
        <li className="flex gap-3">
          <span className="size-8 shrink-0 rounded-full border-2 border-dashed border-ink" />
          <p className="pt-1.5 text-sm text-muted-foreground">Waiting for the restaurant to respond</p>
        </li>
      )}
    </ol>
  );
}
