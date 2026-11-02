import { test, expect } from '@playwright/test';

test('the page directory opens a draft and retains navigation', async ({
  page,
  isMobile,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/_dev/pages/');
  await page.keyboard.press('Tab');
  await expect(
    page.getByRole('link', { name: 'Skip to content' }),
  ).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'The next chapter, page by page.',
  );
  await page
    .getByRole('table')
    .getByRole('link', { name: 'Budgeting & Goals' })
    .click();
  await expect(page).toHaveURL(/\/budgeting-goals\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Budgeting & Goals',
  );
  await expect(page.locator('.draft-notice')).toBeVisible();
  if (isMobile) await page.locator('.mobile-menu summary').click();
  await page
    .getByRole('navigation', {
      name: isMobile ? 'Mobile navigation' : 'Main navigation',
      exact: true,
    })
    .getByRole('link', { name: 'Buy', exact: true })
    .click();
  await expect(page).toHaveURL(/\/buyers-guide\/$/);
  expect(errors).toEqual([]);
});

test('components support keyboard disclosure and stay within the viewport', async ({
  page,
}, testInfo) => {
  await page.goto('/_dev/components/');
  const question = page.getByText('How do I add a page?', { exact: true });
  await question.focus();
  await page.keyboard.press('Enter');
  await expect(
    page.getByText('Run npm run page:new with a title', { exact: false }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.keyboard.press('Enter');
  await expect(
    page.getByText('Run npm run page:new with a title', { exact: false }),
  ).not.toBeVisible();
  if (process.env.CAPTURE_PREVIEWS === '1') {
    await page.screenshot({
      path: testInfo.outputPath('components.png'),
      fullPage: true,
    });
  }
});

test('unknown URLs render the useful 404 page', async ({ page }) => {
  const response = await page.goto('/does-not-exist/');
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole('heading', { name: 'A different direction.' }),
  ).toBeVisible();
  await page.getByRole('link', { name: 'Back to home', exact: true }).click();
  await expect(page).toHaveURL('/');
});
