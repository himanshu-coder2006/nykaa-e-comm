import { unsplash } from '@/data/images';
import type { PromoCardData, TileData } from '@/types';

/* ------------------------------------------------------------------- hero */

export const HERO = {
  kicker: 'Autumn / Winter 2026',
  heading: ['Reflect', 'Fashion'],
  body: 'A monochrome wardrobe for people who would rather be overdressed than underdressed. Heavyweight cotton, sharp tailoring and nothing in a colour you have to think about.',
  primary: { label: 'Buy Product', href: '/women' },
  secondary: { label: 'Explore Product', href: '/c/women-westernwear' },
  image: unsplash('1522673607200-164d1b6ce486', 1200, 1500),
  imageAlt: 'Couple wearing black wool coats against a concrete wall',
  stats: [
    { value: '200+', label: 'Brands stocked' },
    { value: '14 day', label: 'Easy returns' },
    { value: '4.6/5', label: 'From 21k reviews' },
  ],
};

/* --------------------------------------------------------- promo card grid */

export const PROMO_CARDS: PromoCardData[] = [
  {
    title: 'Outerwear',
    subtitle: 'Coats that close the season',
    cta: 'Explore Now',
    href: '/c/women-westernwear',
    image: unsplash('1496747611176-843222e1e57c', 900, 1500),
    wide: false,
  },
  {
    title: 'Tailoring',
    subtitle: 'Sharp lines, quiet details',
    cta: 'Explore Now',
    href: '/c/men-topwear',
    image: unsplash('1617127365659-c47fa864d8bc', 900, 1500),
    wide: false,
  },
  {
    title: 'Women Collection',
    subtitle: 'Stylish Winter T-Shirt for Woman',
    cta: 'Check Now',
    href: '/c/women-westernwear',
    image: unsplash('1546525848-3ce03ca516f6', 1400, 900),
    wide: true,
  },
  {
    title: 'Men Collection',
    subtitle: 'Stylish Winter Shirt for Man',
    cta: 'Check Now',
    href: '/c/men-topwear',
    image: unsplash('1506794778202-cad84cf45f1d', 1400, 900),
    wide: true,
  },
];

/* ------------------------------------------------ category rounded cards row */

export const CATEGORY_TILES: TileData[] = [
  { title: 'Westernwear', href: '/women/westernwear', image: unsplash('1515886657613-9f3515b0c78f', 600, 750) },
  { title: 'Indianwear', href: '/women/indianwear', image: unsplash('1597983073493-88cd35cf93b0', 600, 750) },
  { title: 'Men', href: '/men', image: unsplash('1516257984-b1b4d707412e', 600, 750) },
  { title: 'Kids', href: '/kids', image: unsplash('1519238263530-99bdd11df2ea', 600, 750) },
  { title: 'Home', href: '/home-living', image: unsplash('1616486338812-3dadae4b4ace', 600, 750) },
  { title: 'Footwear', href: '/women/footwear', image: unsplash('1595950653106-6c9ebd614d3a', 600, 750) },
  { title: 'Lingerie', href: '/women/lingerie', image: unsplash('1515372039744-b8f02a3ae446', 600, 750) },
  { title: 'Bags', href: '/women/bags', image: unsplash('1590874103328-eac38a683ce7', 600, 750) },
  { title: 'Activewear', href: '/women/sportswear', image: unsplash('1512310604669-443f26c35f52', 600, 750) },
  { title: 'Jewellery', href: '/women/jewellery', image: unsplash('1611652022419-a9419f74343d', 600, 750) },
];

/* --------------------------------------------------- styles to celebrate in */

export const STYLE_TILES: TileData[] = [
  { title: 'Festive Kurtas', href: '/c/women-indianwear', image: unsplash('1610030469983-98e550d6193c', 600, 750) },
  { title: 'Anarkalis', href: '/c/women-indianwear', image: unsplash('1594633312681-425c7b97ccd1', 600, 750) },
  { title: 'Tote Bags', href: '/c/women-bags', image: unsplash('1584917865442-de89df76afd3', 600, 750) },
  { title: 'Jewellery Sets', href: '/c/women-jewellery', image: unsplash('1599643478518-a784e5dc4c8f', 600, 750) },
  { title: 'Serveware', href: '/c/home-kitchen-dining', image: unsplash('1556909212-d5b604d0c90d', 600, 750) },
  { title: 'Wide Leg Jeans', href: '/c/men-bottomwear', image: unsplash('1552374196-c4e7ffc6e126', 600, 750) },
  { title: 'Bras & Bodysuits', href: '/c/women-lingerie', image: unsplash('1515372039744-b8f02a3ae446', 600, 750) },
  { title: 'Salwar Suits', href: '/c/women-indianwear', image: unsplash('1618886614638-80e3c103d31a', 600, 750) },
  { title: 'Heels', href: '/c/women-footwear', image: unsplash('1543163521-1bf539c55dd2', 600, 750) },
  { title: 'Crop Tops', href: '/c/women-westernwear', image: unsplash('1469334031218-e382a71b716b', 600, 750) },
];

/* --------------------------------------------------- the big brand guestlist */

