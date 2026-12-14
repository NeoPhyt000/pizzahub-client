import RoleGuard from "@/components/auth/RoleGuard";
import DashboardShell from "@/components/dashboard/DashboardShell";

export const instance = false;
export default function AdminLayout({ children }) {
  return (
    <RoleGuard allow={["admin"]}>
      <DashboardShell role="admin">{children}</DashboardShell>
    </RoleGuard>
  );
}