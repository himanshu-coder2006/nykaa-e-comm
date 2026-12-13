# Storefront

The customer-facing Next.js 14 App Router app for **REFLECT Fashion**. It runs on `http://localhost:3000` by default and talks to the Express API at `NEXT_PUBLIC_API_URL` (`http://localhost:5000/api/v1` in development).

See the [root README](../README.md) for setup, seed data and demo accounts.

## Data flow

`lib/serverFetch.ts` is the single server-side data boundary. Every fetch tries the live API first and falls back to the bundled static catalogue when the backend is unavailable, so `next build`, local previews and demos still work offline. Mutations (cart, wishlist, auth, checkout) use the client API in `lib/api.ts` with a guest session cookie.

The seeded catalogue contains REFLECT products, categories and brands. Product, category and brand pages are driven by live API data.

## Commands

```bash
npm run dev        # http://localhost:3000
npm run build
npm run start
npm run lint
npm run typecheck
```

## Routes

| Group | Routes |
| --- | --- |
| Shopping | `/`, `/c/[category]`, `/p/[slug]`, `/brands`, `/brands/[slug]`, `/sale`, `/search` |
| Account & cart | `/cart`, `/wishlist`, `/checkout`, `/payment`, `/order-success`, `/account`, `/login`, `/signup`, `/forgot-password`, `/reset-password` |
| Company & help | `/about-us`, `/careers`, `/press`, `/shipping-returns`, `/help-center`, `/terms`, `/privacy`, `/responsible-disclosure`, `/sitemap` |
| Technical | `/sitemap.xml`, `/robots.txt`, custom `not-found` |

The header account icon opens `/login` for customers. Staff use the separate `/admin/login` portal, keeping admin sessions out of customer checkout.

## Client state

| Store | Persistence | Purpose |
| --- | --- | --- |
| `store/useCart.ts` | `reflect-cart` | Cart lines, `REFLECT10` / `STYLE15` coupons, totals |
| `store/useWishlist.ts` | `reflect-wishlist` | Saved product slugs |
| `store/useAuth.ts` | `reflect-auth` | Customer session, addresses and recent orders |
| `store/useToast.ts` | — | Transient notifications |

Coupon codes mirror the seeded admin coupons: `REFLECT10` (10% off above ₹499) and `STYLE15` (15% off above ₹5,000).

## Design notes

- Tailwind tokens and utility classes live in `app/globals.css`; shared UI primitives are in `components/ui/`.
- Responsive layout is mobile-first with `md` / `lg` breakpoints; navigation, grids and drawers are keyboard accessible.
- Data-driven pages generate metadata and static params from the API with the static catalogue as a fallback.
- Images load from `images.unsplash.com`, which is allowlisted in `next.config.js`.
