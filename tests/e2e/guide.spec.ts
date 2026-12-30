import { expect, test } from '@playwright/test';
import { openPage } from './helpers';

/** Every menu entry, in menu order. */
const slugs = `
  home getting-started first-table how-it-works
  table-properties row-height table-height row-ids table-states
  columns custom-cells format-values default-columns cell-styles column-groups footer-totals column-visibility column-resizing column-ordering column-pinning column-management
  sorting search filtering filter-model custom-operators pagination
  selection row-clicks active-row row-actions row-styling expanding-rows nested-tables tree-data drag-and-drop
  editing edit-validation editors cell-selection context-menu spreadsheet
  toolbar status-bar fullscreen external-toolbar export localization persistence
  async-data infinite-scroll virtualization server-side
  theming styles-api mobile-cards accessibility
  controlled-state grid-api app-table rollup-table recipes complex-example
  api migration troubleshooting
`
  .trim()
  .split(/\s+/);

const withoutPlayground = ['home', 'getting-started', 'recipes', 'api', 'migration', 'troubleshooting'];

test('the menu lists every page once', async ({ page }) => {
  await openPage(page, 'getting-started');
  const links = page.getByRole('navigation', { name: 'Documentation' }).locator('a[href^="/"]');
  expect(await links.evaluateAll((all) => all.map((a) => a.getAttribute('href')?.slice(1) || 'home'))).toEqual(slugs);
});

