import { expect, test } from '@playwright/test';

const ROTALAR = [
  '/', '/dizin', '/yazilar', '/yazilar/masa-basinda-threejs', '/okuma', '/okuma/astro-adalari',
  '/projeler', '/projeler/kisisel-site', '/yetenekler',
];

for (const rota of ROTALAR) {
  test(`${rota} açılıyor`, async ({ page }) => {
    const response = await page.goto(rota);
    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
    await expect(page.locator('h1')).toBeVisible();
  });
}

for (const rota of ROTALAR.filter((r) => r !== '/')) {
  test(`${rota} istemci JS'i yüklemiyor`, async ({ page }) => {
    await page.goto(rota);
    expect(await page.locator('script[type="module"], script[src]').count()).toBe(0);
  });
}

test('yetenekler sayfası proje bağlantıları çalışıyor', async ({ page }) => {
  await page.goto('/yetenekler');
  await page.getByRole('link', { name: 'Saha paneli' }).first().click();
  await expect(page).toHaveURL(/\/projeler\/saha-paneli$/);
});
