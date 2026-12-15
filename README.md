# PizzaHub Client

PizzaHub is a pizza ordering and delivery platform. Customers find local pizza shops and place orders, restaurants publish menus and answer those orders, and admins review the menu and watch the platform.

- **Live site:** https://pizzahub-client-five-amber.vercel.app
- **Live API:** https://pizzahub-server-henna.vercel.app
- **Client repository:** https://github.com/NeoPhyt000/pizzahub-client
- **Server repository:** https://github.com/NeoPhyt000/pizzahub-server

## Features

- **Customers** browse, search, filter and sort the menu, order for a chosen date, follow each order on a status timeline and cancel it while it is pending.
- **Vendors** add, edit, hide and delete menu items with photo upload, accept or reject orders, and upgrade to Premium.
- **Admins** review menu items, manage and block users, and see all payments in a read-only list.
- Email and Google sign in, with one dashboard per role.
- Premium subscription through Stripe Checkout, including cancel and resume.
- Dark and light mode.
- Responsive pages with loading, empty and error states and a custom 404 page.

## Technology

Next.js (App Router), React, Tailwind CSS, shadcn/ui with Base UI, Motion, Better Auth, MongoDB, jsonwebtoken, Recharts, Sonner, next-themes, lucide-react.

## Run locally

1. Set up and start the [server](https://github.com/NeoPhyt000/pizzahub-server) first. It runs on http://localhost:5000.
2. Clone this repository and run `npm install`.
3. Copy `.env.example` to `.env` and fill in the values.
4. Run `npm run dev` and open http://localhost:3000.

## Environment variables

| Name | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | URL of the Express API |
| `MONGODB_URI`, `DB_NAME` | Same database as the server |
| `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` | Better Auth secret and the URL of this site |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign in |
| `JWT_SECRET` | Must be identical to the server value |

## How the challenges were built

### 1. Advanced search and sorting

The Browse Menu page keeps every filter in the URL, so a search can be shared or reloaded. The page sends the same values to `GET /api/menu`:

| Parameter | Example | Effect |
| --- | --- | --- |
| `q` | `margherita` | Searches item name, description, category, area and restaurant |
| `category`, `location` | `Meat Lovers` | Filters |
| `minPrice`, `maxPrice` | `5`, `15` | Price range |
| `sort` | `price_asc`, `price_desc`, `newest`, `name` | Sort order |
| `page`, `limit` | `1`, `12` | Pagination |

### 2. JWT verification

1. Better Auth keeps the login session in an HTTP-only cookie.
2. `GET /api/token` checks that session and returns a JWT that expires after 15 minutes. It contains the user ID only, not the role.
3. `src/lib/api.js` sends it as `Authorization: Bearer <token>` and asks for a new one when it expires.
4. The server verifies it on every private route. The middleware is described in the server README.

### 3. Professional look

One visual system across the site: tomato red, crust orange and cream, hard-edged cards, and order cards that look like kitchen tickets. Dashboards use statistic cards and charts.

## Test a payment

Sign in as a vendor, open **Subscription** and choose **Upgrade to Premium**. Stripe runs in test mode: use card `4242 4242 4242 4242`, any future date and any CVC.