for (const slug of slugs) {
  test(`docs page "${slug}": no errors, valid links, controls change table and code`, async ({ page }) => {
    test.setTimeout(120_000);
    const errors = await openPage(page, slug);

    const targets = await page
      .locator('main a[href^="/"]')
      .evaluateAll((all) => all.map((a) => a.getAttribute('href')!.slice(1).split(/[#?]/)[0] || 'home'));
    expect(targets.filter((target) => target !== 'video' && !slugs.includes(target))).toEqual([]);

    const playgrounds = page.locator('.docs-playground');
    const count = await playgrounds.count();
    expect(count > 0).toBe(!withoutPlayground.includes(slug));

    for (let i = 0; i < count; i++) {
      const playground = playgrounds.nth(i);
      const code = playground.locator('.docs-play-code');
      await expect(playground.locator('.mdg-root, .mdg-rollup-root').first()).toBeVisible();
      const files = playground.getByRole('tablist', { name: /^Code:/ }).getByRole('tab');

      const readCode = async () => {
        const all: string[] = [];
        for (const file of await files.all()) {
          if ((await file.textContent()) === 'data.ts') continue;
          await file.click();
          all.push(await code.innerText());
        }
        return all.join('\n');
      };

      const controls = playground.locator('.docs-play-control');
      for (let c = 0; c < (await controls.count()); c++) {
        const control = controls.nth(c);
        await playground.getByRole('button', { name: /^Reset example/ }).click();
        // Controls that need another option first are disabled.
        if (await control.locator('input:disabled, [role="slider"][data-disabled]').count()) continue;
        const before = await readCode();
        const hidden = (await control.locator('.docs-play-label code').count()) === 0;
        const toggle = control.getByRole('switch');
        const radios = control.getByRole('radio');
        const range = control.getByRole('slider');
        const select = control.locator('input[aria-haspopup="listbox"]');
        if (await toggle.count()) {
          await toggle.click();
        } else if (await radios.count()) {
          await control.locator('.mantine-SegmentedControl-control:not([data-active]) label').first().click();
        } else if (await range.count()) {
          await range.press(
            (await range.getAttribute('aria-valuenow')) === (await range.getAttribute('aria-valuemax')) ? 'ArrowLeft' : 'ArrowRight',
          );
        } else if (await select.count()) {
          await select.click();
          await page.locator('[role="option"]:not([aria-selected="true"]):visible').first().click();
        } else {
          await control.getByRole('textbox').fill('Changed text');
        }
        // Controls without a property only steer the simulation, e.g. how long a request takes.
        if (!hidden) {
          expect.soft(await readCode(), `code after "${await control.locator('.docs-play-label').innerText()}"`).not.toBe(before);
        }
      }
    }
    expect(errors).toEqual([]);
  });
}

test('an edit is checked, refused with a message, and then saved', async ({ page }) => {
  await openPage(page, 'edit-validation');
  const playground = page.locator('.docs-playground').first();
  const cell = playground.locator('[data-row-index="0"][data-column-id="name"]');
  await cell.dblclick();
  await cell.getByRole('textbox').fill('');
  await cell.getByRole('textbox').press('Enter');
  await expect(page.getByText('Name is required', { exact: true }).first()).toBeVisible();
  await cell.getByRole('textbox').fill('New Name');
  await cell.getByRole('textbox').press('Enter');
  await expect(playground.getByRole('status').filter({ hasText: 'Saved New Name' })).toBeVisible();
  await expect(cell).toHaveText('New Name');
});

test('a failed request shows the error and Retry loads the rows', async ({ page }) => {
  await openPage(page, 'async-data');
  const playground = page.locator('.docs-playground').first();
  const fail = playground.getByRole('switch', { name: 'Request fails' });
  await fail.click();
  await playground.getByRole('button', { name: 'Load people' }).click();
  await expect(playground.getByText('The server did not answer', { exact: true })).toBeVisible();
  await fail.click();
  await playground.getByRole('button', { name: 'Retry' }).click();
  await expect(playground.getByText('Asha Raman')).toBeVisible();
});

test('the complete example combines selection, a bulk action and the row menu', async ({ page }) => {
  await openPage(page, 'complex-example');
  const playground = page.locator('.docs-playground').first();
  const active = playground.locator('[data-row-index="0"][data-column-id="active"]');
  await expect(active).toHaveText('Yes');
  await playground.getByRole('checkbox', { name: 'Select row' }).first().click();
  await playground.getByRole('button', { name: 'Deactivate' }).click();
  await expect(active).toHaveText('No');
  await playground.getByRole('button', { name: 'Row actions' }).first().click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await expect(playground.locator('[data-row-index="0"][data-column-id="name"]')).toHaveText('Ben Carter');
});

test('scrolling to the end loads more rows', async ({ page }) => {
  await openPage(page, 'infinite-scroll');
  const playground = page.locator('.docs-playground').first();
  const table = playground.getByRole('grid');
  await expect(table).toHaveAttribute('aria-rowcount', '21');
  await playground.locator('.mdg-scroll').evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
  await expect(table).toHaveAttribute('aria-rowcount', '41');
});

test('"On this page" keeps the clicked heading highlighted, even near the page end', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 800 });
  await openPage(page, 'footer-totals');
  const toc = page.getByRole('navigation', { name: 'Table of contents' });
  const labels = await toc.locator('.docs-toc-link').allTextContents();
  expect(labels.length).toBeGreaterThan(2);

  for (const label of labels) {
    await toc.getByRole('button', { name: label, exact: true }).click();
    await page.waitForTimeout(900);
    await expect(toc.locator('.docs-toc-link[data-active]')).toHaveText(label);
  }

  // Scrolling by hand from the top walks through every section in order.
  await openPage(page, 'footer-totals');
  const seen: string[] = [];
  for (let i = 0; i < 600; i++) {
    const done = await page.evaluate(async () => {
      window.scrollBy(0, 20);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1;
    });
    const active = await toc.locator('.docs-toc-link[data-active]').textContent();
    if (active && seen[seen.length - 1] !== active) seen.push(active);
    if (done) break;
  }
  await page.waitForTimeout(100);
  const last = await toc.locator('.docs-toc-link[data-active]').textContent();
  if (last && seen[seen.length - 1] !== last) seen.push(last);
  expect(seen).toEqual(labels);
});

test('the home page plays the promo video and links to the guide', async ({ page }) => {
  await openPage(page, 'home');
  const video = page.locator('.docs-home-video video');
  await expect(video).toHaveAttribute('poster', /kvmb-promo-poster\.jpg$/);
  expect(
    await video.evaluate(
      (el: HTMLVideoElement) =>
        new Promise((done) => {
          if (el.readyState >= 1) return done(el.duration);
          el.addEventListener('loadedmetadata', () => done(el.duration), { once: true });
          el.load();
        }),
    ),
  ).toBeGreaterThan(60);
  await expect(page.locator('.docs-home-video track[kind="captions"]')).toHaveCount(1);
  await page.getByRole('link', { name: 'Get started' }).first().click();
  await expect(page).toHaveURL(/\/getting-started$/);
  await expect(page.getByRole('navigation', { name: 'Documentation' }).getByRole('link', { name: 'Home' })).toBeVisible();
});
