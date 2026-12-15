import { Suspense } from "react";
import RoleGuard from "@/components/auth/RoleGuard";
import PaymentSuccess from "@/components/payment/PaymentSuccess";
import PageLoader from "@/components/shared/PageLoader";

export const metadata = { title: "Payment — PizzaHub" };

export default function PaymentSuccessPage() {
  return (
    <RoleGuard allow={["vendor"]}>
      <Suspense fallback={<PageLoader label="Confirming your payment..." />}>
        <PaymentSuccess />
      </Suspense>
    </RoleGuard>
  );
}