export const GUESTLIST_OFFERS = [
  { brand: 'H&M', offer: 'Min 40% off on everything', href: '/brands/h-m' },
  { brand: 'Nike', offer: 'Up to 50% off select styles', href: '/brands/nike' },
  { brand: 'Cider', offer: 'Flat 30% off outerwear', href: '/brands/cider' },
  { brand: 'Puma', offer: 'Min 45% off training kit', href: '/brands/puma' },
  { brand: 'U.S. Polo Assn.', offer: 'Starting at ₹799', href: '/brands/us-polo-assn' },
  { brand: 'Libas', offer: 'Min 35% off festive edit', href: '/brands/libas' },
  { brand: 'Twenty Dresses', offer: 'Min 25% off sarees', href: '/brands/twenty-dresses' },
  { brand: 'NYKD', offer: 'Starting at ₹599', href: '/brands/nykd' },
  { brand: 'Autumnlane', offer: 'Up to 60% off denim', href: '/brands/autumnlane' },
  { brand: 'Carlton London', offer: 'Min 20% off footwear', href: '/brands/carlton-london' },
];

/* --------------------------------------------------------- navratri editing */

export const NAVRATRI_TILES: (TileData & { offer: string })[] = [
  { title: 'Vibrant Hues', href: '/c/women-indianwear', image: unsplash('1607453998774-d533f65dac99', 600, 750), offer: 'Starting at ₹699' },
  { title: 'Kedia Tops', href: '/c/women-indianwear', image: unsplash('1599643478518-a784e5dc4c8f', 600, 750), offer: 'Min 40% off' },
  { title: 'Silk Sarees', href: '/c/women-indianwear', image: unsplash('1597983073493-88cd35cf93b0', 600, 750), offer: 'Starting at ₹1999' },
  { title: 'Sharara Sets', href: '/c/women-indianwear', image: unsplash('1610030469983-98e550d6193c', 600, 750), offer: 'Min 45% off' },
  { title: 'Ghagra Cholis', href: '/c/kids-indianwear', image: unsplash('1617627143750-d86bc21e42bb', 600, 750), offer: 'Starting at ₹1499' },
  { title: 'Dupattas', href: '/c/women-indianwear', image: unsplash('1530103862676-de8c9debad1d', 600, 750), offer: 'Min 30% off' },
  { title: 'Garba Ready Kids', href: '/c/kids-indianwear', image: unsplash('1519689680058-324335c77eba', 600, 750), offer: 'Min 50% off' },
  { title: "Men's Celebration Wear", href: '/c/men-ethnicwear', image: unsplash('1618886614638-80e3c103d31a', 600, 750), offer: 'Starting at ₹1899' },
  { title: 'Mirror Work', href: '/c/women-indianwear', image: unsplash('1617627143750-d86bc21e42bb', 600, 750), offer: 'Min 35% off' },
  { title: 'Batuas & Potlis', href: '/c/women-bags', image: unsplash('1608234808654-2a8875faa7fd', 600, 750), offer: 'Starting at ₹599' },
];

/* ------------------------------------------------------------- seo accordions */

export const SEO_BLOCKS = [
  {
    title: 'Gadgets & Tech',
    body: 'Cameras, audio, wearables and power, curated for people who want tools that look like tools. Every item is stress tested for thirty days before it is listed, and none of it glows for decoration. Shop gadgets & tech at REFLECT.',
    links: [
      { label: 'Cameras', href: '/gadgets-tech/cameras' },
      { label: 'Smartwatches', href: '/gadgets-tech/smartwatches' },
      { label: 'Headphones', href: '/gadgets-tech/headphones' },
    ],
  },
  {
    title: 'Home Decor',
    body: 'Bedding, lighting, wall art and serveware in a palette that never fights. Materials chosen for how they age rather than how they photograph on day one. Refresh a room without redecorating it.',
    links: [
      { label: 'Decor', href: '/home-living/decor' },
      { label: 'Wall Decor', href: '/home-living/wall-decor' },
      { label: 'Lighting', href: '/home-living/lighting' },
    ],
  },
  {
    title: 'Luxe',
    body: 'A strict edit of hand-finished tailoring, precious hardware and fabrics with a story. If a piece will not last a decade, it does not enter the REFLECT Luxe floor.',
    links: [
      { label: 'Luxe Indian Wear', href: '/luxe/luxe-indian-wear' },
      { label: 'Luxe Jewellery', href: '/luxe/luxe-jewellery' },
      { label: 'Luxe Watches', href: '/luxe/luxe-watches' },
    ],
  },
  {
    title: 'Hidden Gems',
    body: 'Small labels with devoted followings, stocked before anyone else. Independent designers, family-run ateliers and the occasional cult sneaker brand. REFLECT hidden gems is where the good stuff hides.',
    links: [
      { label: 'Shop Hidden Gems', href: '/hidden-gems' },
      { label: 'Brand A–Z', href: '/brands' },
      { label: 'Sustainability', href: '/sustainability' },
    ],
  },
  {
    title: 'Style Inspiration',
    body: 'Editorial, not advertising. Lookbooks, size guides, fabric explainers and outfit builds that are shot on real people in real rooms. Read the REFLECT style files before you spend a rupee.',
    links: [
      { label: 'Style Files', href: '/style-files' },
      { label: 'REVOLVE Edit', href: '/revolve' },
      { label: 'Fit Zone', href: '/fit-zone' },
    ],
  },
  {
    title: 'Sustainability',
    body: 'Responsible Collection pieces are made from certified organic or recycled fibres, in factories we have visited. Traceability is on the product page, not buried in a report.',
    links: [
      { label: 'Responsible Collection', href: '/sustainability' },
      { label: 'Materials', href: '/sustainability' },
      { label: 'Responsible Disclosure', href: '/responsible-disclosure' },
    ],
  },
];