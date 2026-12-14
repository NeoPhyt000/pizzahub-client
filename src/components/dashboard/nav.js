import {
  ClipboardList,
  CreditCard,
  Crown,
  LayoutDashboard,
  PlusCircle,
  UserCog,
  Users,
  UtensilsCrossed,
} from "lucide-react";

export const DASHBOARD_NAV = {
  vendor: [
    { href: "/dashboard/vendor", label: "Overview", Icon: LayoutDashboard },
    { href: "/dashboard/vendor/items", label: "My Menu Items", Icon: UtensilsCrossed },
    { href: "/dashboard/vendor/items/new", label: "Add Menu Item", Icon: PlusCircle },
    { href: "/dashboard/vendor/orders", label: "Customer Orders", Icon: ClipboardList },
    { href: "/dashboard/vendor/subscription", label: "Subscription", Icon: Crown },
    { href: "/dashboard/vendor/profile", label: "Profile Settings", Icon: UserCog },
  ],
  customer: [
    { href: "/dashboard/customer", label: "Overview", Icon: LayoutDashboard },
    { href: "/dashboard/customer/orders", label: "My Orders", Icon: ClipboardList },
    { href: "/dashboard/customer/profile", label: "Profile Settings", Icon: UserCog },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", Icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Manage Users", Icon: Users },
    { href: "/dashboard/admin/menu", label: "Manage Menu Items", Icon: UtensilsCrossed },
    { href: "/dashboard/admin/transactions", label: "Transactions", Icon: CreditCard },
    { href: "/dashboard/admin/profile", label: "Profile Settings", Icon: UserCog },
  ],
};