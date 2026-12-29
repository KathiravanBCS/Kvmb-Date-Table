import { expect, type Page } from '@playwright/test';

export async function openPage(page: Page, slug: string) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  await page.goto(slug === 'getting-started' ? '/' : `/${slug}`);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  // Tests use the complete example, which follows the guide.
  if (await demo(page).count()) await demo(page).evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }));
  return errors;
}

/** The page's complete example. Guides put playgrounds above it. */
export function demo(page: Page) {
  return page.locator('.docs-demo:not(.docs-playground)').first();
}

/** First grid (or treegrid) of the complete example. */
export function grid(page: Page) {
  return demo(page).locator('[role="grid"], [role="treegrid"]').first();
}

export async function bodyColumn(page: Page, columnId: string) {
  return grid(page).locator(`.mdg-tbody [role="gridcell"][data-column-id="${columnId}"]`).allInnerTexts();
}
