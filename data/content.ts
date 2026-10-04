export interface InfoSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface InfoPageContent {
  slug: string;
  eyebrow: string;
  title: string;
  intro: string;
  heroImage: string;
  updated?: string;
  sections: InfoSection[];
  faq?: { q: string; a: string }[];
}

export const INFO_PAGES: InfoPageContent[] = [
  {
    slug: 'about-us',
    eyebrow: 'Our story',
    title: 'About REFLECT',
    intro:
      'REFLECT is an online fashion store built around one idea: fewer, better pieces, shown honestly. Everything here is monochrome on purpose — so the clothes decide, not the graphics.',
    heroImage: '1441986300917-64674bd600d8',
    sections: [
      {
        heading: 'What we sell',
        paragraphs: [
          'We stock 30+ labels across womenswear, menswear, kids, home & living, luxe and gadgets. The mix is deliberately narrow: labels that cut well, price fairly and ship reliably.',
          'We do not sell everything. If a piece does not survive a year of wear, it does not go on the site.',
        ],
      },
      {
        heading: 'How the store works',
        paragraphs: [
          'Search, filter, add to bag, check out. No account is required to order, and nothing asks for a card until you are on the payment step.',
          'Your bag and wishlist live in your browser, so they survive a refresh without an account.',
        ],
      },
      {
        heading: 'Pricing',
        paragraphs: [
          'Every price on REFLECT is the price you pay. Discounts are applied at the cart level and shown before payment, never after.',
        ],
        bullets: [
          'Free shipping on orders above ₹1499',
          'Flat ₹99 shipping below that',
          '14-day returns on unworn pieces with tags intact',
          'Coupon REFLECT10 for 10% off, applied in the bag',
        ],
      },
    ],
  },
  {
    slug: 'careers',
    eyebrow: 'Work with us',
    title: 'Careers at REFLECT',
    intro:
      'We are a small, remote-first team of designers, merchandisers, engineers and writers. If you care about the difference between good and nearly-good, we would like to hear from you.',
    heroImage: '1521737711867-e3b97375f902',
    sections: [
      {
        heading: 'Open roles',
        paragraphs: ['We hire slowly and pay at the top of the market for the role. Current openings:'],
        bullets: [
          'Senior Frontend Engineer — Next.js, design systems (Remote, India)',
          'Product Designer — editorial layouts, motion (Remote, India)',
          'Merchandiser — womenswear & luxe (Mumbai)',
          'Content Writer — product copy and SEO (Remote, India)',
        ],
      },
      {
        heading: 'How we work',
        paragraphs: [
          'Two-week sprints, written proposals over meetings, and a hard rule that nobody ships a UI change without seeing it on a real phone first.',
          'We keep a small async culture: decisions in writing, summaries in the shared doc, meetings only when they genuinely need to be live.',
        ],
      },
      {
        heading: 'Applying',
        paragraphs: [
          'Send a short note about something you built and why it mattered. No cover letter templates, no timed exercises.',
          'Write to careers@reflect.example with the role title in the subject line.',
        ],
      },
    ],
  },
  {
    slug: 'press',
    eyebrow: 'Media',
    title: 'Press & Coverage',
    intro:
      'REFLECT has been written about in a handful of places. We keep this page short and only list coverage we have actually seen.',
    heroImage: '1504711434969-e33886168f5c',
    sections: [
      {
        heading: 'Recent coverage',
        paragraphs: ['2025 — "The stores betting everything on monochrome" (retail weekly feature)'],
        bullets: [
          'Monochrome, done properly — apparel brief, September 2025',
          'Why small catalogues are winning online — commerce journal, June 2025',
          'The case for slower fashion retail — design quarterly, March 2025',
        ],
      },
      {
        heading: 'Brand assets',
        paragraphs: [
          'Logos, wordmarks and campaign imagery are available on request. Email press@reflect.example and we will send the pack within a day.',
        ],
      },
      {
        heading: 'Getting in touch',
        paragraphs: [
          'For interviews, comment or correction requests, write to press@reflect.example. We answer press mail within two working days.',
        ],
      },
    ],
  },
  {
    slug: 'shipping-returns',
    eyebrow: 'Policies',
    title: 'Shipping & Returns',
    intro:
      'Free shipping above ₹1499. Returns are free within 14 days. No forms beyond the ones on this page.',
    heroImage: '1586528116311-ad8dd3c8310d',
    updated: 'Last updated: 1 September 2025',
    sections: [
      {
        heading: 'Shipping',
        paragraphs: [
          'Orders dispatch within 24 hours on working days. Standard delivery takes 3–6 working days depending on pincode.',
        ],
        bullets: [
          'Free standard shipping above ₹1499',
          'Flat ₹99 standard shipping below ₹1499',
          'Metro cities usually receive in 3 days',
          'Cash on delivery available on orders up to ₹15000',
        ],
      },
      {
        heading: 'Returns',
        paragraphs: [
          'Every order can be returned within 14 days of delivery. Pieces must be unworn, unwashed and have their tags attached.',
          'Start a return from your account, or write to help@reflect.example with your order number and we will arrange a pickup.',
        ],
      },
      {
        heading: 'Refunds',
        paragraphs: [
          'Refunds are issued to the original payment method within 5–7 business days of the pickup being scanned.',
          'For cash on delivery orders, refunds are transferred back to your bank account via NEFT. Bank charges occasionally apply and are the customer’s responsibility.',
        ],
      },
      {
        heading: 'Exchanges',
        paragraphs: [
          'The fastest exchange is return plus reorder. If your size is out of stock, hold the item and we will ship the replacement as soon as it lands.',
        ],
      },
    ],
    faq: [
      {
        q: 'Do you deliver to every pincode?',
        a: 'We deliver to all serviceable pincodes in India. Enter your pincode on any product page for an estimate.',
      },
      {
        q: 'Can I return part of an order?',
        a: 'Yes. Return individual items from the same order as long as each one is in resale condition.',
      },
      {
        q: 'How long does a refund take?',
        a: '5–7 business days after the pickup is scanned, depending on your bank.',
      },
    ],
  },
  {
    slug: 'help-center',
    eyebrow: 'Support',
    title: 'Help Centre',
    intro:
      'Orders, returns, sizing and everything else. If the answer is not here, write to help@reflect.example — a human replies within one working day.',
    heroImage: '1521791136064-7986c2920216',
    sections: [
      {
        heading: 'Orders & payments',
        paragraphs: ['The most common questions, answered flatly.'],
        bullets: [
          'UPI, cards and cash on delivery are all accepted',
          'Coupon REFLECT10 takes 10% off in the bag',
          'Orders are confirmed by SMS and email within a few minutes',
          'You can change or cancel an order within 12 hours of placing it',
        ],
      },
      {
        heading: 'Sizing & fit',
        paragraphs: [
          'Every product page carries a fit note and a size chart. Between two sizes? Size up for outerwear and denim, stay true for knits and shirts.',
          'Wrong size delivered? That is on us. Initiate a return and we will ship the correct size before the pickup arrives.',
        ],
      },
      {
        heading: 'Account & data',
        paragraphs: [
          'REFLECT stores your bag, wishlist and addresses in your own browser. Nothing is sent to a server in this demo build.',
          'Clear your browser storage to reset the store completely.',
        ],
      },
      {
        heading: 'Contact',
        paragraphs: [
          'Email help@reflect.example, or use the chat bubble in the footer. Support hours are 10am–7pm IST, Monday to Saturday.',
        ],
      },
    ],
    faq: [
      { q: 'Where is my order?', a: 'Tracking is emailed as soon as the parcel is scanned by the courier. It usually appears within 12 hours of ordering.' },
      { q: 'Can I use two coupons?', a: 'No — one coupon per order. The best eligible code is applied to your bag total.' },
      { q: 'Do you restock sold-out sizes?', a: 'Usually within three weeks. Add the piece to your wishlist and we will flag it when it returns.' },
      { q: 'Is cash on delivery available?', a: 'Yes, on orders up to ₹15000. Larger orders are prepaid only.' },
      { q: 'How do I cancel an order?', a: 'Email help@reflect.example with your order number within 12 hours of ordering.' },
    ],
  },
  {
    slug: 'terms',
    eyebrow: 'Legal',
    title: 'Terms & Conditions',
    intro:
      'The small print, written to be read. This is a demonstration storefront, so nothing here creates a real contract — the structure is what matters.',
    heroImage: '1450101499163-c8848c66ca85',
    updated: 'Last updated: 1 September 2025',
    sections: [
      {
        heading: 'Using this site',
        paragraphs: [
          'By browsing REFLECT you agree to use the site for personal, non-commercial purposes and to avoid anything that interferes with its operation.',
        ],
      },
      {
        heading: 'Products and pricing',
        paragraphs: [
          'Prices are shown in Indian Rupees and include applicable taxes. We may correct errors, update prices and discontinue products at any time without notice.',
          'Product photography is representative. Minor variations in colour and texture are expected between screens and physical goods.',
        ],
      },
      {
        heading: 'Orders and acceptance',
        paragraphs: [
          'An order is an offer to buy. A contract forms only when we confirm dispatch. We may cancel and fully refund an order if the item is mispriced, unavailable or suspected fraud.',
        ],
      },
      {
        heading: 'Intellectual property',
        paragraphs: [
          'The REFLECT name, wordmark, photography and site code belong to the company. Personal, non-commercial use of imagery is fine.',
        ],
      },
      {
        heading: 'Limitation of liability',
        paragraphs: [
          'To the extent permitted by law, REFLECT is not liable for indirect or consequential losses arising from use of this site.',
        ],
      },
      {
        heading: 'Governing law',
        paragraphs: [
          'These terms are governed by the laws of India. Disputes are subject to the exclusive jurisdiction of the courts in Mumbai.',
        ],
      },
    ],
  },
  {
    slug: 'privacy',
    eyebrow: 'Legal',
    title: 'Privacy Policy',
    intro:
      'We collect as little as possible. In this demo build, cart, wishlist and account data never leave your browser at all.',
    heroImage: '1563013544-824ae1b704d3',
    updated: 'Last updated: 1 September 2025',
    sections: [
      {
        heading: 'What we collect',
        paragraphs: [
          'In a live store, that means your name, contact details, delivery address and order history — the minimum needed to get a parcel to you.',
          'In this demonstration build, all of that lives in your browser’s local storage and is never transmitted.',
        ],
        bullets: [
          'Browser storage: bag, wishlist, mock sign-in, saved addresses',
          'No third-party trackers or advertising pixels',
          'No sale of personal data, ever',
        ],
      },
      {
        heading: 'How we use it',
        paragraphs: [
          'To process orders, handle returns, prevent fraud and — only if you opt in — send you restock alerts or sale notices.',
        ],
      },
      {
        heading: 'Your rights',
        paragraphs: [
          'You can request a copy of your data, correct it, or ask us to delete it entirely. In this build, clearing site data removes everything immediately.',
        ],
      },
      {
        heading: 'Cookies',
        paragraphs: [
          'We use strictly necessary storage to keep your bag between visits. No advertising or cross-site tracking cookies are set.',
        ],
      },
      {
        heading: 'Contact',
        paragraphs: ['Questions about privacy go to privacy@reflect.example.'],
      },
    ],
  },
  {
    slug: 'responsible-disclosure',
    eyebrow: 'Security',
    title: 'Responsible Disclosure',
    intro:
      'If you find a security issue, we want to hear about it and we will not pursue legal action for good-faith research.',
    heroImage: '1516321318423-f06f85e504b3',
    sections: [
      {
        heading: 'What to report',
        paragraphs: [
          'Authentication bypass, payment data exposure, injection flaws and anything that lets another person read or change data that is not theirs.',
        ],
      },
      {
        heading: 'How to report',
        paragraphs: [
          'Email security@reflect.example with reproduction steps, affected routes and the impact you observed. Please do not test against live customer accounts.',
        ],
      },
      {
        heading: 'What we do',
        paragraphs: [
          'We acknowledge reports within 24 hours, keep you updated while we fix, and credit you publicly once a patch ships — unless you would rather stay anonymous.',
        ],
      },
      {
        heading: 'Safe harbour',
        paragraphs: [
          'Good-faith research that avoids privacy violations, data destruction and service disruption is authorised by this policy.',
        ],
      },
    ],
  },
  {
    slug: 'sell-on-reflect',
    eyebrow: 'Sell with us',
    title: 'Sell on REFLECT',
    intro:
      'A curated marketplace for brands and independent labels. If your product fits a monochrome wardrobe, we want to look at it.',
    heroImage: '1556742049-0cfed4f6a45d',
    sections: [
      {
        heading: 'What we look for',
        paragraphs: ['The bar is quality, not scale.'],
        bullets: [
          'Consistent sizing charts and honest measurements',
          'Photography on plain backgrounds, daylight preferred',
          'Reliable stock with a stated lead time',
          'A wholesale margin that survives a discount season',
        ],
      },
      {
        heading: 'How it works',
        paragraphs: [
          'You send a line sheet and 12–20 product images. We review within 10 working days and come back with a decision, a proposed margin and an onboarding plan.',
          'Once live, your products appear in the same filters, search and PLPs as everything else on the site — no separate storefront to maintain.',
        ],
      },
      {
        heading: 'Commercials',
        paragraphs: [
          'Consignment or wholesale, your choice. Payouts are weekly. Returns are handled by the customer and settled on the same cycle as sales.',
        ],
      },
      {
        heading: 'Apply',
        paragraphs: ['Send your line sheet to sell@reflect.example with “Brand line sheet” in the subject.'],
      },
    ],
  },
];

export const INFO_PAGE_MAP = Object.fromEntries(INFO_PAGES.map((page) => [page.slug, page]));