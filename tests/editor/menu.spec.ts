import { expect, test } from '@playwright/test';

for (const width of [320, 360, 430, 768]) {
  test(`the whole menu fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    await page.goto('/tutoriais/');

    for (const item of [
      page.getByRole('link', { name: 'Tutoriais', exact: true }),
      page.locator('.site-search'),
    ]) {
      const box = await item.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    }
  });
}
