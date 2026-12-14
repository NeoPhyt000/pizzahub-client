import RoleGuard from "@/components/auth/RoleGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";


export const instant = false;

export default function VendorLayout({ children }) {
  return (
    <RoleGuard allow={["vendor"]}>
      <DashboardShell role="vendor">{children}</DashboardShell>
    </RoleGuard>
  );
}