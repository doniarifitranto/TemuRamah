import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('organizer filters events, edits accessibility, handles requests and prevents duplicate entry', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('http://127.0.0.1:3000');
  await expect(
    page.getByRole('heading', { name: 'Siap menyambut semua.' }),
  ).toBeVisible();
  await page.getByLabel('Cari acara atau kota').fill('Bandung');
  await expect(page.locator('tbody tr')).toHaveCount(1);
  await page.getByLabel('Cari acara atau kota').fill('');
  await page
    .getByRole('button', { name: 'Kelola Ruang Bersama Festival' })
    .click();
  await page.getByRole('tab', { name: 'Aksesibilitas' }).click();
  await expect(page.locator('.checklist fieldset')).toHaveCount(6);
  await page
    .getByLabel('Catatan akses kursi roda (opsional)')
    .fill('Pintu timur tanpa tangga.');
  await page.getByRole('button', { name: 'Simpan perubahan' }).click();
  await expect(page.getByRole('status')).toContainText(
    'Informasi acara tersimpan',
  );
  await page.getByRole('button', { name: 'Permintaan akses' }).click();
  await page
    .getByRole('button', { name: 'Konfirmasi', exact: true })
    .first()
    .click();
  await expect(page.getByRole('status')).toContainText(
    'Status permintaan diperbarui',
  );
  await page.getByRole('button', { name: 'Check-in', exact: true }).click();
  await page.getByLabel('Kode tiket').fill('TR-2027-000001');
  await page.getByRole('button', { name: 'Periksa tiket' }).click();
  await expect(
    page.getByRole('heading', { name: 'Check-in berhasil' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Pengunjung berikutnya' }).click();
  await page.getByLabel('Kode tiket').fill('TR-2027-000001');
  await page.getByRole('button', { name: 'Periksa tiket' }).click();
  await expect(
    page.getByRole('heading', { name: 'Already Used' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Pengunjung berikutnya' }).click();
  await page.context().setOffline(true);
  await page.getByLabel('Kode tiket').fill('TR-2027-000002');
  await page.getByRole('button', { name: 'Periksa tiket' }).click();
  await expect(
    page.getByRole('heading', {
      name: 'Tidak ada koneksi. Tiket belum diperiksa.',
    }),
  ).toBeVisible();
  await page.context().setOffline(false);
  expect(errors).toEqual([]);
});

test('organizer has no page overflow or serious accessibility violations at compact width', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://127.0.0.1:3000');
  await expect(page.getByRole('heading', { name: 'Acara Anda' })).toBeVisible();
  const overflow = await page.evaluate(() => ({
    width: innerWidth,
    scroll: document.documentElement.scrollWidth,
    elements: [...document.querySelectorAll('body *')]
      .filter(
        (el) =>
          el.getBoundingClientRect().right > innerWidth + 1 &&
          getComputedStyle(el).position !== 'fixed',
      )
      .map((el) => ({
        tag: el.tagName,
        class: el.className,
        right: el.getBoundingClientRect().right,
      }))
      .slice(0, 15),
  }));
  expect(overflow.scroll, JSON.stringify(overflow)).toBeLessThanOrEqual(
    overflow.width,
  );
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze();
  expect(
    results.violations.filter((v) =>
      ['critical', 'serious'].includes(v.impact),
    ),
  ).toEqual([]);
});

test('visitor books a consented individual ticket and opens its QR and map', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://localhost:8081');
  await expect(page.getByText('Jelajahi acara', { exact: true })).toBeVisible();
  await page.screenshot({
    path: '.impeccable/review/visitor-home-web.png',
    fullPage: true,
  });
  await page
    .getByRole('button', { name: 'Lihat Ruang Bersama Festival' })
    .click();
  await page
    .getByRole('button', { name: 'Pesan tiket demo', exact: true })
    .click();
  await page
    .getByRole('checkbox', { name: 'Komunikasi melalui teks', exact: true })
    .click();
  await page
    .getByRole('button', { name: 'Simulasikan pembayaran berhasil' })
    .click();
  await expect(
    page.getByText(
      'Persetujuan diperlukan untuk membagikan kebutuhan kepada penyelenggara acara ini.',
    ),
  ).toBeVisible();
  await page
    .getByRole('checkbox', {
      name: 'Saya setuju membagikan kebutuhan di atas kepada penyelenggara acara ini.',
    })
    .click();
  await page
    .getByRole('button', { name: 'Simulasikan pembayaran berhasil' })
    .click();
  await expect(
    page.getByText('Tunjukkan kode QR kepada petugas di area Registrasi.'),
  ).toBeVisible();
  await expect(page.getByText(new RegExp('^TR-\\d{4}-000009$'))).toBeVisible();
  await page.screenshot({
    path: '.impeccable/review/visitor-ticket-web.png',
    fullPage: true,
  });
  await page.getByRole('button', { name: 'Buka denah lokasi' }).click();
  await expect(
    page.getByRole('button', { name: 'Pilih Registrasi', exact: true }),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Pilih Registrasi', exact: true })
    .click();
  await expect(page.getByText('09.00–21.00', { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
  await page.screenshot({
    path: '.impeccable/review/visitor-map-web.png',
    fullPage: true,
  });
});

test('communication cards support a written staff reply without sign-in', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://localhost:8081/communication');
  await page
    .getByRole('button', {
      name: 'Tampilkan pesan: Saya tuli. Mohon tulis atau ketik untuk berkomunikasi dengan saya.',
    })
    .click();
  await expect(
    page.getByText(
      'Saya tuli. Mohon tulis atau ketik untuk berkomunikasi dengan saya.',
      { exact: true },
    ),
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Balasan petugas', exact: true })
    .click();
  await page
    .getByLabel('Ketik balasan petugas')
    .fill('Toilet aksesibel ada di sebelah kiri registrasi.');
  await page
    .getByRole('button', { name: 'Tampilkan balasan', exact: true })
    .click();
  await expect(
    page.getByText('Toilet aksesibel ada di sebelah kiri registrasi.', {
      exact: true,
    }),
  ).toBeVisible();
  await page.screenshot({
    path: '.impeccable/review/communication-web.png',
    fullPage: true,
  });
  await page.getByRole('button', { name: 'Hapus balasan' }).click();
  await expect(
    page.getByText(
      'Saya tuli. Mohon tulis atau ketik untuk berkomunikasi dengan saya.',
      { exact: true },
    ),
  ).toBeVisible();
});
