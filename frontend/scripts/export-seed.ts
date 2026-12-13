import { writeFileSync } from 'fs';
import { join } from 'path';
import { PRODUCTS } from '../lib/catalog';
import { CATEGORIES } from '../data/categories';
import { BRANDS } from '../data/brands';

const out = {
  products: PRODUCTS,
  categories: CATEGORIES,
  brands: BRANDS,
};

const dest = join(__dirname, '..', '..', 'backend', 'src', 'seeds', 'seed-data.json');
writeFileSync(dest, JSON.stringify(out, null, 2));
console.log('Wrote', dest, 'products:', PRODUCTS.length, 'categories:', CATEGORIES.length, 'brands:', BRANDS.length);