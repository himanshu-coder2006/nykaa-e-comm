'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Menu, Search, ShoppingBag, User, LogOut, UserPlus } from '@/lib/icons';
import { useAuthStore } from '@/store/useAuth';
import { useCartStore, selectCartCount } from '@/store/useCart';
import { useWishlistStore, selectWishlistCount } from '@/store/useWishlist';
import { toast } from '@/store/useToast';
import { cx } from '@/lib/format';
import { NAV_LINKS } from '@/data/site';
import { Button } from '@/components/ui/Button';
import { Logo } from '@/components/layout/Logo';
import { MegaMenu } from '@/components/layout/MegaMenu';
import { MobileNav } from '@/components/layout/MobileNav';
import { SearchOverlay } from '@/components/layout/SearchOverlay';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const cartCount = useCartStore(selectCartCount);
  const wishCount = useWishlistStore(selectWishlistCount);
  const user = useAuthStore((state) => state.user);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setShopOpen(false);
    setNavOpen(false);
  }, [pathname]);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-btn focus:bg-ink focus:px-4 focus:py-2 focus:text-[12px] focus:uppercase focus:tracking-[0.12em] focus:text-paper"
      >
        Skip to content
      </a>

      <header
        className={cx(
          'sticky top-0 z-[100] bg-paper transition-shadow duration-200',
          scrolled && 'shadow-[0_1px_0_0_#D9D9D9]'
        )}
      >
        <div
          className="relative mx-auto grid h-16 max-w-shell grid-cols-[auto_1fr_auto] items-center gap-4 px-[var(--shell-pad)] md:h-[76px]"
          onMouseEnter={() => setShopOpen(true)}
          onMouseLeave={() => setShopOpen(false)}
        >
          <nav aria-label="Primary" className="flex items-center gap-7 lg:gap-9">
            <button
              type="button"
              onClick={() => setNavOpen(true)}
              className="-ml-2 grid h-10 w-10 place-items-center rounded-btn transition-colors hover:bg-mist lg:hidden"
              aria-label="Open menu"
              aria-expanded={navOpen}
            >
              <Menu className="h-5 w-5" aria-hidden />
            </button>

            <ul className="hidden items-center gap-7 lg:flex lg:gap-9">
              {NAV_LINKS.map((link) => {
                const isShop = link.label === 'Shop';
                const active = link.href === '/' ? pathname === '/' : pathname.startsWith(link.href);
                return (
                  <li key={link.label}>
                    {isShop ? (
                      <button
                        type="button"
                        onClick={() => setShopOpen((open) => !open)}
                        aria-expanded={shopOpen}
                        className="nav-underline text-[11px] font-medium uppercase tracking-[0.16em]"
                        data-active={shopOpen}
                      >
                        {link.label}
                      </button>
                    ) : (
                      <Link
                        href={link.href}
                        className="nav-underline text-[11px] font-medium uppercase tracking-[0.16em]"
                        data-active={active}
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex justify-center">
            <Logo size="md" className="text-[26px] md:text-[30px]" />
          </div>

          <div className="flex items-center justify-end gap-0.5 md:gap-2">
            <IconButton label="Search" onClick={() => setSearchOpen(true)}>
              <Search className="h-[18px] w-[18px]" aria-hidden />
            </IconButton>

            {user ? (
              <>
                <Link
                  href="/account"
                  className="relative h-10 w-10 place-items-center rounded-btn transition-colors hover:bg-mist md:grid"
                  aria-label="Account"
                >
                  <User className="h-[18px] w-[18px]" aria-hidden />
                  {wishCount > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-ink px-1 text-[10px] font-medium text-paper">
                      {wishCount}
                    </span>
                  )}
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={async () => {
                    await useAuthStore.getState().logout();
                    toast('Signed out');
                    router.push('/');
                  }}
                  className="hidden h-10 w-10 place-items-center rounded-btn transition-colors hover:bg-mist md:grid"
                >
                  <LogOut className="h-[18px] w-[18px]" aria-hidden />
                </Button>
              </>
            ) : (
              <>
                <Button
                  onClick={() => router.push('/login')}
                  className="relative h-10 w-10 place-items-center rounded-btn transition-colors hover:bg-mist md:grid"
                  aria-label="Login"
                >
                  <User className="h-[18px] w-[18px]" aria-hidden />
                </Button>
                <Button
                  onClick={() => router.push('/signup')}
                  variant="secondary"
                  size="sm"
                  className="h-10 w-10 place-items-center rounded-btn transition-colors hover:bg-mist md:grid"
                  aria-label="Register"
                >
                  <UserPlus className="h-[18px] w-[18px]" aria-hidden />
                </Button>
              </>
            )}

            <Link
              href="/wishlist"
              className="relative hidden h-10 w-10 place-items-center rounded-btn transition-colors hover:bg-mist md:grid"
              aria-label={`Wishlist, ${wishCount} item${wishCount === 1 ? '' : 's'}`}
            >
              <Heart className="h-[18px] w-[18px]" aria-hidden />
              {wishCount > 0 && <Badge>{wishCount}</Badge>}
            </Link>

            <Link
              href="/cart"
              className="relative grid h-10 w-10 place-items-center rounded-btn transition-colors hover:bg-mist"
              aria-label={`Cart, ${cartCount} item${cartCount === 1 ? '' : 's'}`}
            >
              <ShoppingBag className="h-[18px] w-[18px]" aria-hidden />
              {cartCount > 0 && <Badge>{cartCount}</Badge>}
            </Link>
          </div>
        </div>

        <AnimatePresence>{shopOpen && <MegaMenu />}</AnimatePresence>
      </header>

      <MobileNav open={navOpen} onClose={() => setNavOpen(false)} />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="grid h-10 w-10 place-items-center rounded-btn transition-colors hover:bg-mist"
      aria-label={label}
    >
      {children}
    </button>
  );
}

function Badge({ children }: { children: ReactNode }) {
  return (
    <motion.span
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="absolute -right-0.5 -top-0.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-ink px-1 text-[10px] font-medium text-paper"
    >
      {children}
    </motion.span>
  );
}