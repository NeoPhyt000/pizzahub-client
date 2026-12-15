"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { LayoutDashboard, LogOut, Menu, UserCog } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import Logo from "@/components/shared/Logo";
import ThemeToggle from "@/components/shared/ThemeToggle";
import LinkButton from "@/components/shared/LinkButton";
import { signOut, useSession } from "@/lib/auth-client";
import { clearToken } from "@/lib/api";
import { cn } from "@/lib/utils";
import { dashboardPath, profilePath, ROLE_LABEL, ROLE_LINKS } from "@/lib/roles";

const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join("") || "U";

export default function Navbar() {
  const { data: session, isPending } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const user = session?.user;
  const role = user?.role || "customer";

  const links = [
    { href: "/", label: "Home", exact: true },
    { href: "/menu", label: "Browse Menu" },
    ...(user ? ROLE_LINKS[role] || [] : []),
  ];

  const isActive = (link) =>
    link.exact ? pathname === link.href : pathname === link.href || pathname.startsWith(`${link.href}/`);

  async function handleLogout() {
    const { error } = await signOut();
    if (error) {
      toast.error(error.message || "Could not sign out. Please try again.");
      return;
    }
    clearToken();
    setOpen(false);
    toast.success("You are signed out");
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b-2 border-ink bg-background">
      {/* tablecloth strip */}
      <div className="checker h-2" style={{ backgroundSize: "16px 16px", backgroundPosition: "0 0, 8px 8px" }} />

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        {/* desktop links */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full border-2 border-transparent px-3 py-1.5 text-sm font-semibold transition-colors hover:bg-accent",
                isActive(link) && "border-ink bg-accent"
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {/* desktop auth area */}
          <div className="hidden items-center gap-2 md:flex">
            {isPending ? (
              <Skeleton className="h-10 w-28 rounded-full" />
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  className="flex items-center gap-2 rounded-full border-2 border-ink bg-card py-1 pl-1 pr-3 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label="Open profile menu"
                >
                  <Avatar className="size-8">
                    <AvatarImage src={user.image || undefined} alt={user.name} />
                    <AvatarFallback className="bg-secondary text-xs font-bold text-secondary-foreground">
                      {initials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="max-w-28 truncate">{user.name}</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-60 border-2 border-ink">
                  <div className="px-2 py-2">
                    <p className="truncate text-sm font-bold">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    <span className="sticker mt-2">{ROLE_LABEL[role]}</span>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => router.push(dashboardPath(role))}>
                    <LayoutDashboard className="size-4" /> Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => router.push(profilePath(role))}>
                    <UserCog className="size-4" /> Profile Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                    <LogOut className="size-4" /> Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <>
                <LinkButton href="/signin" variant="outline">
                  Sign In
                </LinkButton>
                <LinkButton href="/signup">Sign Up</LinkButton>
              </>
            )}
          </div>

          {/* mobile menu button */}
          <Button variant="outline" size="icon" className="md:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="size-5" />
          </Button>
        </div>
      </div>

      {/* mobile drawer */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" className="w-[85%] max-w-sm border-l-2 border-ink">
          <SheetHeader>
            <SheetTitle className="font-display text-2xl">Menu</SheetTitle>
          </SheetHeader>

          <nav className="flex flex-col gap-1 px-4" aria-label="Mobile">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-xl border-2 border-transparent px-4 py-3 text-lg font-semibold hover:bg-accent",
                  isActive(link) && "border-ink bg-accent"
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-auto flex flex-col gap-2 p-4">
            {isPending ? null : user ? (
              <>
                <div className="mb-2 flex items-center gap-3">
                  <Avatar className="size-10">
                    <AvatarImage src={user.image || undefined} alt={user.name} />
                    <AvatarFallback className="bg-secondary font-bold text-secondary-foreground">{initials(user.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate font-bold">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{ROLE_LABEL[role]}</p>
                  </div>
                </div>
                <LinkButton href={profilePath(role)} variant="outline" onClick={() => setOpen(false)}>
                  Profile Settings
                </LinkButton>
                <Button variant="outline" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <LinkButton href="/signin" variant="outline" onClick={() => setOpen(false)}>
                  Sign In
                </LinkButton>
                <LinkButton href="/signup" onClick={() => setOpen(false)}>
                  Sign Up
                </LinkButton>
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}