import { expect, test } from '@playwright/test';

type Hex = { q: number; r: number };
declare global {
  interface Window {
    __dunya: { hex: () => Hex; git: (x: number, z: number) => number; cizim: () => number };
  }
}

const S = 4 / Math.sqrt(3);
const dunyaya = (h: Hex) => ({ x: S * Math.sqrt(3) * (h.q + h.r / 2), z: S * 1.5 * h.r });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html.dunya-hazir')).toBeAttached({ timeout: 30_000 });
});

test('dünya hazır olunca statik dizin gizlenir, Dizin linki kalır', async ({ page }) => {
  await expect(page.locator('main h1').first()).toBeHidden();
  await expect(page.getByRole('link', { name: 'Dizin' })).toBeVisible();
});

test('çizim çağrısı bütçe içinde (< 150)', async ({ page }) => {
  await expect.poll(() => page.evaluate(() => window.__dunya.cizim()), { timeout: 30_000 }).toBeGreaterThan(0);
  const n = await page.evaluate(() => window.__dunya.cizim());
  console.log('çizim çağrısı:', n);
  expect(n).toBeLessThan(150);
});

test('hedef karoya A* ile yürür, engelin içine girmez', async ({ page }) => {
  const hedef = dunyaya({ q: -2, r: 3 });
  expect(await page.evaluate(({ x, z }) => window.__dunya.git(x, z), hedef)).toBeGreaterThan(0);
  await expect.poll(() => page.evaluate(() => window.__dunya.hex()), { timeout: 30_000 }).toEqual({ q: -2, r: 3 });
  // Bina karosuna (Han, -3,0) tıklanırsa en yakın yürünebilir karoda durur.
  const han = dunyaya({ q: -3, r: 0 });
  await page.evaluate(({ x, z }) => window.__dunya.git(x, z), han);
  await expect.poll(() => page.evaluate(() => window.__dunya.hex()), { timeout: 15_000 }).not.toEqual({ q: -2, r: 3 });
  const son = await page.evaluate(() => window.__dunya.hex());
  expect(son).not.toEqual({ q: -3, r: 0 });
});

test('yere tıklayınca karakter yürür', async ({ page }) => {
  const once = await page.evaluate(() => window.__dunya.hex());
  const kutu = (await page.locator('.dunya-kok canvas').boundingBox())!;
  await page.mouse.click(kutu.x + kutu.width * 0.3, kutu.y + kutu.height * 0.75);
  await expect.poll(() => page.evaluate(() => window.__dunya.hex()), { timeout: 15_000 }).not.toEqual(once);
});

test('klavye ile yürür', async ({ page, isMobile }) => {
  test.skip(isMobile, 'mobilde klavye yok');
  const once = await page.evaluate(() => window.__dunya.hex());
  await page.locator('.dunya-kok canvas').focus();
  // Headless'ta kare hızı düşük (dt 0,1'de kırpılıyor); tuşu karakter karo değiştirene dek basılı tut.
  await page.keyboard.down('ArrowRight');
  await expect.poll(() => page.evaluate(() => window.__dunya.hex()), { timeout: 15_000 }).not.toEqual(once);
  await page.keyboard.up('ArrowRight');
  await page.screenshot({ path: 'test-results/dunya.png' });
});
