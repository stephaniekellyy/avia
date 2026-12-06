import { expect, test } from '@playwright/test';

/**
 * Keyboard, focus, locale and layout behaviour: the things axe cannot check.
 */

// Unchecked radios are excluded: a radio group is one tab stop and arrow
// keys move within it, so Tab correctly never lands on them.
const FOCUSABLE =
  'a[href], button:not([disabled]), select, input:not([type="hidden"]):not([type="radio"]), input[type="radio"]:checked, textarea, [tabindex]:not([tabindex="-1"])';

test('skip link is the first tab stop and moves focus to main content', async ({ page }) => {
  await page.goto('/id');
  await page.keyboard.press('Tab');

  const skipLink = page.getByRole('link', { name: 'Lewati ke konten utama' });
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeVisible();

  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});

test('every interactive element in main is reachable by keyboard', async ({ page }) => {
  await page.goto('/id/help');

  // Coverage of main's focusable elements, rather than asserting focus never
  // reaches BODY: once the tab order is exhausted it legitimately does.
  const expectedCount = await page.evaluate(
    (selector) =>
      Array.from(document.querySelectorAll<HTMLElement>(`main :is(${selector})`)).filter(
        (element) => element.offsetParent !== null,
      ).length,
    FOCUSABLE,
  );
  expect(expectedCount).toBeGreaterThan(0);

  const reached = new Set<number>();
  for (let step = 0; step < expectedCount * 3 + 40 && reached.size < expectedCount; step++) {
    await page.keyboard.press('Tab');
    const index = await page.evaluate((selector) => {
      const list = Array.from(document.querySelectorAll<HTMLElement>(`main :is(${selector})`)).filter(
        (element) => element.offsetParent !== null,
      );
      return list.indexOf(document.activeElement as HTMLElement);
    }, FOCUSABLE);
    if (index >= 0) reached.add(index);
  }

  expect(reached.size).toBe(expectedCount);
});

test('switching locale updates the html lang attribute and the visible text', async ({ page }) => {
  await page.goto('/id');
  await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  await expect(page.getByText('Selamat datang,')).toBeVisible();

  await expect(page.locator('#locale-switcher')).toHaveCount(1);
  await page.getByLabel('Bahasa').selectOption('en');

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByText('Welcome,')).toBeVisible();
  await expect(page).toHaveURL(/\/en$/);
});

test('the home screen leads to help and SOS', async ({ page }) => {
  await page.goto('/id');
  const main = page.getByRole('main');

  await main.getByRole('link', { name: /Minta Bantuan/ }).first().click();
  await expect(page).toHaveURL(/\/id\/help$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Minta bantuan');

  await page.goto('/id');
  await main.getByRole('link', { name: /SOS Darurat/ }).first().click();
  await expect(page).toHaveURL(/\/id\/sos$/);
});

test('the information carousel advances between items', async ({ page }) => {
  await page.goto('/id');
  const carousel = page.getByRole('region', { name: 'Informasi' });
  await expect(carousel).toContainText('Info 1 dari 3');

  await carousel.getByRole('button', { name: 'Berikutnya' }).click();
  await expect(carousel).toContainText('Info 2 dari 3');

  await carousel.getByRole('button', { name: 'Sebelumnya' }).click();
  await expect(carousel).toContainText('Info 1 dari 3');
});

test('the phone menu sheet traps focus, closes on Escape and restores focus', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'the bottom bar and its menu sheet exist only below the lg breakpoint');

  await page.goto('/id');
  const trigger = page.locator('button[aria-controls="mobile-nav"]');
  const sheet = page.locator('#mobile-nav');

  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await trigger.click();
  await expect(sheet).toBeVisible();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');

  await expect
    .poll(() => page.evaluate(() => !!document.getElementById('mobile-nav')?.contains(document.activeElement)))
    .toBe(true);

  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab');
    const inside = await page.evaluate(
      () => !!document.getElementById('mobile-nav')?.contains(document.activeElement),
    );
    expect(inside).toBe(true);
  }

  await page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('the phone bottom bar is present on phones only', async ({ page, isMobile }) => {
  await page.goto('/id');
  const bar = page.getByRole('navigation', { name: 'Navigasi cepat' });
  if (isMobile) await expect(bar).toBeVisible();
  else await expect(bar).toBeHidden();
});

test('help and SOS actions meet the 48px target size', async ({ page }) => {
  await page.goto('/id/help');
  const submit = page.getByRole('button', { name: 'Kirim permintaan' });
  expect((await submit.boundingBox())!.height).toBeGreaterThanOrEqual(48);

  await page.goto('/id/sos');
  const sos = page.getByTestId('sos-button');
  expect((await sos.boundingBox())!.height).toBeGreaterThanOrEqual(48);
});

test('the language control keeps an accessible name', async ({ page }) => {
  await page.goto('/id');
  await expect(page.locator('#locale-switcher')).toHaveCount(1);
  await expect(page.locator('#locale-switcher')).toHaveAccessibleName('Bahasa');
});

test('content does not overflow horizontally at narrow widths', async ({ page }) => {
  await page.goto('/id/admin');
  // Halving the width is the closest deterministic proxy to 200% text zoom.
  await page.setViewportSize({ width: 640, height: 720 });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  expect(overflow).toBe(false);
});
