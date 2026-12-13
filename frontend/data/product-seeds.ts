/**
 * Product seed table.
 * Key   = /c/[category] product-listing slug (see data/categories.ts)
 * Value = [product name, brand, selling price in INR]
 *
 * `lib/catalog.ts` expands these rows into full Product objects, assigning
 * sizes, colourways, imagery, ratings and copy deterministically so the
 * storefront always renders identical markup on server and client.
 */

export type Seed = [name: string, brand: string, price: number];

export const CATALOG: Record<string, Seed[]> = {
  /* ---------------------------------------------------------------- women */
  'women-westernwear': [
    ['Oversized Wool Blend Blazer', 'Vero Moda', 4299],
    ['Ribbed Column Midi Dress', 'W', 2899],
    ['Boxy Cotton Poplin Shirt', 'ONLY', 1899],
    ['Pleated Wide Leg Trousers', 'NYKD', 2199],
    ['Sculpted Satin Slip Dress', 'Twenty Dresses', 3499],
    ['Cropped Utility Jacket', 'Cider', 3799],
    ['Oversized Colour Block Coat', 'Mixt', 5499],
    ['Boxy Denim Jacket', 'IYKYK', 3999],
  ],
  'women-indianwear': [
    ['Hand Embroidered Anarkali Kurta', 'Libas', 4799],
    ['Bandhani Print Sharara Set', 'Biba', 3899],
    ['Georgette Straight Saree', 'Twenty Dresses', 4299],
    ['Silk Blend Nehru Jacket', 'W', 2999],
    ['Mirror Work Ghagra Choli', 'Gajra Gang', 6499],
    ['Chikankari Cotton Kurta Set', 'Azai', 3199],
    ['Temple Border Saree', 'Mixt', 4799],
    ['Bandhani Cropped Kurta', 'IYKYK', 2299],
  ],
  'women-footwear': [
    ['Pointed Toe Block Heel Pumps', 'Carlton London', 4499],
    ['Chunky Leather Chelsea Boots', 'Skechers', 5999],
    ['Minimal Court Sneakers', 'Nike', 4999],
    ['Sculpted Heeled Sandals', 'Autumnlane', 2799],
    ['Woven Leather Mules', 'Accessorize London', 2299],
  ],
  'women-bags': [
    ['Structured Tote in Vegan Leather', 'Accessorize London', 3499],
    ['Quilted Crossbody with Chain', 'Vero Moda', 2899],
    ['Soft Lambskin Shoulder Bag', 'Cider', 4299],
    ['Canvas Weekender Duffel', 'Caron', 3799],
    ['Mini Sling in Vegan Leather', 'NYKD', 1499],
  ],
  'women-jewellery': [
    ['Sculptural Chain Necklace', 'Nyri', 1899],
    ['Everyday Gold Hoop Earrings', 'Caron', 999],
    ['Tennis Bracelet in Sterling', 'Nyri', 2499],
    ['Minimal Signet Ring', 'Caron', 799],
    ['Pearl Drop Earrings', 'Nyri', 1299],
  ],
  'women-lingerie': [
    ['Seamless Sculpting Bra', 'Forever New', 1999],
    ['Second Skin Bralette', 'Forever New', 1299],
    ['Lace Trim Bodysuit', 'Vero Moda', 1699],
    ['Full Coverage Push Up Bra', 'NYKD', 1499],
    ['Modal Brief Pack of 3', 'Forever New', 1099],
  ],
  'women-sportswear': [
    ['High Waist Training Leggings', 'Nike', 2499],
    ['Dry Fit Running Tee', 'Puma', 1499],
    ['Seamless Sports Bra', 'Nike', 1199],
    ['Cropped Zip Through Jacket', 'Puma', 2999],
    ['Quick Dry Tennis Skirt', 'Puma', 1599],
  ],
  'women-sleep-lounge': [
    ['Modal Pyjama Set with Piping', 'Forever New', 2299],
    ['Cashmere Blend Lounge Set', 'Caron', 3499],
    ['Soft Cotton Nightdress', 'Libas', 1699],
    ['Ribbed Lounge Trousers', 'Forever New', 1499],
  ],
  'women-watches': [
    ['Minimal Steel Mesh Watch', 'Caron', 3499],
    ['Leather Strap Dress Watch', 'Carlton London', 4299],
    ['Round Dial Quartz Watch', 'Nyri', 1999],
  ],
  'women-accessories': [
    ['Acetate Cat Eye Sunglasses', 'Accessorize London', 1999],
    ['Silk Twill Twscarf', 'Libas', 1499],
    ['Wide Leather Belt', 'Accessorize London', 899],
    ['Structured Wool Cap', 'Autumnlane', 1199],
    ['Canvas Bucket Hat', 'Fablestreet', 799],
  ],

  /* ------------------------------------------------------------------ men */
  'men-topwear': [
    ['Heavyweight Cotton Box Tee', 'Cider', 1299],
    ['Oxford Button Down Shirt', 'U.S. Polo Assn.', 1899],
    ['Brushed Fleece Hoodie', 'W', 2499],
    ['Linen Camp Collar Shirt', 'U.S. Polo Assn.', 1699],
    ['Structured Overshirt in Twill', 'Autumnlane', 2799],
    ['Merino Half Button Knit', 'Caron', 3299],
  ],
  'men-bottomwear': [
    ['Slim Fit Stretch Jeans', 'Cider', 2999],
    ['Tapered Cotton Chinos', 'U.S. Polo Assn.', 2299],
    ['Wide Leg Denim', 'Autumnlane', 2599],
    ['Ripstop Cargo Trousers', 'H&M', 1999],
    ['Loopback Lounge Joggers', 'Puma', 1499],
    ['Pleated Wide Trousers', 'H&M', 2199],
  ],
  'men-ethnicwear': [
    ['Raw Silk Nehru Jacket', 'RSVP', 6999],
    ['Hand Embroidered Kurta Set', 'Biba', 3999],
    ['Bandhgala Wedding Sherwani', 'RSVP', 12999],
    ['Pathani Suit with Mandarin Collar', 'Biba', 3499],
  ],
  'men-footwear': [
    ['Retro Leather Court Sneakers', 'Nike', 5999],
    ['Running Foam Sneakers', 'Puma', 4499],
    ['Derby Cap Toe Formal Shoe', 'Carlton London', 5299],
    ['Chunky Leather Boot', 'Skechers', 6999],
    ['Minimal Leather Slippers', 'Autumnlane', 1299],
  ],
  'men-accessories': [
    ['Full Grain Leather Belt', 'Carlton London', 2299],
    ['Structured Baseball Cap', 'U.S. Polo Assn.', 799],
    ['Compact Leather Wallet', 'Carlton London', 1499],
    ['Polarised Aviator Sunglasses', 'Accessorize London', 1999],
    ['Knit Beanie', 'H&M', 599],
  ],
  'men-innerwear-sleepwear': [
    ['Combed Cotton Briefs 3 Pack', 'H&M', 899],
    ['Modal Sleep Tee', 'Caron', 1099],
    ['Ribbed Thermal Top', 'U.S. Polo Assn.', 799],
    ['Boxer Briefs 5 Pack', 'Puma', 1299],
  ],
  'men-watches': [
    ['Automatic Matte Dial Watch', 'Caron', 8999],
    ['Leather Strap Field Watch', 'Carlton London', 6499],
    ['Steel Bracelet Chronograph', 'Nyri', 7499],
  ],
  'men-bags': [
    ['Roll Top Backpack 22L', 'Puma', 2799],
    ['Slim Laptop Sleeve 14"', 'H&M', 1499],
    ['Canvas Duffle Bag', 'H&M', 2299],
    ['Crossbody Tech Sling', 'Autumnlane', 1699],
  ],
  'men-athleisure': [
    ['Technical Zip Track Jacket', 'Puma', 3499],
    ['Sweat Wicking Training Tee', 'Nike', 1799],
    ['Fleece Knit Lounge Pant', 'Puma', 1999],
    ['Lightweight Puffer Vest', 'Nike', 4299],
  ],
  'men-sports-fitness': [
    ['Lifting Grip Training Gloves', 'Nike', 1299],
    ['Gym Duffel 35L', 'Puma', 2499],
    ['Performance Running Singlet', 'Puma', 999],
    ['Yoga Mat with Strap', 'H&M', 1499],
  ],

  /* ----------------------------------------------------------------- kids */
  'kids-indianwear': [
    ['Embroidered Kurta with Churidar', 'Biba', 1899],
    ['Festive Lehenga Choli Set', 'Pipa Bella', 3499],
    ['Printed Cotton Kurta Set', 'Biba', 1599],
    ['Gota Patti Nehru Kurta', 'Gajra Gang', 2799],
  ],
  'kids-westernwear': [
    ['Play Proof Cotton Dungarees', 'H&M', 1299],
    ['Striped Long Sleeve Tee', 'H&M', 699],
    ['Denim Jacket with Patches', 'Caron', 1699],
    ['Party Shirt with Bow Detail', 'Pipa Bella', 1899],
  ],
  'kids-footwear': [
    ['Velcro Sneakers for Everyday', 'Skechers', 1999],
    ['Canvas School Shoes', 'Caron', 1499],
    ['Leather Sandals with Straps', 'Pipa Bella', 1299],
    ['Lightweight Running Shoes', 'Nike', 2299],
  ],
  'kids-jewellery': [
    ['Surgical Steel Studs', 'Nyri', 699],
    ['Lucky Charm Bracelet', 'Nyri', 899],
    ['Name Initial Pendant', 'Nyri', 799],
  ],
  'kids-feeding': [
    ['BPA Free Feeding Bottles', 'Gloot', 999],
    ['Soft Silicone Weaning Spoon', 'Gloot', 399],
    ['Steriliser with Dry Heat', 'Gloot', 2999],
  ],
  'kids-sportswear': [
    ['Breathable Play Jersey', 'Puma', 899],
    ['Stretch Training Shorts', 'Nike', 799],
    ['Kids Footless Sports Set', 'Puma', 1199],
  ],
  'kids-sleepwear': [
    ['Printed Pyjama Set', 'Caron', 899],
    ['Cotton Night Suit', 'H&M', 799],
    ['Fleece Winter Sleep Set', 'Caron', 1299],
  ],
  'kids-accessories': [
    ['Cotton Baseball Cap', 'Caron', 499],
    ['Neon Grip Socks 6 Pack', 'H&M', 599],
    ['Mini Backpack with Patches', 'Caron', 999],
    ['Ribbed Hair Band Set', 'Caron', 299],
  ],
  'kids-toys-games': [
    ['Hand Painted Wooden Blocks', 'Kica', 1899],
    ['Screen Free Marble Run', 'Gloot', 2299],
    ['Interlocking Building Bricks', 'Kica', 1499],
    ['Collectible Figurine Set', 'Gloot', 999],
    ['Wooden Shape Stacker', 'Kica', 1199],
  ],
  'kids-innerwear': [
    ['Soft Cotton Vests 3 Pack', 'H&M', 599],
    ['Print Briefs 5 Pack', 'H&M', 799],
    ['Ribbed Bodysuit 2 Pack', 'Caron', 899],
  ],

  /* ----------------------------------------------------------- home living */
  'home-bedding': [
    ['Stonewashed Percale Sheet Set', 'Twig & Twine', 4299],
    ['Heavyweight Cotton Duvet Cover', 'Twig & Twine', 5499],
    ['Chunky Knit Throw Blanket', 'Twig & Twine', 2899],
    ['Linen Blend Pillowcase Pair', 'Twig & Twine', 1299],
  ],
  'home-decor': [
    ['Matte Stoneware Vase', 'Twig & Twine', 1499],
    ['Brass Tone Table Mirror', 'Nyri', 2499],
    ['Hand Thrown Ceramic Bowl', 'Twig & Twine', 899],
    ['Scented Soy Candle', 'Nyri', 799],
  ],
  'home-wall-decor': [
    ['Gallery Set of Three Prints', 'Twig & Twine', 2799],
    ['Framed Minimal Line Art', 'Twig & Twine', 1999],
    ['Woven Wall Hanging', 'Nyri', 1699],
    ['Canvas Print Large', 'Twig & Twine', 3499],
  ],
  'home-kitchen-dining': [
    ['Stoneware Dinner Set of 4', 'Twig & Twine', 4999],
    ['Handblown Glass Tumblers', 'Nyri', 1299],
    ['Linen Table Runner', 'Twig & Twine', 899],
    ['Serving Platter in Matte Glaze', 'Twig & Twine', 1699],
  ],
  'home-appliances': [
    ['Precision Coffee Grinder', 'Nyri', 4299],
    ['Cast Iron Dutch Oven', 'Twig & Twine', 3799],
    ['Pour Over Coffee Dripper', 'Nyri', 899],
    ['Electric Kettle 1.7L', 'Nyri', 2499],
  ],
  'home-lighting': [
    ['Matte Black Pendant Lamp', 'Twig & Twine', 2999],
    ['Arc Floor Lamp', 'Twig & Twine', 5499],
    ['Ceramic Table Lamp', 'Nyri', 2299],
    ['Portable Cordless Lantern', 'Twig & Twine', 1299],
  ],
  'home-rugs-carpets': [
    ['Hand Tufted Wool Rug', 'Twig & Twine', 8999],
    ['Flatweave Jute Runner', 'Twig & Twine', 3499],
    ['Shag Pile Area Rug', 'Twig & Twine', 6999],
  ],

  /* ------------------------------------------------------------------ luxe */
  'luxe-indian-wear': [
    ['Zardozi Embroidered Sherwani', 'RSVP', 24999],
    ['Raw Silk Banarasi Saree', 'Twenty Dresses', 18999],
    ['Chikankari Long Kurta', 'Likha', 8999],
    ['Hand Embroidered Lehenga', 'Likha', 32999],
  ],
  'luxe-western-wear': [
    ['Double Faced Wool Coat', 'Cider', 18999],
    ['Sculptural Evening Dress', 'W', 14999],
    ['Cashmere Wrap Cardigan', 'Likha', 11999],
    ['Silk Faille Suit Set', 'W', 15999],
  ],
  'luxe-footwear': [
    ['Hand Finished Leather Oxford', 'Carlton London', 12999],
    ['Crystal Embellished Heel', 'Accessorize London', 9999],
    ['Suede Chelsea Boots', 'Skechers', 11499],
    ['Italian Leather Loafer', 'Carlton London', 10999],
  ],
  'luxe-bags': [
    ['Full Grain Leather Tote', 'Accessorize London', 14999],
    ['Quilted Chain Shoulder Bag', 'Cider', 17999],
    ['Evening Clutch with Crystal Clasp', 'Carlton London', 8999],
    ['Monogram Canvas Weekender', 'Likha', 16999],
  ],
  'luxe-accessories': [
    ['Printed Silk Twill Scarf', 'Libas', 3999],
    ['Italian Leather Belt', 'Carlton London', 3499],
    ['Cashmere Muffler', 'Likha', 4999],
    ['Polarised Sunglasses', 'Accessorize London', 4499],
  ],
  'luxe-watches': [
    ['Automatic Dress Watch', 'Carlton London', 24999],
    ['Stainless Steel Chronograph', 'Nyri', 19999],
    ['Skeleton Automatic', 'Caron', 28999],
  ],
  'luxe-home': [
    ['Sculptural Ceramic Object', 'Likha', 6999],
    ['Statement Arc Floor Lamp', 'Twig & Twine', 18999],
    ['Handwoven Silk Throw', 'Likha', 8999],
    ['Marble Bookend Pair', 'Twig & Twine', 3499],
  ],
  'luxe-jewellery': [
    ['Polki Diamond Necklace', 'Nyri', 89999],
    ['Emerald Halo Ring', 'Nyri', 64999],
    ['Temple Jewellery Set', 'Likha', 44999],
    ['Freshwater Pearl Strand', 'Nyri', 29999],
  ],
  'luxe-men': [
    ['Silk Blend Bandhgala Suit', 'RSVP', 21999],
    ['Handmade Italian Leather Oxford', 'Carlton London', 14999],
    ['Midnight Blue Dinner Jacket', 'Carlton London', 29999],
    ['Fine Cashmere Crew Neck', 'Likha', 12999],
  ],
  'luxe-women': [
    ['Handwoven Banarasi Drape', 'Twenty Dresses', 26999],
    ['Sequin Embroidered Gown', 'RSVP', 34999],
    ['Silk Blend Anarkali', 'Likha', 17999],
    ['Cashmere Wrap Dress', 'W', 16999],
  ],
  'luxe-kids': [
    ['Tissue Lehenga Choli', 'Pipa Bella', 8999],
    ['Miniature Sherwani Set', 'RSVP', 12999],
    ['Soft Cotton Party Gown', 'Pipa Bella', 5999],
  ],

  /* ------------------------------------------------------------ gadgets */
  'tech-cameras': [
    ['Mirrorless Body 30MP', 'Kica', 74999],
    ['35mm f/1.8 Prime Lens', 'Kica', 27999],
    ['Compact Travelling Camera', 'Kica', 32999],
    ['Strobe Flash Unit', 'Kica', 12999],
  ],
  'tech-smartwatches': [
    ['Fitness Tracker with GPS', 'Kica', 8999],
    ['Titanium Smartwatch', 'Kica', 19999],
    ['Minimal Health Band', 'Kica', 3999],
    ['Dual Band GPS Watch', 'Kica', 14999],
  ],
  'tech-cases': [
    ['Slim Shockproof Phone Case', 'Kica', 1299],
    ['Folio Leather Wallet Case', 'Kica', 2499],
    ['Silicone Sport Band', 'Kica', 999],
    ['Clear Anti Scratch Cover', 'Kica', 799],
  ],
  'tech-speakers': [
    ['Portable Bluetooth Speaker', 'Kica', 5999],
    ['Bookshelf Speaker Pair', 'Kica', 18999],
    ['Compact Sound Bar', 'Kica', 24999],
    ['Rugged Outdoor Speaker', 'Kica', 8999],
  ],
  'tech-headphones': [
    ['Studio Reference Over Ear', 'Kica', 17999],
    ['Noise Cancelling Travel Pair', 'Kica', 24999],
    ['True Wireless Earbuds', 'Kica', 8999],
    ['On Ear Wireless Headphones', 'Kica', 6499],
  ],
  'tech-power-banks': [
    ['20000mAh Fast Charge', 'Kica', 2999],
    ['Slim 10000mAh Power Bank', 'Kica', 1999],
    ['Wireless Charging Power Bank', 'Kica', 4499],
    ['Rugged Laptop Power Bank', 'Kica', 5999],
  ],
};

/** Products surfaced on the homepage "OUR COLLECTION" grid, by filter tab. */
export const HOME_TABS = [
  { key: 'hoodie', label: 'Hoodie', plp: ['men-topwear', 'women-sportswear'] },
  { key: 'caps-bags', label: 'Caps & Bags', plp: ['men-bags', 'men-accessories', 'women-bags'] },
  { key: 'trending', label: 'Trending', plp: ['women-westernwear', 'men-bottomwear', 'luxe-western-wear'] },
  { key: 'outwear', label: 'Out Wear', plp: ['women-westernwear', 'men-topwear'] },
  { key: 'accessories', label: 'Accessories', plp: ['women-jewellery', 'women-accessories', 'tech-headphones'] },
] as const;