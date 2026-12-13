# Reflect Fashion / Nykaa-style E-commerce

Full-stack e-commerce app with a Next.js storefront, a standalone Next.js admin panel, and an Express + MongoDB backend.

## Architecture

```
nykaa-e-comm/
  backend/             # Express API (port 5000)
    src/
      app.js           # Express app + CORS + route mounting
      server.js        # Server bootstrap
      config/          # DB + roles config
      controllers/     # Route handlers
      middleware/      # auth/admin/rbac/error/validate
      models/          # Mongoose models
      routes/          # API routes (/api/v1/...)
      seeds/seed.js    # Seed script
      utils/           # token, audit, csv, mailer, etc.
    .env
    .env.example
  frontend/            # Next.js 14 storefront (port 3000)
    app/               # Storefront routes (no admin code)
    components/        # Storefront UI components
    lib/               # API client, services, format
    store/             # Zustand stores (customer auth, cart, etc.)
    types/             # Shared TS types
  admin/               # Next.js 14 admin panel (port 3001)
    app/
      login/           # Admin login at /login
      (panel)/         # Protected admin routes at /, /orders, /products, etc.
        layout.tsx     # AdminShell wrapper
        page.tsx       # Dashboard at /
        orders/page.tsx
        products/page.tsx
        categories/page.tsx
        brands/page.tsx
        customers/page.tsx
        coupons/page.tsx
        inventory/page.tsx
        returns/page.tsx
        banners/page.tsx
        reviews/page.tsx
        reports/page.tsx
        settings/page.tsx
        roles/page.tsx
    components/        # Admin UI components (AdminShell, ui, Button, Input, etc.)
    lib/               # api.ts, format.ts, adminApi.ts
    store/             # useAdminAuth.ts, useToast.ts
    types/             # index.ts
    .env.local
    .env.example
  package.json         # Workspace scripts
  README.md
```

## Ports

| Service | URL |
|---------|-----|
| Storefront | http://localhost:3000 |
| Admin Panel | http://localhost:3001 |
| Backend API | http://localhost:5000 |
| Health Check | http://localhost:5000/health |

## Tech Stack

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Zustand
- **Admin:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Zustand (standalone app)
- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT (httpOnly cookies), bcrypt, Joi
- **Auth:** Customer auth + Admin auth (JWT + role-based permissions)

## Setup

### 1) Prerequisites
- Node.js 18+ (Node 20+ recommended)
- MongoDB running locally (or a MongoDB Atlas URI)

### 2) Install
```bash
cd nykaa-e-comm
npm install
```

### 3) Configure environment
```bash
copy backend\.env.example backend\.env
copy admin\.env.example admin\.env.local
```
Edit `backend/.env` (set a real `JWT_SECRET`; keep `MONGODB_URI` pointing to your MongoDB).

### 4) Seed sample data + admin
```bash
npm run seed
```
This creates sample categories/brands/products/coupons and admin users from `.env`:

| Role | Email | Password |
|------|-------|----------|
| Super Admin | `admin@nykaa.com` | `Admin@12345` |
| Admin | `manager@reflect.com` | `admin123` |
| Manager | `ops@reflect.com` | `admin123` |
| Support | `support@reflect.com` | `admin123` |
| Content | `content@reflect.com` | `admin123` |

Sample customer for order-flow testing:
| Email | Password |
|-------|----------|
| `aarav.mehta@example.com` | `Customer@123` |

### 5) Run all three services
```bash
npm run dev
```
- Storefront: http://localhost:3000
- Admin panel: http://localhost:3001/login
- Backend API: http://localhost:5000

Run separately if needed:
```bash
npm run dev:backend   # port 5000
npm run dev:frontend  # port 3000
npm run dev:admin     # port 3001
```

## Admin Panel Modules

- **Login** — JWT + role-based access at `/login`
- **Dashboard** — orders/revenue/customers/pending/low stock, 7-day sales chart, recent orders, auto-refresh 15s
- **Orders** — search/filter/pagination, order detail, status update, print invoice, CSV export, auto-refresh 15s
- **Products** — create/edit/delete, pricing/stock/images/category/brand
- **Categories & Brands** — CRUD
- **Customers** — list, detail/order history, block/unblock
- **Coupons** — CRUD, percent/flat, min order, expiry, usage limit
- **Inventory** — stock update, low-stock alerts; stock auto-reduces on order placement
- **Returns/Refunds** — status/refund actions
- **Banners/CMS** — CRUD
- **Reviews** — approve/reject/delete
- **Reports** — sales/product/customer summaries + CSV export
- **Settings** — store/shipping/tax/address
- **Roles** — admin account management (backend RBAC enforced)

