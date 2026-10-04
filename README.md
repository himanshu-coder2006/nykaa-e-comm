# REFLECT — Fashion E-Commerce Frontend

A complete, production-style storefront built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS** and **Zustand**. The information architecture mirrors a large multi-category fashion retailer (category → subcategory → PLP → PDP), while the visual identity is a strict monochrome system called **REFLECT**.

Everything runs client-side on local mock data. There is no backend, no database and no payment gateway.

---

## Quick start

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run build    # production build (398 static pages)
npm start        # serve the production build
npm run lint     # eslint
npx tsc --noEmit # type check
```

---

## Design system

| Token | Value | Usage |
| --- | --- | --- |
| `ink` | `#111111` | Text, primary buttons, dark sections |
| `paper` | `#FFFFFF` | Page background, inverse buttons |
| `mist` | `#F1F1F1` | Card fills, skeletons, soft panels |
| `line` | `#D9D9D9` | Borders, dividers |
| `muted` | `#6B6B6B` | Secondary copy |

- **Display type:** Anton and Bebas Neue (uppercase, tight leading) for headings
- **Body type:** Inter for copy, labels and UI
- **Shape:** 8–16px radii on cards, small radii on buttons; buttons are boxy, uppercase and letter-spaced
- **Motion:** Framer Motion fades and a CSS marquee loop, all `ease-snap`, no bounce
- **Breakpoints:** 375 (`xs`) → 768 (`md`) → 1280 (`lg`) → 1440 (`xl`), mobile-first. There is deliberately no `sm` step, so tablet layout changes live at `md:`.

Utility classes live in `app/globals.css`: `.shell`, `.ui-label`, `.ui-meta`, `.text-hero`, `.text-section`, `.text-sub`, `.text-cardhead`, `.rounded-card`, `.rounded-btn`, `.rounded-tab`, `.marquee-track`, `.hide-scrollbar`, `.skeleton`.

---

## Route map

### Commerce
| Route | Description |
| --- | --- |
| `/` | Homepage: hero, marquee, promo grid, collection tabs, editorial rows, category row, styles edit, brand guestlist, Navratri edit, SEO accordions |
| `/[category]` | Category landing for `women`, `men`, `kids`, `home-living`, `luxe`, `gadgets-tech` |
| `/[category]/[sub]` | 54 SEO subcategory landing pages (hero, featured grid, dark editorial band, brand chips, size guide copy) |
| `/c/[category]` | Product listing: faceted filters, sort, load-more grid, related categories |
| `/p/[slug]` | Product detail: gallery + zoom, colour/size pickers, quantity, pincode check, accordions, related carousel |
| `/sale` | Discount bands, REFLECT10 promo band, banded filtering, deepest cuts |
| `/brands` | Alphabet + category filterable directory |
| `/brands/[slug]` | Brand page: hero, best sellers, palette, categories |

### Storefront
`/cart` · `/wishlist` · `/checkout` · `/order-success` · `/account` · `/search?q=`

### Editorial
`/hidden-gems` · `/global-store` · `/revolve` · `/fit-zone` · `/navratri-edit` · `/style-files` · `/sustainability`

### Company
`/about-us` · `/careers` · `/press` · `/shipping-returns` · `/help-center` · `/terms` · `/privacy` · `/responsible-disclosure` · `/sell-on-reflect` · `/sitemap`

### Technical
`/sitemap.xml` (394 URLs) · `/robots.txt` · custom 404

---

## Catalogue

`data/product-seeds.ts` holds compact `[name, brand, price]` rows keyed by PLP slug. `lib/catalog.ts` expands them deterministically into **227 products** across **54 subcategories**, assigning:

- unique ids, slugs, MRP uplift and discount percentage
- colourways from a fixed palette
- 3 images each, drawn from a category-appropriate pool
- sizes (apparel / mens / numeric / one-size sets)
- ratings, review counts, occasions, fit and material
- descriptions and detail lines per category

`data/images.ts` curates **275 Unsplash photo ids** across themed pools (`womenModel`, `menModel`, `indian`, `footwear`, `bags`, `jewellery`, `flatlay`, `beauty`, `tech`, …). Every id was verified to return HTTP 200; `unsplash(id, w, h)` builds sized URLs so only the crop actually needed is fetched.

All 30 brands in `data/brands.ts` are backed by at least one product, and every brand name used in the seed table matches the registry exactly, so PLP facets, search, `/brands` and brand detail pages all agree.

---

## Client state

| Store | Persistence | Contents |
| --- | --- | --- |
| `store/useCart.ts` | `reflect-cart` | lines, quantities, coupon (`REFLECT10`, `MONO15`), totals |
| `store/useWishlist.ts` | `reflect-wishlist` | saved product slugs |
| `store/useAuth.ts` | `reflect-auth` | mock user, addresses, placed orders, last order |
| `store/useToast.ts` | — | transient toast queue |

Totals logic: free shipping above **₹1499**, otherwise **₹99**. Coupons apply to the subtotal after discounts; shipping is recalculated against the post-coupon amount.

Checkout is a three-step flow — address (validated, saved to the auth store), payment (UPI / card / COD, card fields intentionally disabled), review — that places an order and routes to `/order-success`. No payment is ever processed.

---

## Component map

```
components/
├── ui/          Button, Rating, Price, Marquee, SectionHeading + FadeIn, Accordion,
│                Breadcrumbs, Drawer, Toaster, Skeleton, FilterTabs, CategoryCard,
│                PromoCard, DarkSection, SocialIcon, QuantityStepper
├── layout/      Navbar, MegaMenu, MobileNav, SearchOverlay, Footer, NewsletterForm, Logo
├── home/        Hero, PromoGrid, CollectionTabs, CategoryRow, Edits (StyleTiles,
│                BrandGuestlist, NavratriEdit), SeoBlocks
├── product/     ProductCard, ProductGrid, ProductCarousel, ProductGallery,
│                ProductDetail, SortSelect + useSort, ProductFilters, PlpView
├── category/    CategoryLanding (shared by all 6 category routes)
├── curated/     CuratedLanding (shared by all 7 editorial routes)
├── brands/      BrandDirectory
├── cart/        CartLineItem, CouponBox, OrderSummary + useCartTotals
├── order/       OrderSuccess
├── info/        InfoPageView
└── common/      PageHero, SitemapIndex
```

---

## Accessibility and SEO

- Semantic landmarks, one `h1` per page, labelled form controls, `aria-pressed` / `aria-selected` / `role="status"` on interactive state
- Visible focus rings, keyboard-operable drawers and menus, 44px minimum touch targets
- Per-route `generateMetadata` with unique titles, descriptions, canonicals and OpenGraph images
- `generateStaticParams` everywhere; `dynamicParams = false` so unknown slugs hit the real 404
- JSON-LD-free by design; `sitemap.xml` and `robots.txt` generated from the same data as the routes

---

## Notes

- Images load from `images.unsplash.com`; `next.config.js` allows that host only
- `lucide-react@1.52.0` no longer ships brand glyphs, so social marks are inline SVG in `components/ui/SocialIcon.tsx`
- All copy, prices, reviews and policies are fabricated for demonstration