"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import PaymentBox from "@/components/payment/PaymentBox";
import LinkButton from "@/components/shared/LinkButton";
import PageLoader from "@/components/shared/PageLoader";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { formatPrice } from "@/lib/constants";
import { fmtDateTime } from "@/lib/format";

const MAX_TRIES = 15;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * This page only READS the payment status. Premium is switched on by the Stripe webhook on the server,
 * so opening this URL by hand never upgrades anyone.
 */
export default function PaymentSuccess() {
  const sessionId = useSearchParams().get("session_id");
  const { refetch } = useSession();
  const [state, setState] = useState({ status: "checking" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!sessionId) return;
    let stopped = false;

    async function poll() {
      for (let i = 0; i < MAX_TRIES && !stopped; i++) {
        try {
          const data = await api(`/api/payments/session/${encodeURIComponent(sessionId)}`);
          if (stopped) return;
          if (data.status === "paid") {
            setState({ status: "paid", transaction: data.transaction });
            refetch();
            return;
          }
        } catch (err) {
          if (!stopped) setState({ status: "error", error: err.message });
          return;
        }
        await wait(2000);
      }
      if (!stopped) setState({ status: "slow" });
    }

    poll();
    return () => {
      stopped = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId, attempt]);

  function checkAgain() {
    setState({ status: "checking" });
    setAttempt((n) => n + 1);
  }

  if (!sessionId) {
    return (
      <PaymentBox icon={<AlertTriangle className="size-14 text-primary" />} title="No payment to show" text="This page opens after a Stripe payment.">
        <LinkButton href="/dashboard/vendor/subscription">Go to subscription</LinkButton>
      </PaymentBox>
    );
  }

  if (state.status === "checking") return <PageLoader label="Confirming your payment with Stripe..." />;

  if (state.status === "paid") {
    return (
      <PaymentBox
        icon={<CheckCircle2 className="size-14 text-basil dark:text-secondary" />}
        title="You are Premium"
        text="Your payment is confirmed. You can now publish unlimited menu items."
      >
        <div className="ticket mb-2 w-full p-4 text-left text-sm">
          <p className="font-bold">PIZZAHUB PREMIUM</p>
          <div className="perforation my-2" />
          <p>Paid: {formatPrice(state.transaction.amount)}</p>
          <p>Date: {fmtDateTime(state.transaction.createdAt)}</p>
        </div>
        <LinkButton href="/dashboard/vendor/items/new">Add a menu item</LinkButton>
        <LinkButton href="/dashboard/vendor/subscription" variant="outline">
          View subscription
        </LinkButton>
      </PaymentBox>
    );
  }

  const slow = state.status === "slow";
  return (
    <PaymentBox
      icon={slow ? <Clock className="size-14 text-primary" /> : <AlertTriangle className="size-14 text-primary" />}
      title={slow ? "Still confirming" : "Could not check your payment"}
      text={slow ? "Stripe has not confirmed the payment to us yet. Please do not pay again. Check once more in a minute." : state.error}
    >
      <Button onClick={checkAgain}>Check again</Button>
      <LinkButton href="/dashboard/vendor/subscription" variant="outline">
        Go to subscription
      </LinkButton>
    </PaymentBox>
  );
}
