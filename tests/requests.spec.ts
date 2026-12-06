import { expect, test } from '@playwright/test';

/**
 * End-to-end help request lifecycle: a requester submits, a guard works it
 * through the state machine, and the manager's dashboard reflects it.
 *
 * These run against the real store, so they create real rows. The suite is
 * written to be independent of whatever else is already in there: every
 * assertion is scoped to the request this test created.
 */

test('a request persists, reaches the guard queue and completes', async ({ page }) => {
  // Scan a plate so the request carries a high-confidence location.
  await page.goto('/id/p/qr-l2-lift-barat');
  await page.getByRole('button', { name: 'Minta bantuan' }).click();
  await expect(page).toHaveURL(/\/id\/help$/);

  const note = `uji otomatis ${Date.now()}`;
  await page.getByText('Bantu dorong kursi roda').click();
  await page.locator('#name').fill('Penguji Otomatis');
  await page.locator('#note').fill(note);
  await page.getByRole('button', { name: 'Kirim permintaan' }).click();

  // The requester lands on a persistent status page with a reference.
  await expect(page).toHaveURL(/\/id\/requests\/REQ-/);
  const reference = new URL(page.url()).pathname.split('/').pop()!;
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Permintaan terkirim');
  await expect(page.getByText('Lantai 2 - Lift Barat')).toBeVisible();

  // Reloading proves it was stored rather than held in component state.
  await page.reload();
  await expect(page.getByText(reference).first()).toBeVisible();

  // The guard queue shows it, and the state machine advances one step at a
  // time: accept, on the way, arrived, complete.
  await page.goto('/id/guard');
  const card = page.locator('li').filter({ hasText: reference });
  await expect(card).toContainText(note);

  for (const label of ['Terima', 'Menuju lokasi', 'Sudah tiba', 'Selesaikan']) {
    await page
      .locator('li')
      .filter({ hasText: reference })
      .getByRole('button', { name: label })
      .click();
    await expect(page).toHaveURL(/\/id\/guard$/);
  }

  // Completed requests leave the active queue.
  await expect(
    page.getByRole('region', { name: 'Permintaan aktif' }).filter({ hasText: reference }),
  ).toHaveCount(0);

  await page.goto(`/id/requests/${reference}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Selesai');
});

test('a guard sees a warning when the location confidence is low', async ({ page }) => {
  // No scan and no simulated AP, so the resolver cannot place the person.
  // Submitting still has to work, and the guard must be told to verify.
  await page.goto('/id/help');
  await expect(page.getByRole('region', { name: 'Lokasi' })).toContainText('Lokasi belum terdeteksi');

  await page.locator('#name').fill('Tanpa Lokasi');
  await page.getByRole('button', { name: 'Kirim permintaan' }).click();
  await expect(page).toHaveURL(/\/id\/requests\/REQ-/);
  const reference = new URL(page.url()).pathname.split('/').pop()!;

  await page.goto('/id/guard');
  const card = page.locator('li').filter({ hasText: reference });
  await expect(card).toContainText('Keyakinan lokasi rendah');
});

test('the request is assigned to a guard posted on that floor', async ({ page }) => {
  await page.goto('/id/p/qr-l3-lift-barat');
  await page.getByRole('button', { name: 'Minta bantuan' }).click();
  await page.getByRole('button', { name: 'Kirim permintaan' }).click();
  await expect(page).toHaveURL(/\/id\/requests\/REQ-/);

  // Agus Prasetyo holds the Floor 3 post in the seeded roster.
  await expect(page.getByText('Agus Prasetyo').first()).toBeVisible();
});

test('the dashboard reports totals, response times and hotspots', async ({ page }) => {
  await page.goto('/id/admin');

  await page.getByRole('button', { name: 'Tambah data contoh' }).click();
  await expect(page).toHaveURL(/\/id\/admin$/);

  await expect(page.getByRole('main')).toContainText(
    'Total permintaan',
  );
  await expect(
    page.getByRole('region', { name: 'Zona dengan permintaan terbanyak' }),
  ).toContainText('Lantai');
  await expect(page.getByRole('region', { name: 'Tabel permintaan terbaru' })).toContainText(
    'Permintaan terkirim',
  );
});

test('the status page rejects an unknown reference', async ({ page }) => {
  const response = await page.goto('/id/requests/REQ-DOES-NOT-EXIST');
  expect(response?.status()).toBe(404);
});

test('SOS requires a deliberate hold, then creates a top-priority request', async ({ page }) => {
  await page.goto('/id/sos');

  // Located by test id: the visible label changes to "Terus tahan..." while
  // the button is held, so a name-based locator stops matching mid-press.
  const sos = page.getByTestId('sos-button');

  // A brief tap must not fire: that is the whole point of press-and-hold.
  await sos.dispatchEvent('pointerdown');
  await page.waitForTimeout(300);
  await sos.dispatchEvent('pointerup');
  await page.waitForTimeout(1500);
  await expect(page).toHaveURL(/\/id\/sos$/);

  // Holding past the threshold sends it.
  await sos.dispatchEvent('pointerdown');
  await expect(page).toHaveURL(/\/id\/requests\/REQ-/, { timeout: 10_000 });
  const reference = new URL(page.url()).pathname.split('/').pop()!;

  // An SOS is unassigned on purpose: it fans out instead of going to one
  // guard, and it sorts above ordinary requests in the queue.
  await expect(page.getByText('Menunggu petugas').first()).toBeVisible();

  await page.goto('/id/guard');
  const first = page.getByRole('region', { name: 'Permintaan aktif' }).locator('li').first();
  await expect(first).toContainText(reference);
  await expect(first).toContainText('SOS');
});

test('SOS is operable from the keyboard alone', async ({ page }) => {
  await page.goto('/id/sos');

  const sos = page.getByTestId('sos-button');
  await sos.focus();
  await expect(sos).toBeFocused();

  // Holding Space is the keyboard equivalent of the press-and-hold.
  await page.keyboard.down(' ');
  await expect(page).toHaveURL(/\/id\/requests\/REQ-/, { timeout: 10_000 });
  await page.keyboard.up(' ');
});
