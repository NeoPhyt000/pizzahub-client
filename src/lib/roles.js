export const ROLE_HOME = {
  vendor: "/dashboard/vendor",
  customer: "/dashboard/customer",
  admin: "/dashboard/admin",
};

export const dashboardPath = (role) => ROLE_HOME[role] || ROLE_HOME.customer;
export const safeNext = (value) =>
  typeof value === "string" && value.startsWith("/") && !value.startsWith("//") ? value : null;
export const profilePath = (role) => `${dashboardPath(role)}/profile`;

export const ROLE_LABEL = { vendor: "Vendor", customer: "Customer", admin: "Admin" };

// Extra navbar links shown after login, based on the role
export const ROLE_LINKS = {
  customer: [
    { href: "/dashboard/customer", label: "Dashboard", exact: true },
    { href: "/dashboard/customer/orders", label: "My Orders" },
  ],
  vendor: [
    { href: "/dashboard/vendor", label: "Dashboard", exact: true },
    { href: "/dashboard/vendor/orders", label: "Customer Orders" },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Dashboard", exact: true },
    { href: "/dashboard/admin/menu", label: "Manage Menu" },
  ],
};