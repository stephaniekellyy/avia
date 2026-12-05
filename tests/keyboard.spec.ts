import { expect, test } from '@playwright/test';

/**
 * Keyboard and locale behaviour. These assert the things axe cannot check:
 * that focus actually moves where a keyboard user expects.
 */

test('skip link is the first tab stop and moves focus to main content', async ({ page }) => {
  await page.goto('/id');

  await page.keyboard.press('Tab');

  const skipLink = page.getByRole('link', { name: 'Lewati ke konten utama' });
  await expect(skipLink).toBeFocused();
  // The link must be visible once focused, not permanently hidden.
  await expect(skipLink).toBeVisible();

  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});

test('every interactive element in the shell is reachable by keyboard', async ({ page }) => {
  await page.goto('/id/design-system');

  const interactive = page.locator(
    'main a[href], main button:not([disabled]), main select, main input',
  );
  const count = await interactive.count();

  // Walk the tab order and confirm we land on something focusable each time
  // rather than trapping or skipping into a dead end.
  for (let i = 0; i < Math.min(count + 10, 40); i++) {
    await page.keyboard.press('Tab');
    const tag = await page.evaluate(() => document.activeElement?.tagName ?? 'NONE');
    expect(tag).not.toBe('NONE');
    expect(tag).not.toBe('BODY');
  }
});

test('switching locale updates the html lang attribute and the visible text', async ({ page }) => {
  await page.goto('/id');
  await expect(page.locator('html')).toHaveAttribute('lang', 'id');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Minta bantuan');

  await page.getByLabel('Bahasa').selectOption('en');

  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Request help');
  await expect(page).toHaveURL(/\/en$/);
});

test('mobile drawer traps focus, closes on Escape and restores focus to its trigger', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'drawer only renders below the lg breakpoint');

  await page.goto('/id');

  const trigger = page.getByRole('button', { name: 'Buka menu navigasi' });
  await trigger.click();

  const drawer = page.locator('#mobile-nav');
  await expect(drawer).toBeVisible();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');

  // Focus should have moved into the panel on open.
  const focusInDrawer = await page.evaluate(
    () => !!document.getElementById('mobile-nav')?.contains(document.activeElement),
  );
  expect(focusInDrawer).toBe(true);

  // Tab should cycle within the panel, never escaping to the page behind it.
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab');
    const stillInside = await page.evaluate(
      () => !!document.getElementById('mobile-nav')?.contains(document.activeElement),
    );
    expect(stillInside).toBe(true);
  }

  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(page.getByRole('button', { name: 'Buka menu navigasi' })).toBeFocused();
});

test('help and SOS actions meet the 48px target size', async ({ page }) => {
  await page.goto('/id');

  for (const name of ['Minta Bantuan', 'SOS Darurat']) {
    const button = page.getByRole('button', { name, exact: true });
    const box = await button.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.height).toBeGreaterThanOrEqual(48);
  }
});

test('text remains usable when scaled to 200%', async ({ page }) => {
  await page.goto('/id/design-system');
  // Emulating a 200% text zoom by halving the viewport width is the closest
  // deterministic proxy to a browser text-size increase.
  await page.setViewportSize({ width: 640, height: 720 });

  const horizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  expect(horizontalOverflow).toBe(false);
});
