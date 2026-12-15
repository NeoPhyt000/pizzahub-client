import RoleGuard from "@/components/auth/RoleGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";

export const instant = false;

export default function CustomerLayout({ children }) {
  return (
    <RoleGuard allow={["customer"]}>
      <DashboardShell role="customer">{children}</DashboardShell>
    </RoleGuard>
  );
}