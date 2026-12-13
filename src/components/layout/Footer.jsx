import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import Logo from "@/components/shared/Logo";
import { FacebookIcon, InstagramIcon, XLogo } from "@/components/shared/icons";

const explore = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Browse Menu" },
  { href: "/signin", label: "Sign In" },
  { href: "/signup", label: "Sign Up" },
];

const socials = [
  { href: "https://x.com", label: "PizzaHub on X", Icon: XLogo },
  { href: "https://facebook.com", label: "PizzaHub on Facebook", Icon: FacebookIcon },
  { href: "https://instagram.com", label: "PizzaHub on Instagram", Icon: InstagramIcon },
];

export default function Footer() {
  return (
    <footer className="mt-20 border-t-2 border-ink bg-sidebar text-sidebar-foreground">
      <div className="checker h-2" style={{ backgroundSize: "16px 16px", backgroundPosition: "0 0, 8px 8px" }} />

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-md text-sm leading-relaxed text-sidebar-foreground/80">
            PizzaHub connects hungry customers with local pizza shops. Browse real menus, order for the day you want and
            track every order from the oven to your door.
          </p>
        </div>

        <div>
          <h2 className="font-display text-lg">Explore</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {explore.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-sidebar-foreground/80 underline-offset-4 hover:text-sidebar-primary hover:underline">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-display text-lg">Contact</h2>
          <ul className="mt-4 space-y-3 text-sm text-sidebar-foreground/80">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 size-4 shrink-0 text-sidebar-primary" /> 24 Kitchen Lane, Dhaka 1212
            </li>
            <li className="flex items-start gap-2">
              <Phone className="mt-0.5 size-4 shrink-0 text-sidebar-primary" /> +880 1700 000000
            </li>
            <li className="flex items-start gap-2">
              <Mail className="mt-0.5 size-4 shrink-0 text-sidebar-primary" /> hello@pizzahub.com
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-sidebar-border">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-5 text-sm sm:flex-row sm:px-6">
          <p className="text-sidebar-foreground/70">&copy; 2026 PizzaHub. All rights reserved.</p>
          <div className="flex items-center gap-2">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex size-9 items-center justify-center rounded-full border-2 border-sidebar-border transition-colors hover:border-sidebar-primary hover:text-sidebar-primary"
              >
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}