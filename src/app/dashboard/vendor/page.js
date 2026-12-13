import RoleGuard from "@/components/auth/RoleGuard";

export default function VendorDashboardPlaceholder() {
  return (
    <RoleGuard allow={["vendor"]}>
      <div className="p-10">
        <h1 className="section-title">Vendor dashboard</h1>
        <p className="mt-2 text-muted-foreground">Placeholder. The real dashboard arrives in commit 15.</p>
      </div>
    </RoleGuard>
  );
}