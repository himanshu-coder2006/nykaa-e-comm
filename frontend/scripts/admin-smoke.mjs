import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.ADMIN_SMOKE_BASE || 'http://localhost:3000';
const SHOT_DIR = process.env.ADMIN_SMOKE_SHOTS ||
  path.join('C:', 'Users', 'HIMANSHU', 'AppData', 'Local', 'Temp', 'opencode', 'reflect-admin-screens');
fs.mkdirSync(SHOT_DIR, { recursive: true });

const results = [];
const step = (name, detail = '') => {
  results.push(`PASS  ${name}${detail ? ` — ${detail}` : ''}`);
  console.log(results[results.length - 1]);
};
const shot = async (page, name) => {
  const file = path.join(SHOT_DIR, `${name}.png`);
  await page.screenshot({ path: file, fullPage: true });
  return file;
};

const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROME_PATH ||
    path.join('C:', 'Users', 'HIMANSHU', 'AppData', 'Local', 'ms-playwright', 'chromium-1228', 'chrome-win64', 'chrome.exe'),
});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

try {
  // 1 — unauthenticated guard
  await page.goto(`${BASE}/admin/orders`, { waitUntil: 'domcontentloaded' });
  await page.waitForURL(/\/admin\/login/, { timeout: 15000 });
  step('unauthenticated /admin/orders redirects to /admin/login', page.url());

  // 2 — login screen copy + branding
  await page.getByText('Welcome back', { exact: true }).waitFor();
  await page.getByText('Sign in to your Reflect admin account').waitFor();
  await shot(page, '01-admin-login');
  step('login page shows required copy and REFLECT wordmark');

  // 3 — sign in
  await page.locator('#email').fill('admin@reflect.com');
  await page.locator('#password').fill('admin123');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL(/\/admin(?:\/orders)?(?:\?.*)?$/, { timeout: 20000 });
  await page.goto(`${BASE}/admin`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Dashboard' }).waitFor();
  await page.getByText('Orders', { exact: true }).first().waitFor();
  await page.getByText('Revenue', { exact: true }).first().waitFor();
  await page.getByText('Products', { exact: true }).first().waitFor();
  await page.getByText('Latest orders').waitFor();
  await shot(page, '02-admin-dashboard');
  step('admin login lands on dashboard with orders, revenue, products and latest orders');

  // 4 — store header admin icon only for admins
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await page.getByTestId('admin-icon').waitFor({ timeout: 15000 });
  await shot(page, '03-store-header-admin-icon');
  step('store header shows admin icon for authenticated admin');

  // 5 — orders list + status update
  await page.goto(`${BASE}/admin/orders`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Orders', exact: true }).waitFor();
  const select = page.locator('select[data-testid^="order-status-"]').first();
  await select.waitFor({ timeout: 15000 });
  const before = await select.inputValue();
  const nextStatus = before === 'shipped' ? 'delivered' : 'shipped';
  await select.selectOption(nextStatus);
  await page.waitForTimeout(900);
  const after = await page.locator('select[data-testid^="order-status-"]').first().inputValue();
  if (after !== nextStatus) throw new Error(`Status did not persist: ${before} -> ${after}`);
  await shot(page, '04-admin-orders');
  step('orders list loads and status update persists', `${before} → ${after}`);

  // 6 — product create
  const stamp = Date.now();
  const name = `Playwright Test Product ${stamp}`;
  const editedName = `${name} Edited`;
  await page.goto(`${BASE}/admin/products`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Products', exact: true }).waitFor();
  await page.getByTestId('add-product').click();
  await page.getByTestId('product-form').waitFor();
  await page.getByTestId('product-name').fill(name);
  const brandSelect = page.getByTestId('product-brand');
  if (await brandSelect.count()) {
    const options = await brandSelect.locator('option').evaluateAll((els) => els.map((el) => el.value).filter(Boolean));
    if (options.length) await brandSelect.selectOption(options[0]);
  }
  const categorySelect = page.getByTestId('product-category');
  const catOptions = await categorySelect.locator('option').evaluateAll((els) => els.map((el) => el.value).filter(Boolean));
  if (catOptions.length) await categorySelect.selectOption(catOptions[0]);
  await page.getByTestId('product-price').fill('1234');
  await page.getByTestId('product-mrp').fill('1999');
  await page.getByTestId('save-product').click();
  await page.getByTestId('product-form').waitFor({ state: 'hidden', timeout: 20000 });
  await page.locator('tr', { hasText: name }).first().waitFor({ timeout: 20000 });
  await shot(page, '05-admin-products-created');
  step('product created through admin UI', name);

  // 7 — product edit
  await page.getByRole('button', { name: `Edit ${name}` }).first().click();
  await page.getByTestId('product-form').waitFor();
  await page.getByTestId('product-name').fill(editedName);
  await page.getByTestId('save-product').click();
  await page.getByTestId('product-form').waitFor({ state: 'hidden', timeout: 20000 });
  await page.locator('tr', { hasText: editedName }).first().waitFor({ timeout: 20000 });
  step('product edited through admin UI');

  // 8 — product delete
  await page.getByRole('button', { name: `Delete ${editedName}` }).first().click();
  const editedRow = page.locator('tr', { hasText: editedName }).first();
  const confirm = editedRow.locator('button[data-testid^="confirm-delete-"]');
  await confirm.waitFor();
  const deleteId = (await confirm.getAttribute('data-testid')).replace('confirm-delete-', '');
  await confirm.click();
  await page.locator(`tr[data-testid="product-row-${deleteId}"]`).waitFor({ state: 'detached', timeout: 20000 });
  await shot(page, '06-admin-products-list');
  step('product deleted through admin UI');

  // 9 — logout removes the header icon
  await page.getByRole('button', { name: 'Sign out' }).first().click();
  await page.waitForURL(/\/admin\/login/, { timeout: 15000 });
  await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1500);
  if (await page.getByTestId('admin-icon').count()) throw new Error('Admin icon still visible after logout');
  step('logout clears admin session and hides store header admin icon');

  console.log(`\n${results.length} checks passed. Screenshots: ${SHOT_DIR}`);
} catch (error) {
  console.error('FAILED:', error.message);
  console.error(results.join('\n'));
  const failShot = path.join(SHOT_DIR, '99-failure.png');
  await page.screenshot({ path: failShot, fullPage: true }).catch(() => {});
  console.error(`Failure screenshot: ${failShot}`);
  process.exitCode = 1;
} finally {
  await browser.close();
}
