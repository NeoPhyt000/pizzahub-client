"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Ban, Eye, Loader2, ShieldCheck, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import ErrorState from "@/components/shared/ErrorState";
import { EmptyState, FilterTabs, ListSkeleton, Pager, SearchBox } from "@/components/dashboard/ListTools";
import PageHeader from "@/components/dashboard/PageHeader";
import { api } from "@/lib/api";
import { fmtDate } from "@/lib/format";
import { ROLE_LABEL } from "@/lib/roles";
import { useApi } from "@/lib/useApi";
import { cn } from "@/lib/utils";

const TABS = [
  { value: "", label: "All" },
  { value: "vendor", label: "Vendors" },
  { value: "customer", label: "Customers" },
  { value: "admin", label: "Admins" },
];

const initials = (name = "") => name.split(" ").filter(Boolean).slice(0, 2).map((n) => n[0].toUpperCase()).join("") || "U";

function UserFace({ user }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar className="size-10 border-2 border-ink">
        <AvatarImage src={user.image || undefined} alt={user.name} />
        <AvatarFallback className="bg-secondary text-sm font-bold text-secondary-foreground">{initials(user.name)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="font-bold">{user.name}</p>
        <p className="text-xs text-muted-foreground">{user.email}</p>
      </div>
    </div>
  );
}

function UserDetails({ user }) {
  const { data, loading, error } = useApi(`/api/admin/users/${user.id}`);
  const count = (key) => (loading ? "..." : error ? "Unavailable" : data.activity[key]);
  const isVendor = user.role === "vendor";
  const rows = [
    ["Role", ROLE_LABEL[user.role]],
    isVendor && ["Restaurant", user.businessName || "Not set"],
    isVendor && ["Plan", user.isPremium ? `Premium until ${fmtDate(user.subscriptionExpiresAt)}` : "Free"],
    isVendor && ["Menu items", count("menuItems")],
    ["Orders", count("orders")],
    ["Joined", fmtDate(user.createdAt)],
    ["Access", user.isBlocked ? "Blocked" : "Active"],
  ].filter(Boolean);

  return (
    <>
      <DialogHeader>
        <DialogTitle className="font-display text-2xl">User details</DialogTitle>
        <DialogDescription className="sr-only">Account details and activity for {user.name}</DialogDescription>
      </DialogHeader>
      <UserFace user={user} />
      <dl className="divide-y-2 divide-dashed divide-border text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-4 py-2.5">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-right font-bold">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

export default function ManageUsers() {
  const [role, setRole] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const [viewOpen, setViewOpen] = useState(false); // separate, so the content stays while the dialog fades out
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const { data, loading, error, reload } = useApi("/api/admin/users", { query: { role, q, page, limit: 10 } });
  const users = data?.items ?? [];

  // Every filter change starts again from page 1
  const filter = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  function openDetails(user) {
    setViewing(user);
    setViewOpen(true);
  }

  async function toggleBlock() {
    setBusy(true);
    try {
      const res = await api(`/api/admin/users/${target.id}/block`, { method: "PATCH", body: { isBlocked: !target.isBlocked } });
      toast.success(res.message);
      setTarget(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="Manage users" description="Find any account, check its activity and block it if needed." />

      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs tabs={TABS} value={role} onChange={filter(setRole)} label="Filter by role" />
        <SearchBox placeholder="Search by name or email" onSearch={filter(setQ)} />
      </div>

      {error ? (
        <ErrorState title="Could not load users" message={error} onRetry={reload} />
      ) : loading && !data ? (
        <ListSkeleton />
      ) : users.length === 0 ? (
        <EmptyState Icon={Users} title="No users found" text="Try another role or a different search." />
      ) : (
        <div className={cn("transition-opacity", loading && "opacity-60")}>
          <div className="overflow-hidden rounded-2xl border-2 border-ink bg-card shadow-hard-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="px-4">User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Access</TableHead>
                  <TableHead className="px-4 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="px-4 py-3">
                      <UserFace user={user} />
                    </TableCell>
                    <TableCell>{ROLE_LABEL[user.role]}</TableCell>
                    <TableCell>{user.role !== "vendor" ? "-" : user.isPremium ? "Premium" : "Free"}</TableCell>
                    <TableCell>{fmtDate(user.createdAt)}</TableCell>
                    <TableCell className={cn("font-bold", user.isBlocked && "text-destructive")}>{user.isBlocked ? "Blocked" : "Active"}</TableCell>
                    <TableCell className="px-4">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => openDetails(user)}>
                          <Eye className="size-4" /> View
                        </Button>
                        {user.role !== "admin" && (
                          <Button variant="outline" size="sm" className={cn(!user.isBlocked && "text-destructive")} onClick={() => setTarget(user)}>
                            {user.isBlocked ? <ShieldCheck className="size-4" /> : <Ban className="size-4" />}
                            {user.isBlocked ? "Unblock" : "Block"}
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <Pager page={page} totalPages={data.totalPages} onChange={setPage} />
        </div>
      )}

      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="border-2 border-ink">{viewing && <UserDetails user={viewing} />}</DialogContent>
      </Dialog>

      <Dialog open={!!target} onOpenChange={(open) => !open && !busy && setTarget(null)}>
        <DialogContent className="border-2 border-ink">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">{target?.isBlocked ? "Unblock" : "Block"} this user?</DialogTitle>
            <DialogDescription>
              {target?.isBlocked
                ? `${target?.name ?? "This user"} will be able to use PizzaHub again.`
                : `${target?.name ?? "This user"} will lose access to dashboards and ordering. A vendor's items also leave the public menu.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setTarget(null)} disabled={busy}>
              Go back
            </Button>
            <Button onClick={toggleBlock} disabled={busy}>
              {busy && <Loader2 className="size-4 animate-spin" />}
              {target?.isBlocked ? "Unblock user" : "Block user"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
