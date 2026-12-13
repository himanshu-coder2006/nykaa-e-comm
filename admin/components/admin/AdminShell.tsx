'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Moon, Sun } from 'lucide-react';
import {
  ArrowLeft, LayoutDashboard, LogOut, Menu, Package, ShieldCheck, ShoppingBag, X,
  Users, Tag, Layers, BadgePercent, Warehouse, RotateCcw, Image as ImageIcon, Star, BarChart3, Settings, Shield, Clipboard, Envelope
} from '@/lib/icons';
import { useAdminAuth } from '@/store/useAdminAuth';
import { useAdminTheme } from '@/components/admin/AdminThemeProvider';
import { cx } from '@/lib/format';

const NAV_GROUPS = [
  {
    label: 'Overview',
    links: [{ href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Store operations',
    links: [
      { href: '/orders', label: 'Orders', icon: ShoppingBag },
      { href: '/products', label: 'Products', icon: Package },
      { href: '/categories', label: 'Categories', icon: Layers },
      { href: '/brands', label: 'Brands', icon: Tag },
      { href: '/customers', label: 'Customers', icon: Users },
      { href: '/coupons', label: 'Coupons', icon: BadgePercent },
      { href: '/inventory', label: 'Inventory', icon: Warehouse },
      { href: '/returns', label: 'Returns / refunds', icon: RotateCcw },
    ],
  },
  {
    label: 'Marketing',
    links: [
      { href: '/banners', label: 'Banners / CMS', icon: ImageIcon },
      { href: '/reviews', label: 'Reviews', icon: Star },
      { href: '/email', label: 'Email campaigns', icon: Envelope },
      { href: '/reports', label: 'Reports', icon: BarChart3 },
    ],
  },
  {
    label: 'Administration',
    links: [
      { href: '/settings', label: 'Settings', icon: Settings },
      { href: '/roles', label: 'Roles', icon: Shield },
      { href: '/audit', label: 'Audit log', icon: Clipboard },
    ],
  },
];

const LINKS = NAV_GROUPS.flatMap(({ links }) => links);

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { admin, checked, check, logout } = useAdminAuth();
  const { theme, toggleTheme } = useAdminTheme();
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => { if (!checked) void check(); }, [checked, check]);
  useEffect(() => {
    if (checked && !admin) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [checked, admin, pathname, router]);
  useEffect(() => setNavOpen(false), [pathname]);

  const currentPage = LINKS.find(({ href }) => pathname === href || pathname.startsWith(`${href}/`))?.label || 'Admin';

  if (!checked || !admin) {
    return (
      <div className="grid min-h-[60vh] place-items-center bg-paper">
        <div className="flex flex-col items-center gap-4">
          <span className="font-display text-[42px] uppercase leading-none tracking-wide">Reflect</span>
          <span className="ui-label">Verifying admin session…</span>
        </div>
      </div>
    );
  }

  const nav = (
    <nav aria-label="Admin navigation" className="space-y-5">
      {NAV_GROUPS.map(({ label: groupLabel, links }) => (
        <section key={groupLabel}>
          <p className={cx('mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em]', theme === 'dark' ? 'text-paper/40' : 'text-muted')}>{groupLabel}</p>
          <div className="space-y-1">
            {links.map(({ href, label, icon: Icon }) => {
              const active = href === '/dashboard' ? pathname === href : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={cx(
                    'flex items-center gap-3 rounded-lg border border-transparent px-3 py-2.5 text-[12px] font-medium transition-colors',
                    active
                      ? theme === 'dark'
                        ? 'bg-white/[0.08] text-white shadow-[inset_3px_0_0_#d3ae70]'
                        : 'bg-[#d3ae70]/15 text-[#6b4c16] shadow-[inset_3px_0_0_#b6873b]'
                      : theme === 'dark'
                        ? 'text-paper/65 hover:bg-white/[0.04] hover:text-white'
                        : 'text-muted hover:bg-mist hover:text-ink'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden />
                  {label}
                </Link>
              );
            })}
          </div>
        </section>
      ))}
      <div className={cx('border-t pt-3', theme === 'dark' ? 'border-white/10' : 'border-line')}>
        <Link
          href="http://localhost:3000"
          className={cx(
            'flex items-center gap-3 rounded-lg px-3 py-2.5 text-[12px] font-medium transition-colors',
            theme === 'dark' ? 'text-paper/60 hover:bg-white/[0.04] hover:text-white' : 'text-muted hover:bg-mist hover:text-ink'
          )}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          Back to store
        </Link>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-mist text-ink">
      <div className="mx-auto flex max-w-[1800px]">
        <aside className={cx(
          'sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col justify-between overflow-y-auto px-4 py-6 lg:flex',
          theme === 'dark' ? 'border-r border-white/10 bg-[#0f1014] text-paper' : 'border-r border-line bg-paper text-ink'
        )}>
          <div>
            <Link href="/dashboard" className="flex items-center font-display text-[30px] uppercase leading-none tracking-wide">
              Reflect<span className="ml-1.5 mt-1 h-2 w-2 rounded-full bg-[#d3ae70]" aria-hidden />
            </Link>
            <p className={cx('mt-3 flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.18em]', theme === 'dark' ? 'text-paper/45' : 'text-muted')}>
              <ShieldCheck className="h-3.5 w-3.5 text-[#d3ae70]" aria-hidden />Admin console
            </p>
            <div className="mt-8">{nav}</div>
          </div>
          <div className={cx('mt-6 border-t pt-4', theme === 'dark' ? 'border-white/10' : 'border-line')}>
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#d3ae70]/15 text-sm font-semibold text-[#e2c58f]">
                {(admin.name || 'A').slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className={cx('truncate text-[12px] font-semibold', theme === 'dark' ? 'text-white' : 'text-ink')}>{admin.name}</p>
                <p className={cx('truncate text-[10px]', theme === 'dark' ? 'text-paper/45' : 'text-muted')}>{admin.role}</p>
              </div>
            </div>
            <p className={cx('mt-2 truncate pl-12 text-[10px]', theme === 'dark' ? 'text-paper/45' : 'text-muted')}>{admin.email}</p>
            <button type="button" onClick={async () => { await logout(); router.replace('/login'); }}
              className={cx(
                'mt-4 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-[11px] font-medium transition-colors',
                theme === 'dark' ? 'text-paper/60 hover:bg-white/[0.04] hover:text-white' : 'text-muted hover:bg-mist hover:text-ink'
              )}>
              <LogOut className="h-4 w-4" aria-hidden />Sign out
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className={cx(
            'sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-line px-4 md:px-8',
            theme === 'dark' ? 'bg-[#14161b]' : 'bg-paper'
          )}>
            <div className="flex items-center gap-3">
              <button type="button" aria-label={navOpen ? 'Close admin menu' : 'Open admin menu'} aria-expanded={navOpen}
                onClick={() => setNavOpen((open) => !open)} className="grid h-10 w-10 place-items-center rounded-lg border border-line text-muted transition-colors hover:bg-mist hover:text-ink lg:hidden">
                {navOpen ? <X className="h-4 w-4" aria-hidden /> : <Menu className="h-4 w-4" aria-hidden />}
              </button>
              <Link href="/dashboard" className="font-display text-[26px] uppercase leading-none tracking-wide lg:hidden">Reflect</Link>
              <div className="hidden items-center gap-2 text-[12px] lg:flex">
                <span className="text-muted">Reflect</span>
                <span className="text-muted/60">/</span>
                <span className="text-muted">Admin</span>
                <span className="text-muted/60">/</span>
                <span className="font-semibold text-ink">{currentPage}</span>
              </div>
              <p className="hidden text-[12px] font-semibold text-ink sm:block lg:hidden">{currentPage}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                role="switch"
                aria-checked={theme === 'dark'}
                aria-label="Dark mode"
                title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                onClick={toggleTheme}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-line px-2.5 text-muted transition-colors hover:border-[#d3ae70]/50 hover:text-ink sm:px-3"
              >
                {theme === 'dark' ? <Moon className="h-4 w-4" aria-hidden /> : <Sun className="h-4 w-4" aria-hidden />}
                <span className="hidden text-[11px] font-medium sm:inline">{theme === 'dark' ? 'Dark' : 'Light'}</span>
                <span
                  aria-hidden
                  className={`relative h-5 w-9 rounded-full transition-colors ${theme === 'dark' ? 'bg-[#d3ae70]' : 'bg-[#8b909a]'}`}
                >
                  <span className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${theme === 'dark' ? 'translate-x-4' : 'translate-x-0'}`} />
                </span>
              </button>
              <div className="hidden text-right sm:block">
                <p className="max-w-[220px] truncate text-[11px] font-semibold text-ink">{admin.name}</p>
                <p className="max-w-[220px] truncate text-[10px] text-muted">{admin.email}</p>
              </div>
              <span className="grid h-9 w-9 place-items-center rounded-full border border-[#d3ae70]/30 bg-[#d3ae70]/10 text-[12px] font-semibold text-[#e2c58f] sm:hidden">
                {(admin.name || 'A').slice(0, 1).toUpperCase()}
              </span>
              <button type="button" onClick={async () => { await logout(); router.replace('/login'); }} aria-label="Sign out"
                className="grid h-10 w-10 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-[#d3ae70]/50 hover:bg-[#d3ae70]/10 hover:text-[#e2c58f]">
                <LogOut className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </header>
          {navOpen && <div className={cx(
            'max-h-[70vh] overflow-y-auto border-b border-line px-4 py-5 lg:hidden',
            theme === 'dark' ? 'bg-[#0f1014] text-paper' : 'bg-paper text-ink'
          )}>{nav}</div>}
          <main className="mx-auto w-full max-w-[1700px] px-4 py-6 md:px-8 md:py-8 2xl:px-12">{children}</main>
        </div>
      </div>
    </div>
  );
}
