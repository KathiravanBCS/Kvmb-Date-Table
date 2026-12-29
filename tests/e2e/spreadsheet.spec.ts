import { expect, test, type Page } from '@playwright/test';
import { demo, grid, openPage } from './helpers';

const cell = (page: Page, row: number, columnId: string) =>
  grid(page).locator(`.mdg-tbody [data-row-index="${row}"][data-column-id="${columnId}"]`);

async function dragCells(page: Page, from: [number, string], to: [number, string]) {
  // The mouse only reaches cells inside the viewport.
  await grid(page).evaluate((el) => el.scrollIntoView({ block: 'start' }));
  const a = (await cell(page, ...from).boundingBox())!;
  const b = (await cell(page, ...to).boundingBox())!;
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 });
  await page.mouse.up();
}

test('drags over cells and copies them', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openPage(page, 'spreadsheet');
  await dragCells(page, [0, 'customer'], [2, 'region']);
  await expect(grid(page).locator('[data-cell-selected]')).toHaveCount(6);
  await page.keyboard.press('Control+c');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe('Northwind\tNorth\nContoso\tSouth\nFabrikam\tEast');
  await page.keyboard.press('Escape');
  await expect(grid(page).locator('[data-cell-selected]')).toHaveCount(0);
});

test('opens the cell menu at the pointer and filters by value', async ({ page }) => {
  await openPage(page, 'spreadsheet');
  const box = (await cell(page, 1, 'customer').boundingBox())!;
  await page.mouse.click(box.x + 20, box.y + 10, { button: 'right' });
  const menu = page.getByRole('menu', { name: 'Cell actions' });
  await expect(menu).toBeVisible();
  const menuBox = (await menu.boundingBox())!;
  expect(Math.abs(menuBox.x - (box.x + 20))).toBeLessThan(12);
  // Below the pointer, or above it when there is no room.
  const gap = Math.min(Math.abs(menuBox.y - (box.y + 10)), Math.abs(menuBox.y + menuBox.height - (box.y + 10)));
  expect(gap).toBeLessThan(16);
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  await cell(page, 1, 'customer').click({ button: 'right' });
  await page.getByRole('menuitem', { name: 'Filter Customer by this value' }).click();
  await expect(cell(page, 0, 'customer')).toHaveText('Contoso');
  await expect(cell(page, 1, 'customer')).toHaveText('Contoso');
});

test('filter row inputs line up with their columns and stay visible while scrolling', async ({ page }) => {
  await openPage(page, 'spreadsheet');
  const input = grid(page).getByRole('textbox', { name: 'Filter column: Customer' }).or(grid(page).locator('.mdg-filter-row input').nth(1));
  const inputBox = (await input.first().boundingBox())!;
  const cellBox = (await cell(page, 0, 'customer').boundingBox())!;
  expect(inputBox.x).toBeGreaterThanOrEqual(cellBox.x);
  expect(inputBox.x + inputBox.width).toBeLessThanOrEqual(cellBox.x + cellBox.width + 1);
  await demo(page)
    .locator('.mdg-scroll')
    .first()
    .evaluate((el) => el.scrollTo({ top: 500 }));
  await expect.poll(async () => Math.abs((await input.first().boundingBox())!.y - inputBox.y)).toBeLessThan(2);
});

test('full screen fills the window and Escape leaves it', async ({ page }) => {
  await openPage(page, 'spreadsheet');
  const root = demo(page).locator('.mdg-root').first();
  await demo(page).getByRole('button', { name: 'Full screen' }).click();
  const viewport = page.viewportSize()!;
  await expect.poll(async () => (await root.boundingBox())!.width).toBe(viewport.width);
  expect((await root.boundingBox())!.height).toBe(viewport.height);
  expect((await demo(page).locator('.mdg-scroll').first().boundingBox())!.height).toBeGreaterThan(viewport.height * 0.7);
  await page.keyboard.press('Escape');
  await expect(root).not.toHaveAttribute('data-fullscreen');
});

test('the column panel docks beside the rows and groups collapse', async ({ page }) => {
  await openPage(page, 'spreadsheet');
  await demo(page).getByRole('button', { name: 'Columns', exact: true }).first().click();
  const panel = demo(page).getByRole('region', { name: 'Columns' });
  const panelBox = (await panel.boundingBox())!;
  const scrollBox = (await demo(page).locator('.mdg-scroll').first().boundingBox())!;
  expect(panelBox.x).toBeGreaterThanOrEqual(scrollBox.x + scrollBox.width - 1);
  await panel.getByRole('textbox', { name: 'Search columns' }).fill('mar');
  await panel.getByRole('checkbox', { name: 'Margin' }).click();
  await expect(cell(page, 0, 'margin')).toHaveCount(0);
  await panel.getByRole('button', { name: 'Close panel' }).click();
  await demo(page)
    .getByRole('button', { name: /Collapse columns.*Revenue/ })
    .click();
  await expect(cell(page, 0, 'q1')).toHaveCount(0);
  await expect(cell(page, 0, 'total')).toHaveCount(1);
});

test('loads more rows while scrolling and follows the open row', async ({ page }) => {
  const errors = await openPage(page, 'spreadsheet');
  const list = page.getByRole('grid', { name: 'Employees, loaded while scrolling' });
  await expect(list).toHaveAttribute('aria-rowcount', '41'); // header, 40 rows
  await list.locator('xpath=ancestor::*[contains(@class,"mdg-scroll")]').evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
  await expect(list).toHaveAttribute('aria-rowcount', '81');
  await list.locator('xpath=ancestor::*[contains(@class,"mdg-scroll")]').evaluate((el) => el.scrollTo({ top: 0 }));
  const first = list.locator('.mdg-tbody [data-row-index="0"]').first();
  await first.click();
  await page.keyboard.press('ArrowDown');
  await expect(list.locator('[role="row"][data-active]')).toHaveCount(1);
  await expect(list.locator('[role="row"][data-active] [data-row-index="1"]').first()).toBeVisible();
  expect(errors).toEqual([]);
});