## Order Flow (Website → Admin)

1. Customer places order from checkout (`/checkout`) → `POST /api/v1/orders`
2. Backend validates cart/items/address, creates order in MongoDB, decrements inventory/product stock, clears cart
3. Order appears in Admin > Orders and Dashboard (auto-refresh every 15s + manual Refresh)
4. Admin updates status; change persists and stock is adjusted on cancel

## Useful Scripts

```bash
npm run dev         # frontend + backend + admin (concurrently)
npm run dev:backend # backend only
npm run dev:frontend # frontend only
npm run dev:admin   # admin only
npm run seed        # seed DB
npm run build       # build frontend + admin
npm run typecheck   # TypeScript check for frontend + admin
npm run lint        # lint frontend + backend
```

## Files Created, Moved, or Deleted

### Created (admin workspace)
- `admin/package.json`, `admin/next.config.js`, `admin/tsconfig.json`, `admin/tailwind.config.js`, `admin/postcss.config.js`
- `admin/.env.example`, `admin/.env.local`
- `admin/app/globals.css`, `admin/app/layout.tsx`, `admin/app/page.tsx`
- `admin/app/login/page.tsx`
- `admin/app/(panel)/layout.tsx`, `admin/app/(panel)/page.tsx`
- `admin/app/(panel)/orders/page.tsx`, `admin/app/(panel)/products/page.tsx`
- `admin/app/(panel)/categories/page.tsx`, `admin/app/(panel)/brands/page.tsx`
- `admin/app/(panel)/customers/page.tsx`, `admin/app/(panel)/coupons/page.tsx`
- `admin/app/(panel)/inventory/page.tsx`, `admin/app/(panel)/returns/page.tsx`
- `admin/app/(panel)/banners/page.tsx`, `admin/app/(panel)/reviews/page.tsx`
- `admin/app/(panel)/reports/page.tsx`, `admin/app/(panel)/settings/page.tsx`
- `admin/app/(panel)/roles/page.tsx`
- `admin/components/ui/Button.tsx`, `admin/components/ui/Input.tsx`, `admin/components/ui/Label.tsx`
- `admin/components/ui/Toaster.tsx`
- `admin/components/admin/AdminShell.tsx`, `admin/components/admin/ui.tsx`
- `admin/lib/api.ts`, `admin/lib/format.ts`, `admin/lib/adminApi.ts`
- `admin/store/useAdminAuth.ts`, `admin/store/useToast.ts`
- `admin/types/index.ts`

### Moved (from frontend/ to admin/)
- All admin pages from `frontend/app/admin/` → `admin/app/` (routes changed from `/admin/*` to root `/*`)
- `frontend/components/admin/AdminShell.tsx` → `admin/components/admin/AdminShell.tsx`
- `frontend/components/admin/ui.tsx` → `admin/components/admin/ui.tsx`
- `frontend/lib/adminApi.ts` → `admin/lib/adminApi.ts`
- `frontend/store/useAdminAuth.ts` → `admin/store/useAdminAuth.ts`

### Deleted (from frontend/)
- `frontend/app/admin/` directory (all admin pages)
- `frontend/components/admin/` directory (AdminShell, ui.tsx)
- `frontend/lib/adminApi.ts`
- `frontend/store/useAdminAuth.ts`
- `frontend/middleware.ts`

### Modified
- `frontend/lib/services.ts` — removed `adminService` object and `adminLogin`/`adminLogout` from `authService`
- `frontend/app/login/page.tsx` — removed "Sign in to the admin portal" link
- `frontend/components/layout/Navbar.tsx` — removed admin auth import, admin icon link, ShieldCheck import
- `package.json` — added `admin` workspace, new `dev`, `dev:admin`, `build` scripts
- `backend/.env` — added `ADMIN_URL=http://localhost:3001`
- `backend/.env.example` — added `ADMIN_URL=http://localhost:3001`
- `backend/src/app.js` — added dotenv config loading from `backend/.env`
- `backend/src/server.js` — already had dotenv path fix
