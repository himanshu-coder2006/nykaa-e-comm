import { BRANDS } from '@/data/brands';
import { CATEGORIES } from '@/data/categories';
import type { NavColumn, NavLink } from '@/types';

export const SITE = {
  name: 'REFLECT',
  longName: 'REFLECT FASHION',
  tagline: 'Monochrome clothing for everybody',
  description:
    'REFLECT is a fashion house built on a strict monochrome palette. Sharp silhouettes, heavyweight fabrics and a wardrobe that repeats better.',
  url: 'https://reflectfashion.example',
  supportPhone: '1800 202 5555',
  supportEmail: 'care@reflectfashion.example',
  copyright: '© 2026 Reflect Fashion',
  marquee: 'REFLECT FASHION',
};

/* ------------------------------------------------------------------ navbar */

export const NAV_LINKS: NavLink[] = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/women' },
  { label: 'Sale', href: '/sale' },
  { label: 'About Us', href: '/about-us' },
];

/* --------------------------------------------------------------- mega menu */

const subLinks = (parentKey: string): NavLink[] => {
  const group = CATEGORIES.find((c) => c.key === parentKey);
  if (!group) return [];
  return group.subcategories.map((s) => ({ label: s.title, href: `${group.route}/${s.slug}` }));
};

export const MEGA_MENU: NavColumn[] = [
  {
    heading: 'Women',
    href: '/women',
    links: subLinks('women'),
  },
  {
    heading: 'Men',
    href: '/men',
    links: subLinks('men'),
  },
  {
    heading: 'Kids',
    href: '/kids',
    links: subLinks('kids'),
  },
  {
    heading: 'Home & Living',
    href: '/home-living',
    links: subLinks('home-living'),
  },
  {
    heading: 'Luxe',
    href: '/luxe',
    links: subLinks('luxe'),
  },
  {
    heading: 'Top Categories',
    href: '/brands',
    links: [
      { label: 'All Brands', href: '/brands' },
      { label: 'Offers & Sale', href: '/sale' },
      { label: 'Gadgets & Tech', href: '/gadgets-tech' },
      { label: 'Hidden Gems', href: '/hidden-gems' },
      { label: 'Global Store', href: '/global-store' },
      { label: 'REVOLVE Edit', href: '/revolve' },
      { label: 'Fit Zone', href: '/fit-zone' },
      { label: 'Brands A–Z', href: '/brands' },
    ],
  },
];

export const MEGA_FEATURE = {
  heading: 'The Monochrome Edit',
  body: 'Thirty pieces. Black, white, grey. Nothing else required.',
  cta: 'Shop the edit',
  href: '/sale',
  image: '1519241047957-be31d7379a5d',
};

/* ------------------------------------------------------------------ footer */

export const FOOTER_COLUMNS: NavColumn[] = [
  {
    heading: 'Shop',
    href: '/women',
    links: [
      { label: "Women's Clothing", href: '/women' },
      { label: "Men's Clothing", href: '/men' },
      { label: 'Kids Clothing', href: '/kids' },
      { label: 'Home & Living', href: '/home-living' },
      { label: 'Luxe', href: '/luxe' },
      { label: 'Gadgets & Tech', href: '/gadgets-tech' },
      { label: 'All Brands', href: '/brands' },
    ],
  },
  {
    heading: 'Discover',
    href: '/hidden-gems',
    links: [
      { label: 'Hidden Gems', href: '/hidden-gems' },
      { label: 'Global Store', href: '/global-store' },
      { label: 'REVOLVE', href: '/revolve' },
      { label: 'Fit Zone', href: '/fit-zone' },
      { label: 'Navratri Edit', href: '/navratri-edit' },
      { label: 'Style Files', href: '/style-files' },
      { label: 'Sustainability', href: '/sustainability' },
    ],
  },
  {
    heading: 'Help',
    href: '/help-center',
    links: [
      { label: 'Help Center', href: '/help-center' },
      { label: 'Shipping & Returns', href: '/shipping-returns' },
      { label: 'Track Order', href: '/account' },
      { label: 'Size Guide', href: '/help-center' },
      { label: 'Responsible Disclosure', href: '/responsible-disclosure' },
      { label: 'Contact Us', href: '/help-center' },
    ],
  },
  {
    heading: 'Company',
    href: '/about-us',
    links: [
      { label: 'About Us', href: '/about-us' },
      { label: 'Careers', href: '/careers' },
      { label: 'Press', href: '/press' },
      { label: 'Sell on REFLECT', href: '/sell-on-reflect' },
      { label: 'Terms & Conditions', href: '/terms' },
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Sitemap', href: '/sitemap' },
    ],
  },
];

export const FOOTER_BRAND_LINKS: NavLink[] = BRANDS.slice(0, 8).map((b) => ({
  label: b.name,
  href: `/brands/${b.slug}`,
}));

/* ---------------------------------------------------------------- top bar */

export const ANNOUNCEMENTS = [
  'Free shipping over ₹1499',
  'Easy 14-day returns',
  'Use code REFLECT10 for 10% off',
  'New season drop is live',
];