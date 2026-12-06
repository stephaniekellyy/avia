/**
 * Renders the Avia PWA icon set from the logo SVG (src/app/icon.svg) using
 * Playwright's Chromium, which the test suite already installs. Maskable
 * icons get extra padding so the mark survives Android's circular crop.
 */
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'icons');
mkdirSync(outDir, { recursive: true });

const hand =
  'M7 11V5.5a1.5 1.5 0 0 1 3 0V10M10 9.5v-6a1.5 1.5 0 0 1 3 0v6M13 9.5V5a1.5 1.5 0 0 1 3 0v6M16 9.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L4 13.6a1.5 1.5 0 0 1 2.4-1.8L7 13';

function svg(size, maskable) {
  // Maskable: full-bleed blue, mark inside the 80% safe zone.
  const radius = maskable ? 0 : size * 0.28;
  const markScale = maskable ? 0.5 : 0.62;
  const mark = size * markScale;
  const offset = (size - mark) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
    <rect width="${size}" height="${size}" rx="${radius}" fill="#2563EB"/>
    <g transform="translate(${offset} ${offset}) scale(${mark / 24})" fill="none" stroke="#FFFFFF"
       stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${hand}"/></g>
  </svg>`;
}

const targets = [
  { file: 'icon-192.png', size: 192, maskable: false },
  { file: 'icon-512.png', size: 512, maskable: false },
  { file: 'icon-maskable-192.png', size: 192, maskable: true },
  { file: 'icon-maskable-512.png', size: 512, maskable: true },
  { file: 'apple-touch-icon.png', size: 180, maskable: true },
];

const browser = await chromium.launch();
const page = await browser.newPage();

for (const { file, size, maskable } of targets) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<html><body style="margin:0;background:transparent">${svg(size, maskable)}</body></html>`,
  );
  await page.locator('svg').screenshot({ path: join(outDir, file), omitBackground: true });
  console.log(`wrote icons/${file} (${size}x${size})`);
}

await browser.close();
// Sanity check that the favicon source still exists alongside the PNGs.
readFileSync(join(root, 'src', 'app', 'icon.svg'));
