"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { toast } from "sonner";
import { ExternalLink, LogOut, Menu } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import Logo from "@/components/shared/Logo";
import ThemeToggle from "@/components/shared/ThemeToggle";
import { DASHBOARD_NAV } from "@/components/dashboard/nav";
import { signOut, useSession } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { ROLE_LABEL } from "@/lib/roles";
import { cn } from "@/lib/utils";

const initials = (name = "") =>
  name.split(" ").filter(Boolean).slice(0, 2).map((n) => n[0].toUpperCase()).join("") || "U";

function SidebarContent({ role, onNavigate }) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const user = session?.user;
  const nav = DASHBOARD_NAV[role] || [];

  // The longest matching link wins, so "Add Menu Item" does not also light up "My Menu Items"
  const activeHref = nav
    .filter((l) => pathname === l.href || pathname.startsWith(`${l.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  async function handleLogout() {
    const { error } = await signOut();
    if (error) {
      toast.error(error.message || "Could not sign out. Please try again.");
      return;
    }
    clearToken();
    // Full page load: a client side redirect loses the race against RoleGuard, which sends signed out users to /signin
    window.location.replace("/");
  }

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-5">
        <Logo onClick={onNavigate} />
        {/* on mobile this corner holds the sheet close button, so the toggle sits in the top bar instead */}
        <ThemeToggle className="hidden size-8 border-sidebar-border hover:bg-sidebar-accent lg:flex" />
      </div>

      <p className="px-5 pb-2 pt-5 text-sm font-bold text-sidebar-foreground/60">{ROLE_LABEL[role]} dashboard</p>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label={`${ROLE_LABEL[role]} dashboard`}>
        {nav.map(({ href, label, Icon }) => {
          const active = href === activeHref;
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                active
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <Icon className="size-5 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* profile section */}
      <div className="border-t border-sidebar-border p-4">
        <div className="flex items-center gap-3">
          <Avatar className="size-10 border-2 border-sidebar-primary">
            <AvatarImage src={user?.image || undefined} alt={user?.name || "Profile"} />
            <AvatarFallback className="bg-secondary text-sm font-bold text-secondary-foreground">{initials(user?.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{user?.name}</p>
            <p className="truncate text-xs text-sidebar-foreground/60">{user?.email}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link
            href="/"
            onClick={onNavigate}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-sidebar-border px-3 py-2 text-xs font-semibold hover:bg-sidebar-accent"
          >
            <ExternalLink className="size-3.5" /> View site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-sidebar-border px-3 py-2 text-xs font-semibold hover:bg-sidebar-accent"
          >
            <LogOut className="size-3.5" /> Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DashboardShell({ role, children }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background lg:pl-64">
      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r-2 border-ink lg:block">
        <SidebarContent role={role} />
      </aside>

      {/* mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b-2 border-ink bg-background px-4 lg:hidden">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button variant="outline" size="icon" onClick={() => setOpen(true)} aria-label="Open dashboard menu">
            <Menu className="size-5" />
          </Button>
        </div>
      </header>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="left" className="w-72 border-r-2 border-ink bg-sidebar p-0 text-sidebar-foreground">
          <SheetTitle className="sr-only">Dashboard menu</SheetTitle>
          <SidebarContent role={role} onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>

      <main className="p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}