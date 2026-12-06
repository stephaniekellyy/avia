import { expect, test } from '@playwright/test';

/**
 * Blueprint floor plans, room naming, QR plates and the room Wi-Fi simulation.
 */

test('the map uses the blueprint room names and reveals a room when selected', async ({ page }) => {
  await page.goto('/id/map');

  // Floor 1 opens first: it is where most classrooms are.
  await expect(page.getByRole('group', { name: 'Denah Lantai 1' })).toBeVisible();
  const plan = page.getByRole('group', { name: 'Denah Lantai 1' });
  for (const code of ['L1A', 'L1C', 'L1D', 'K1F', 'M1B', 'J1A']) {
    await expect(plan.getByRole('button', { name: new RegExp(`^${code}`) })).toBeVisible();
  }

  await plan.getByRole('button', { name: /^L1C/ }).click();
  const detail = page.getByRole('region', { name: 'Detail ruangan' });
  await expect(detail).toContainText('Ruang L1C');
  await expect(detail).toContainText('BINUS-L1C');
  await expect(detail).toContainText('qr-l1-l1c');

  // Other floors keep their own blueprint names.
  await page.getByRole('button', { name: 'Lantai Dasar', exact: true }).click();
  const ground = page.getByRole('group', { name: 'Denah Lantai Dasar' });
  for (const code of ['GAL', 'LDA', 'LDB', 'KANTIN']) {
    await expect(ground.getByRole('button', { name: new RegExp(`^${code}`, 'i') }).first()).toBeVisible();
  }

  await page.getByRole('button', { name: 'Lantai 3', exact: true }).click();
  await expect(page.getByRole('group', { name: 'Denah Lantai 3' }).getByRole('button', { name: /^L3F/ })).toBeVisible();
});

test('the room list search filters by blueprint code', async ({ page }) => {
  await page.goto('/id/map');
  const list = page.getByRole('region', { name: /Daftar ruangan/ });
  await list.getByRole('searchbox').fill('L1D');
  await expect(list.getByRole('button')).toHaveCount(1);
  await expect(list.getByRole('button')).toContainText('Ruang L1D');
});

test('scanning a QR plate pre-fills the help request with high confidence', async ({ page }) => {
  await page.goto('/id/p/qr-l3-lift-barat');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Minta bantuan di titik ini');
  await expect(page.getByText('Lantai 3 - Lift Barat')).toBeVisible();

  await page.getByRole('button', { name: 'Minta bantuan' }).click();
  await expect(page).toHaveURL(/\/id\/help$/);

  const location = page.getByRole('region', { name: 'Lokasi' });
  await expect(location.locator('p', { hasText: 'Lantai 3 - Lift Barat' })).toBeVisible();
  await expect(location).toContainText('pindai QR');
  await expect(location).toContainText('95%');
});

test('joining a room Wi-Fi resolves the location like the attendance check', async ({ page }) => {
  await page.goto('/id/map');

  await page.getByLabel('Tersambung ke Wi-Fi ruangan').selectOption('BINUS-L1C');
  await page.getByRole('button', { name: 'Sambungkan' }).click();
  await expect(page.getByText('Tersambung ke BINUS-L1C')).toBeVisible();

  await page.goto('/id/help');
  const location = page.getByRole('region', { name: 'Lokasi' });
  await expect(location.locator('p', { hasText: 'Lantai 1 - Ruang L1C' })).toBeVisible();
  await expect(location).toContainText('Wi-Fi');
  await expect(location).toContainText('90%');
  await expect(location).toContainText('SIMULASI');
});

test('an unresolved location still allows a request to be sent', async ({ page }) => {
  await page.goto('/id/help');
  await expect(page.getByRole('region', { name: 'Lokasi' })).toContainText('Lokasi belum terdeteksi');

  await page.getByRole('button', { name: 'Kirim permintaan' }).click();
  await expect(page).toHaveURL(/\/id\/requests\/REQ-/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Permintaan terkirim');
});

test('an unknown QR token returns the not-found page', async ({ page }) => {
  const response = await page.goto('/id/p/qr-not-a-real-plate');
  expect(response?.status()).toBe(404);
});

test('the admin registry lists rooms, plates and room access points', async ({ page }) => {
  await page.goto('/id/admin/zones');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Registri Zona & Titik');
  await expect(page.getByRole('region', { name: 'Tabel zona Lantai 1' })).toContainText('L1C');
  await expect(page.getByRole('region', { name: 'Tabel plat QR/NFC' })).toContainText('qr-l3-lift-barat');
  await expect(page.getByRole('region', { name: 'Tabel pemetaan titik akses' })).toContainText('BINUS-L1C');
});
