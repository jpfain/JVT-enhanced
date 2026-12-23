const { test, expect } = require('@playwright/test');

async function waitForHome(page) {
  await page.goto('/');
  await expect(page.locator('#home-card')).toBeVisible({ timeout: 5_000 });
}

test('browser test runner passes all checks', async ({ page }) => {
  await page.goto('/tests.html');
  await expect(page.locator('#test-output')).toContainText('PASS:');
  await expect(page.locator('#test-output')).not.toContainText('FAIL:');
});

test('rejects malformed age and year input', async ({ page }) => {
  await waitForHome(page);

  await page.locator('#home-age-btn').click();
  await page.locator('#age').fill('12abc');
  await page.locator('#age-calc-btn').click();
  await expect(page.locator('#age-error')).toHaveText('Please enter digits only (0–9).');
  await expect(page.locator('#age')).toHaveAttribute('aria-invalid', 'true');

  await page.locator('#age-home-btn').click();
  await page.locator('#home-bce-btn').click();
  await page.locator('#yearInput').fill('607abc');
  await page.locator('#calcBtn').click();
  await expect(page.locator('#resultBCE')).toHaveText('Please enter a valid year.');
  await expect(page.locator('#yearInput')).toHaveAttribute('aria-invalid', 'true');
});

test('calculates a valid BCE/CE year', async ({ page }) => {
  await waitForHome(page);
  await page.locator('#home-bce-btn').click();
  await page.locator('#yearInput').fill('607');
  await page.locator('#calcBtn').click();

  await expect(page.locator('#resultBCE')).toContainText('607 CE');
  await expect(page.locator('#ratio')).toContainText('In Jehovah’s view');
  await expect(page.locator('#yearInput')).not.toHaveAttribute('aria-invalid', 'true');
});

test('returns from the article modal to the main modal', async ({ page }) => {
  await waitForHome(page);
  await page.locator('#home-info-btn').click();
  await expect(page.locator('#infoModal')).toHaveAttribute('aria-hidden', 'false');

  await page.locator('#open-article-modal-1').click();
  await expect(page.locator('#articleModal1')).toHaveAttribute('aria-hidden', 'false');
  await expect(page.locator('#infoModal')).toHaveAttribute('aria-hidden', 'true');

  await page.locator('#article-close-btn-1').click();
  await expect(page.locator('#articleModal1')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('#infoModal')).toHaveAttribute('aria-hidden', 'false');
});

test('registers the service worker and creates the current cache', async ({ page }) => {
  await waitForHome(page);
  await page.waitForFunction(() => 'serviceWorker' in navigator);

  const result = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    return {
      scriptURL: registration.active && registration.active.scriptURL,
      cacheKeys: await caches.keys()
    };
  });

  expect(result.scriptURL).toBe('http://127.0.0.1:8000/service-worker.js');
  expect(result.cacheKeys).toContain('jvt-cache-v7');
});

test('loads the cached app shell while offline', async ({ page, context }) => {
  await waitForHome(page);
  await page.waitForFunction(() => navigator.serviceWorker.controller);

  await context.setOffline(true);
  await page.reload();

  await expect(page.locator('#home-card')).toBeVisible({ timeout: 5_000 });
  await expect(page).toHaveTitle("Jehovah's View of Time - Enhanced");

  await page.locator('#home-age-btn').click();
  await page.locator('#age').fill('41.656');
  await page.locator('#age-calc-btn').click();
  await expect(page.locator('#result')).toHaveText('1 hour 0 minutes', { timeout: 3_000 });
});
