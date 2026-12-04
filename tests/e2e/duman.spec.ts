import { expect, test } from '@playwright/test';

test('ana sayfa açılıyor', async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.status()).toBe(200);
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
});
