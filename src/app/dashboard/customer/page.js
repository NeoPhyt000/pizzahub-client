import RoleGuard from "@/components/auth/RoleGuard";

export default function CustomerDashboardPlaceholder() {
  return (
    <RoleGuard allow={["customer"]}>
      <div className="p-10">
        <h1 className="section-title">Customer dashboard</h1>
        <p className="mt-2 text-muted-foreground">Placeholder. The real dashboard arrives in commit 15.</p>
      </div>
    </RoleGuard>
  );
}