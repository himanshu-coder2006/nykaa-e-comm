export interface CuratedPage {
  slug: string;
  route: string;
  eyebrow: string;
  title: string;
  intro: string;
  heroImage: string;
  /** plp slugs used to source products */
  plps: string[];
  highlights: { title: string; body: string; image: string }[];
  seoBody: { heading: string; paragraphs: string[] }[];
}

export const CURATED_PAGES: CuratedPage[] = [
  {
    slug: 'hidden-gems',
    route: '/hidden-gems',
    eyebrow: 'Curated',
    title: 'Hidden Gems',
    intro:
      'Labels we stock in small quantities because the makers would never make more. Understated, well cut, and unlikely to be in your neighbourhood mall.',
    heroImage: '1445205170230-053b83016050',
    plps: ['women-westernwear', 'men-ethnicwear', 'luxe-ethnicwear', 'women-jewellery'],
    highlights: [
      {
        title: 'Small-batch denim',
        body: 'Japanese mills, low production runs, heavy fades from day one.',
        image: '1542272604-787c3835535d',
      },
      {
        title: 'Handloom cotton',
        body: 'Khadi and handwoven cotton from mills that still weave to order.',
        image: '1610030469983-98e550d6193c',
      },
      {
        title: 'Quiet jewellery',
        body: 'Recycled silver and freshwater pearls, designed to layer.',
        image: '1611652022419-a9419f74343d',
      },
    ],
    seoBody: [
      {
        heading: 'What counts as a hidden gem',
        paragraphs: [
          'A hidden gem at REFLECT is a label that designs well, produces in limited quantities, and does not advertise. These pieces rarely sit on discount cycles because there are not enough units to run one.',
          'The trade-off is availability. When a run sells out, it often does not come back, so we list the remaining pieces honestly rather than promising a restock.',
        ],
      },
      {
        heading: 'How we choose them',
        paragraphs: [
          'We sample every hidden-gem label in person before listing it. If a stitch straightens after one wash, or a size chart disagrees with the sample, the label does not go up.',
          'Prices are set at what the maker charges, not what the market will bear. That keeps the value obvious.',
        ],
      },
    ],
  },
  {
    slug: 'global-store',
    route: '/global-store',
    eyebrow: 'Worldwide',
    title: 'Global Store',
    intro:
      'International labels shipping to India: Japanese workwear, Portuguese knitwear, Italian leather, Korean denim. Duties calculated at checkout, no surprises later.',
    heroImage: '1605518216938-7c31b7b14ad0',
    plps: ['men-topwear', 'women-westernwear', 'men-footwear', 'luxe-watches'],
    highlights: [
      {
        title: 'Osaka & Kyoto',
        body: 'Workwear and denim from Japanese mills, cut generously.',
        image: '1552374196-c4e7ffc6e126',
      },
      {
        title: 'Porto',
        body: 'Merino and cotton knitwear, mostly in grey and black.',
        image: '1610652492500-ded49ceeb378',
      },
      {
        title: 'Seoul',
        body: 'Relaxed denim and technical outerwear with a clean finish.',
        image: '1542272604-787c3835535d',
      },
    ],
    seoBody: [
      {
        heading: 'Shipping and duties',
        paragraphs: [
          'Global Store orders ship from the label’s home country and typically arrive in 7–12 working days. Import duty is calculated at checkout and shown in the price breakdown before payment.',
          'There are no courier surprises on delivery — the amount you approve is the amount charged.',
        ],
      },
      {
        heading: 'Returns on global orders',
        paragraphs: [
          'Global Store pieces can be returned to our Indian warehouse rather than the country of origin, which keeps return shipping affordable. Refunds land in 7–10 business days after the piece reaches us.',
        ],
      },
    ],
  },
  {
    slug: 'revolve',
    route: '/revolve',
    eyebrow: 'Fit-first',
    title: 'The Fit Guide',
    intro:
      'Sizing is where most online returns start. Here is what our fit notes actually mean, in plain language, before you buy.',
    heroImage: '1441984904996-e0b6ba687e04',
    plps: ['women-westernwear', 'men-topwear', 'women-jeans', 'men-jeans'],
    highlights: [
      {
        title: 'True to size',
        body: 'Fits your usual measurements. Buy your normal size.',
        image: '1487222477894-8943e31ef7b2',
      },
      {
        title: 'Oversized',
        body: 'Room for two extra sizes. Take your normal size for the intended drop shoulder.',
        image: '1515886657613-9f3515b0c78f',
      },
      {
        title: 'Skinny & cropped',
        body: 'Cut close or short. Size up once if you are between sizes.',
        image: '1541099649105-f69ad21f3246',
      },
    ],
    seoBody: [
      {
        heading: 'Read the fit note, not just the size',
        paragraphs: [
          'Every REFLECT product carries one of five fit labels — Skinny, Slim, Regular, Relaxed or Oversized — plus a note on how it compares to your usual size. Those two together predict the fit better than the number on the tag.',
          'Measurements on the product page are of the garment itself, not the body. Lay a piece you already own flat, compare, and you have your answer.',
        ],
      },
      {
        heading: 'Between two sizes?',
        paragraphs: [
          'Size up for outerwear, denim and knitwear that will not relax further. Size down for tailoring, shirts and anything meant to sit close to the body.',
          'If you are still unsure, order both sizes. Returns are free, and keeping one is cheaper than guessing wrong twice.',
        ],
      },
    ],
  },
  {
    slug: 'fit-zone',
    route: '/fit-zone',
    eyebrow: 'Fit-first',
    title: 'Fit Zone',
    intro:
      'A fit-first edit: pieces graded true, photographed on real bodies, and labelled with the exact measurements of the garment.',
    heroImage: '1445205170230-053b83016050',
    plps: ['women-jeans', 'men-shirts', 'women-tshirts', 'men-trousers'],
    highlights: [
      {
        title: 'True-to-size denim',
        body: 'Graded on the body, not scaled from a pattern.',
        image: '1542272604-787c3835535d',
      },
      {
        title: 'Structured shoulders',
        body: 'Tailoring that holds its line after a full day.',
        image: '1591047139829-d91aecb6caea',
      },
      {
        title: 'Second-skin knits',
        body: 'Stretch rib and modal that move with you.',
        image: '1434389677669-e08b4cac3105',
      },
    ],
    seoBody: [
      {
        heading: 'What Fit Zone means',
        paragraphs: [
          'Every product in Fit Zone has been checked against three body measurements rather than a size letter: chest or waist, hip, and garment length. If it does not match, it does not appear here.',
          'Fit Zone also excludes anything with an unusual amount of stretch or drape, because those change the fit more than the label suggests.',
        ],
      },
    ],
  },
  {
    slug: 'navratri-edit',
    route: '/navratri-edit',
    eyebrow: 'Festive',
    title: 'Navratri Edit',
    intro:
      'Nine nights, nine looks. Mirror work, gota, chikankari and sequins in a monochrome palette that survives a full garba floor.',
    heroImage: '1519741497674-611481863552',
    plps: ['luxe-ethnicwear', 'women-indianwear', 'women-jewellery', 'women-footwear'],
    highlights: [
      {
        title: 'Gota & mirror work',
        body: 'Chanderi and silk with hand-set mirror work, all in silver.',
        image: '1610030469983-98e550d6193c',
      },
      {
        title: 'Chikankari whites',
        body: 'Lucknowi embroidery on cotton and mul, made for long nights.',
        image: '1519225421980-715cb0215aed',
      },
      {
        title: 'Silver jhumkas',
        body: 'Oxidised silver that reads festive without shouting.',
        image: '1611652022419-a9419f74343d',
      },
    ],
    seoBody: [
      {
        heading: 'Nine nights of monochrome',
        paragraphs: [
          'Navratri at REFLECT is built in silver, ivory and black rather than the usual multi-colour palette. Silver embroidery photographs beautifully at night under garba lighting, and black bottoms keep the look wearable on day nine.',
          'Start with one embroidered piece and build around it — a chikankari kurta with a mirror-work lehenga, or a gota saree with a plain black blouse.',
        ],
      },
      {
        heading: 'Order timeline',
        paragraphs: [
          'Festive edit pieces are limited runs. Anything you want for a specific night should be ordered at least a week ahead, and we recommend two weeks for tailoring-heavy pieces.',
        ],
      },
    ],
  },
  {
    slug: 'style-files',
    route: '/style-files',
    eyebrow: 'Lookbook',
    title: 'Style Files',
    intro:
      'Nine looks, shot on location, with every piece linked so you can shop the outfit in one tap.',
    heroImage: '1483985988355-763728e1935b',
    plps: ['women-westernwear', 'men-ethnicwear', 'women-accessories', 'men-watches'],
    highlights: [
      { title: 'Look 01 — The Sharp Suit', body: 'Single-breasted blazer, rib tank, wide trouser.', image: '1591047139829-d91aecb6caea' },
      { title: 'Look 02 — Off Duty', body: 'Oversized tee, straight denim, canvas sneaker.', image: '1605518216938-7c31b7b14ad0' },
      { title: 'Look 03 — Evening', body: 'Slip dress with a structured blazer over the top.', image: '1483985988355-763728e1935b' },
      { title: 'Look 04 — Monochrome Layering', body: 'Three greys, one black, zero logos.', image: '1515886657613-9f3515b0c78f' },
    ],
    seoBody: [
      {
        heading: 'How to shop a look',
        paragraphs: [
          'Each style file lists every piece in the photograph with its size and price. Add the whole look to the bag and we keep the sizing consistent across the pieces where that is possible.',
        ],
      },
    ],
  },
  {
    slug: 'sustainability',
    route: '/sustainability',
    eyebrow: 'Materials',
    title: 'Sustainability',
    intro:
      'No slogans. Here is what we actually do about materials, packaging and how long a piece is expected to last.',
    heroImage: '1497250681960-ef046c08a56e',
    plps: ['home-living', 'luxe-ethnicwear', 'women-tshirts', 'men-trousers'],
    highlights: [
      { title: 'Materials', body: 'Cotton, linen and recycled synthetics that survive repeated washing.', image: '1605518216938-7c31b7b14ad0' },
      { title: 'Packaging', body: 'Plastic-free poly mailers, recycled paper inserts, no foam.', image: '1607083206968-13611e3d76db' },
      { title: 'Durability', body: 'Free first-year repairs on eligible seams.', image: '1512436991641-6745cdb1723f' },
    ],
    seoBody: [
      {
        heading: 'Less, but better made',
        paragraphs: [
          'We list roughly 30 labels instead of 3,000. A narrow catalogue lets us visit every factory partner once a year, check the sewing quality in person, and drop labels that cut corners.',
          'It also means fewer markdowns. When a piece sells through, it sells through — we do not manufacture urgency with deep discounts that end up in landfill.',
        ],
      },
      {
        heading: 'Repairs over replacement',
        paragraphs: [
          'Seams, buttons and zips on eligible pieces are repaired free for the first year. Send the piece back and we will fix it rather than sell you a new one.',
        ],
      },
    ],
  },
];

export const CURATED_PAGE_MAP = Object.fromEntries(CURATED_PAGES.map((page) => [page.slug, page]));

/** Discount bands used by /sale */
export const SALE_TIERS = [
  { label: '40% and above', min: 40, blurb: 'Last-season colourways and end-of-line cuts.' },
  { label: '30% to 40%', min: 30, blurb: 'Archive pieces and overstocked sizes.' },
  { label: '20% to 30%', min: 20, blurb: 'Regularly discounted styles, permanent sale shelf.' },
  { label: 'Flat 20% off', min: 20, cap: 20, blurb: 'Everything else in the sale with code REFLECT10.' },
];