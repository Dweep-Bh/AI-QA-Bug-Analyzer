import { test, expect } from './fixtures';

test('dummy login test', async ({ page }) => {
  await page.goto('https://example.com');
  await expect(page.locator('#login-btn')).toBeVisible({ timeout: 3000 });
});