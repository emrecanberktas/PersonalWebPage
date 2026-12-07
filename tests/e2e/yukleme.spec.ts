import { expect, test } from '@playwright/test';

test('yavaş 4G: yükleme ekranı ve okuma linki görünür, dünya gelince kalkar', async ({ page }) => {
  test.setTimeout(120_000);
  // Lighthouse'un "Slow 4G" profili: 150 ms gecikme, 1,6 Mbit/sn indirme.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  });
  await page.goto('/', { waitUntil: 'commit' });
  const ekran = page.locator('.yukleme');
  await expect(ekran).toBeVisible();
  await expect(ekran.getByRole('link', { name: 'Sadece okumak istiyorum' })).toHaveAttribute('href', '/dizin');
  await expect(page.locator('html.dunya-hazir')).toBeAttached({ timeout: 100_000 });
  await expect(ekran).toBeHidden();
});

test('WebGL yoksa yükleme ekranı çıkmaz, dizin görünür', async ({ page }) => {
  await page.addInitScript(() => {
    const asil = HTMLCanvasElement.prototype.getContext;
    // @ts-expect-error test: webgl bağlamlarını yok say
    HTMLCanvasElement.prototype.getContext = function (tur: string, ...r: unknown[]) {
      return tur.startsWith('webgl') ? null : asil.call(this, tur, ...r);
    };
  });
  await page.goto('/');
  await expect(page.locator('.yukleme')).toBeHidden();
  await expect(page.getByRole('heading', { level: 1, name: 'Kâtibin Köyü' })).toBeVisible();
  await page.waitForTimeout(1000);
  await expect(page.locator('html.dunya-hazir')).not.toBeAttached();
});

test.describe('JS kapalı', () => {
  test.use({ javaScriptEnabled: false });
  test('dizin görünür, yükleme ekranı yok', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.yukleme')).toBeHidden();
    await expect(page.getByRole('heading', { level: 1, name: 'Kâtibin Köyü' })).toBeVisible();
  });
});
