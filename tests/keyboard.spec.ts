import { expect, test } from '@playwright/test';

/**
 * Keyboard and locale behaviour. These assert what axe cannot: that focus
 * actually moves where a keyboard user expects it to.
 */

const FOCUSABLE =
  'a[href], button:not([disabled]), select, input:not([type="hidden"]), textarea, [tabindex]:not([tabindex="-1"])';

test('skip link is the first tab stop and moves focus to main content', async ({ page }) => {
  await page.goto('/id');

  await page.keyboard.press('Tab');

  const skipLink = page.getByRole('link', { name: 'Lewati ke konten utama' });
  await expect(skipLink).toBeFocused();
  // The link must become visible once focused, not stay permanently hidden.
  await expect(skipLink).toBeVisible();

  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});

test('every interactive element in main is reachable by keyboard', async ({ page }) => {
  await page.goto('/id/design-system');

  // Walk the document tab order once and record which of main's focusable
  // elements we actually land on.
  //
  // An earlier version of this test asserted that activeElement was never
  // BODY, which is wrong: once the tab order is exhausted, focus legitimately
  // leaves the document for the browser chrome and activeElement becomes
  // BODY. The question that matters is coverage, not what happens at the end.
  const expectedCount = await page.evaluate((selector) => {
    return Array.from(document.querySelectorAll<HTMLElement>(`main :is(${selector})`)).filter(
      (element) => element.offsetParent !== null,
    ).length;
  }, FOCUSABLE);

  expect(expectedCount).toBeGreaterThan(0);

  const reached = new Set<number>();
  const maxSteps = expectedCount * 3 + 30;

  for (let step = 0; step < maxSteps && reached.size < expectedCount; step++) {
    await page.keyboard.press('Tab');

    const index = await page.evaluate((selector) => {
      const list = Array.from(
        document.querySelectorAll<HTMLElement>(`main :is(${selector})`),
      ).filter((element) => element.offsetParent !== null);
      return list.indexOf(document.activeElement as HTMLElement);
    }, FOCUSABLE);

    if (index >= 0) reached.add(index);
  }

  expect(reached.size).toBe(expectedCount);
});

test('switching locale updates the html lang attribute and the visible text', async ({ page }) => {
  await page.goto('/id');
  await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Selamat datang di Avia');

  // The switcher is rendered exactly once and is visible at every breakpoint,
  // so this works identically on desktop and mobile.
  await expect(page.locator('#locale-switcher')).toHaveCount(1);
  await page.getByLabel('Bahasa').selectOption('en');

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Welcome to Avia');
  await expect(page).toHaveURL(/\/en$/);
});

test('landing page features link into each part of the app', async ({ page }) => {
  await page.goto('/id');

  await page.getByRole('link', { name: /Minta Bantuan/ }).click();
  await expect(page).toHaveURL(/\/id\/help$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Minta bantuan');

  await page.goto('/id');
  await page.getByRole('link', { name: /SOS Darurat/ }).click();
  await expect(page).toHaveURL(/\/id\/sos$/);
});

test('the banner carousel advances between slides', async ({ page }) => {
  await page.goto('/id');

  const carousel = page.getByRole('region', { name: 'Banner informasi' });
  await expect(carousel).toContainText('Banner 1 dari 3');

  await page.getByRole('button', { name: 'Banner berikutnya' }).click();
  await expect(carousel).toContainText('Banner 2 dari 3');

  await page.getByRole('button', { name: 'Banner sebelumnya' }).click();
  await expect(carousel).toContainText('Banner 1 dari 3');
});

test('the help request demo advances to a sent state', async ({ page }) => {
  await page.goto('/id/help');

  await page.getByRole('radio', { name: 'Bantu dorong kursi roda' }).check();
  await page.getByRole('button', { name: 'Kirim permintaan' }).click();

  await expect(page.getByRole('status')).toContainText('Permintaan terkirim');
});

test('mobile drawer traps focus, closes on Escape and restores focus to its trigger', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'the drawer only renders below the lg breakpoint');

  await page.goto('/id');

  // Located by aria-controls, not by accessible name: the name deliberately
  // flips between "Buka" and "Tutup" as the drawer opens and closes.
  const trigger = page.locator('button[aria-controls="mobile-nav"]');
  const drawer = page.locator('#mobile-nav');

  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await trigger.click();

  await expect(drawer).toBeVisible();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(trigger).toHaveAccessibleName('Tutup menu navigasi');

  // Focus should have moved into the panel on open.
  await expect
    .poll(() =>
      page.evaluate(
        () => !!document.getElementById('mobile-nav')?.contains(document.activeElement),
      ),
    )
    .toBe(true);

  // Tab must cycle within the panel, never reaching the page behind it.
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab');
    const stillInside = await page.evaluate(
      () => !!document.getElementById('mobile-nav')?.contains(document.activeElement),
    );
    expect(stillInside).toBe(true);
  }

  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(trigger).toBeFocused();
});

test('help and SOS actions meet the 48px target size', async ({ page }) => {
  await page.goto('/id/help');
  const submit = page.getByRole('button', { name: 'Kirim permintaan' });
  expect((await submit.boundingBox())!.height).toBeGreaterThanOrEqual(48);

  await page.goto('/id/sos');
  const sos = page.getByRole('button', { name: /Tahan 1,5 detik/ });
  expect((await sos.boundingBox())!.height).toBeGreaterThanOrEqual(48);
});

test('the language control keeps an accessible name', async ({ page }) => {
  // Regression guard: a second LocaleSwitcher instance once duplicated
  // id="locale-switcher", which silently stripped the accessible name from
  // the visible control because htmlFor matched the hidden copy instead.
  await page.goto('/id');
  await expect(page.locator('#locale-switcher')).toHaveCount(1);
  await expect(page.locator('#locale-switcher')).toHaveAccessibleName('Bahasa');
});

test('text remains usable when scaled to 200%', async ({ page }) => {
  await page.goto('/id/design-system');
  // Halving the viewport width is the closest deterministic proxy to a
  // browser text-size increase.
  await page.setViewportSize({ width: 640, height: 720 });

  const horizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  expect(horizontalOverflow).toBe(false);
});
