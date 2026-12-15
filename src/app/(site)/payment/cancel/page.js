import { XCircle } from "lucide-react";
import RoleGuard from "@/components/auth/RoleGuard";
import PaymentBox from "@/components/payment/PaymentBox";
import LinkButton from "@/components/shared/LinkButton";

export const metadata = { title: "Payment cancelled — PizzaHub" };

export default function PaymentCancelPage() {
  return (
    <RoleGuard allow={["vendor"]}>
      <PaymentBox
        icon={<XCircle className="size-14 text-primary" />}
        title="Payment cancelled"
        text="You were not charged and your plan has not changed. You can upgrade any time."
      >
        <LinkButton href="/dashboard/vendor/subscription">Back to subscription</LinkButton>
        <LinkButton href="/dashboard/vendor" variant="outline">
          Go to dashboard
        </LinkButton>
      </PaymentBox>
    </RoleGuard>
  );
}
