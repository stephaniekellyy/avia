import { expect, test } from '@playwright/test';

/**
 * Zone browser and the tiered location resolver.
 */

test('the floor plan shows each floor and selecting a zone reveals its detail', async ({
  page,
}) => {
  await page.goto('/id/map');

  // Ground floor is shown first.
  await expect(page.getByRole('group', { name: 'Denah Lantai Dasar' })).toBeVisible();

  await page.getByRole('button', { name: 'Lantai 3', exact: true }).click();
  await expect(page.getByRole('group', { name: 'Denah Lantai 3' })).toBeVisible();

  // The plan and the list are peers: either can select a zone.
  await page
    .getByRole('button', { name: /Lobi Lift Barat/ })
    .first()
    .click();

  const detail = page.getByRole('region', { name: 'Detail zona' });
  await expect(detail).toContainText('Lobi Lift Barat');
  await expect(detail).toContainText('L3-LFB');
  await expect(detail).toContainText('qr-l3-lift-barat');
});

test('scanning a QR plate pre-fills the help request with high confidence', async ({ page }) => {
  await page.goto('/id/p/qr-l3-lift-barat');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Minta bantuan di titik ini',
  );
  await expect(page.getByText('Lantai 3 - Lobi Lift Barat')).toBeVisible();

  await page.getByRole('button', { name: 'Minta bantuan' }).click();

  await expect(page).toHaveURL(/\/id\/help$/);
  await expect(
    page.getByRole('paragraph').filter({ hasText: 'Lantai 3 - Lobi Lift Barat' }),
  ).toBeVisible();
  // A plate is bolted down, so it is the strongest source: 95%.
  await expect(page.getByText('Keyakinan 95%')).toBeVisible();
  await expect(page.getByText(/pindai QR/)).toBeVisible();
});

test('the simulated Wi-Fi provider resolves a location and is labelled as simulated', async ({
  page,
}) => {
  await page.goto('/id/map');

  await page.getByLabel('Titik akses terhubung').selectOption('AP-L1-BARAT-01');
  await page.getByRole('button', { name: 'Terapkan' }).click();

  // Wait for the server action to finish before navigating: the clear button
  // only renders once a location is stored, so it doubles as the assertion
  // that the fix was applied.
  await expect(page.getByRole('button', { name: 'Hapus lokasi tersimpan' })).toBeVisible();

  await page.goto('/id/help');
  // Match the paragraph, not the <option> of the same text in the override
  // select, which is present regardless.
  await expect(
    page.getByRole('paragraph').filter({ hasText: 'Lantai 1 - Lobi Lift Barat' }),
  ).toBeVisible();
  await expect(page.getByText('Keyakinan 90%')).toBeVisible();
  // Honest labelling matters: this association is invented, not measured.
  await expect(page.getByText('SIMULASI').first()).toBeVisible();
});

test('an unresolved location still allows a request to be sent', async ({ page }) => {
  // No scan, no simulated AP: the resolver returns unknown.
  await page.goto('/id/help');

  await expect(page.getByText('Lokasi belum terdeteksi')).toBeVisible();

  await page.getByRole('button', { name: 'Kirim permintaan' }).click();
  await expect(page.getByRole('status')).toContainText('Permintaan terkirim');
});

test('an unknown QR token returns the not-found page', async ({ page }) => {
  const response = await page.goto('/id/p/qr-not-a-real-plate');
  expect(response?.status()).toBe(404);
});

test('the admin registry lists zones, plates and the AP map', async ({ page }) => {
  await page.goto('/id/admin/zones');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Registri Zona & Titik');
  await expect(page.getByRole('region', { name: 'Zona per lantai' })).toContainText(
    'Lantai Dasar',
  );
  await expect(page.getByRole('region', { name: 'Plat QR / NFC' })).toContainText(
    'qr-l3-lift-barat',
  );
  await expect(
    page.getByRole('region', { name: 'Pemetaan titik akses ke zona' }),
  ).toContainText('AP-L3-BARAT-01');
});
