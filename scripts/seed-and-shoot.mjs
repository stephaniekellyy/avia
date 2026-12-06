/**
 * Seeds demo requests through the dashboard button, walks one request partway
 * through the guard flow, then captures review screenshots.
 */
import { chromium, devices } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const base = process.env.BASE_URL ?? 'http://127.0.0.1:3100';
const out = 'c:/Project App/shots';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();

// Seed, then accept and advance the first request so the queue shows real states.
const setup = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await setup.newPage();
await page.goto(`${base}/id/admin`);
await page.getByRole('button', { name: 'Tambah data contoh' }).click();
await page.waitForURL(/\/id\/admin$/);

await page.goto(`${base}/id/guard`);
const accept = page.getByRole('button', { name: 'Terima' }).first();
if (await accept.count()) {
  await accept.click();
  await page.waitForURL(/\/id\/guard$/);
  const onWay = page.getByRole('button', { name: 'Menuju lokasi' }).first();
  if (await onWay.count()) await onWay.click();
}
await setup.close();

for (const [kind, options] of [
  ['desktop', { viewport: { width: 1440, height: 1000 } }],
  ['phone', { ...devices['Pixel 7'] }],
]) {
  const context = await browser.newContext(options);
  const shot = await context.newPage();

  await shot.goto(`${base}/id/login`);
  await shot.getByRole('button', { name: /Dina Pratiwi/ }).click();
  await shot.waitForURL(/\/id$/);

  for (const path of ['/id/admin', '/id/guard']) {
    await shot.goto(`${base}${path}`);
    await shot.waitForLoadState('networkidle');
    await shot.screenshot({ path: `${out}/${kind}-${path.replace(/\W+/g, '_')}.png`, fullPage: true });
  }
  await context.close();
  console.log(`${kind} done`);
}

await browser.close();
