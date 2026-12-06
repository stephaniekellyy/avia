/**
 * Captures review screenshots of a running server (default http://127.0.0.1:3100).
 * Usage: node scripts/screenshots.mjs <path> [<path> ...]
 * Writes to ../shots (outside the repo).
 */
import { chromium, devices } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const base = process.env.BASE_URL ?? 'http://127.0.0.1:3100';
const out = 'c:/Project App/shots';
mkdirSync(out, { recursive: true });

const paths = process.argv.slice(2);
const floorTabs = process.env.FLOORS ? process.env.FLOORS.split(',') : [];
const browser = await chromium.launch();

for (const [kind, options] of [
  ['desktop', { viewport: { width: 1440, height: 1000 } }],
  ['phone', { ...devices['Pixel 7'] }],
]) {
  const context = await browser.newContext(options);
  const page = await context.newPage();

  if (process.env.LOGIN) {
    await page.goto(`${base}/id/login`);
    await page.getByRole('button', { name: new RegExp(process.env.LOGIN) }).click();
    await page.waitForURL(/\/id$/);
  }

  for (const path of paths) {
    await page.goto(`${base}${path}`);
    await page.waitForLoadState('networkidle');
    const slug = path.replace(/\W+/g, '_').replace(/^_|_$/g, '') || 'root';

    if (floorTabs.length > 0) {
      for (const tab of floorTabs) {
        await page.getByRole('button', { name: tab, exact: true }).click();
        await page.screenshot({ path: `${out}/${kind}-${slug}-${tab.replace(/\W+/g, '')}.png`, fullPage: true });
      }
    } else {
      await page.screenshot({ path: `${out}/${kind}-${slug}.png`, fullPage: true });
    }
    console.log(`${kind} ${path}`);
  }
  await context.close();
}

await browser.close();
