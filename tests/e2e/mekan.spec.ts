import { expect, test, type Page } from '@playwright/test';

const mekanlar = { 'Kütüphane Kulesi': 'yazilar', Han: 'okuma', Demirhane: 'yetenekler', Kale: 'projeler' } as const;
type Ad = keyof typeof mekanlar;
test.setTimeout(90_000);

async function hazir(page: Page, yol = '/') {
  await page.goto(yol);
  await expect(page.locator('html.dunya-hazir')).toBeAttached({ timeout: 30_000 });
}

/** Haritadan mekâna ışınlan, etiketine tıklayarak paneli aç. */
async function ac(page: Page, ad: Ad) {
  await page.getByRole('button', { name: 'Harita' }).click();
  await page.locator('#harita').getByRole('button', { name: new RegExp(`^${ad}`) }).click();
  await page.locator(`#etiket-${mekanlar[ad]}`).click();
  await expect(page.getByRole('dialog', { name: ad })).toBeVisible();
}

test('yalnız klavyeyle: harita → etiket → panel → okuma → kalıcı link', async ({ page, isMobile }) => {
  test.skip(isMobile, 'mobilde klavye yok');
  await hazir(page);
  // Tab sırası: Dizin linki, Harita düğmesi.
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Dizin' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Harita' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab'); // menüdeki ilk mekân: Kütüphane Kulesi
  await page.keyboard.press('Tab');
  await expect(page.locator('#harita').getByRole('button', { name: /^Han/ })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#etiket-okuma')).toBeFocused();
  await expect(page.locator('[aria-live]')).toHaveText(/Han kapısındasın/);
  await page.keyboard.press('Enter');

  await expect(page.getByRole('dialog', { name: 'Han' })).toBeVisible();
  // Okuma görünümünde dialogun adı yazının başlığı olur; adsız bul.
  const panel = page.getByRole('dialog');
  const ilk = panel.locator('.panel-oge').first();
  const baslik = await ilk.locator('.panel-oge-baslik').textContent();
  await ilk.focus();
  await page.keyboard.press('Enter');
  await expect(panel.getByRole('heading', { level: 2, name: baslik! })).toBeFocused();
  await expect(panel.locator('.metin')).toBeVisible();
  await expect(panel.getByRole('link', { name: 'Kalıcı link' })).toHaveAttribute('href', /^\/okuma\/[a-z0-9-]+$/);

  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  // E tuşu da açar (karakter hâlâ kapıda).
  await page.keyboard.press('e');
  await expect(page.getByRole('dialog', { name: 'Han' })).toBeVisible();
});

test('dört mekân keşfedilince iletişim paneli açılır, ilerleme kalıcı', async ({ page }) => {
  test.setTimeout(180_000); // dört panel + ödül + yeniden yükleme; paralel headless'ta yavaş
  await hazir(page);
  for (const ad of Object.keys(mekanlar) as Ad[]) {
    await ac(page, ad);
    await page.getByRole('button', { name: 'Kapat' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
  }
  await expect(page.getByRole('dialog', { name: 'Dört mekânı da gezdin' })).toBeVisible({ timeout: 10_000 });
  await expect(page.locator('.sayac')).toContainText('4 / 4');

  await hazir(page);
  await expect(page.locator('.sayac')).toContainText('4 / 4');
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('düz sayfadan dönüşte karakter o mekânın kapısında başlar', async ({ page }) => {
  await hazir(page, '/?donus=okuma');
  expect(await page.evaluate(() => (window as unknown as { __dunya: { hex: () => unknown } }).__dunya.hex())).toEqual({ q: -2, r: 0 });
  await expect(page).toHaveURL(/\/$/);
});

test('yetenekler panelde doğrudan listelenir', async ({ page }) => {
  await hazir(page);
  await ac(page, 'Demirhane');
  await expect(page.getByRole('dialog').getByRole('img', { name: /Seviye \d \/ 5/ }).first()).toBeVisible();
});
