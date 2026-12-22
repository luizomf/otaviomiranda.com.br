import { expect, test } from '@playwright/test';

test('the theme toggle turns a page dark and the choice survives navigation', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/contacts/');

  const nav = page.locator('nav.nav a').first();
  const section = page.locator('#contacts-page');
  await expect(section).toHaveCSS('color-scheme', 'light');
  const lightLink = await nav.evaluate(el => getComputedStyle(el).color);

  await page.locator('.theme-toggle').click();
  await expect(section).toHaveCSS('color-scheme', 'dark');
  await expect(section).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await expect(nav).not.toHaveCSS('color', lightLink);

  await page.goto('/blog/1/');
  await expect(page.locator('#theme-mode')).toBeChecked();
  await expect(page.locator('#blog-archive')).toHaveCSS('color-scheme', 'dark');
});

test('without a saved choice the page follows the system theme', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/contacts/');
  await expect(page.locator('#contacts-page')).toHaveCSS(
    'color-scheme',
    'dark',
  );

  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('#contacts-page')).toHaveCSS(
    'color-scheme',
    'light',
  );
});
