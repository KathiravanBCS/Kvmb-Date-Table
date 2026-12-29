import { expect, test } from '@playwright/test';

const site = 'https://kvmb-data-table.kathiravanvittobha.com';

test('every page in the sitemap has its own readable HTML, title and description', async ({ request }) => {
  expect(await (await request.get('/robots.txt')).text()).toContain(`Sitemap: ${site}/sitemap.xml`);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(urls.length).toBeGreaterThan(50);

  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const url of urls) {
    const path = new URL(url).pathname;
    const html = await (await request.get(path === '/' ? path : `${path}/`)).text();
    expect(html).toContain(`<link rel="canonical" href="${url}" />`);
    expect(html.match(/<title>/g), url).toHaveLength(1);
    expect(html.match(/<h1/g), url).toHaveLength(1);
    expect(html, url).not.toContain('href="#/');
    titles.add(/<title>([^<]+)/.exec(html)![1]);
    descriptions.add(/name="description" content="([^"]+)/.exec(html)![1]);
    JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/.exec(html)![1]);
  }
  expect(titles.size).toBe(urls.length);
  expect(descriptions.size).toBe(urls.length);
});

test('the home page names the site for search engines', async ({ request }) => {
  const html = await (await request.get('/')).text();
  const data = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/.exec(html)![1]);
  expect(data['@graph'][0]).toMatchObject({ '@type': 'WebSite', name: 'KVMB', url: `${site}/` });
  expect(html).toContain('<meta property="og:site_name" content="KVMB" />');
});

test('old links still open the right page', async ({ page }) => {
  await page.goto('/#/sorting');
  await expect(page).toHaveURL('/sorting');
  await expect(page.getByRole('heading', { level: 1, name: 'Sorting' })).toBeVisible();
});

test('moving between pages does not reload, and Back returns', async ({ page }) => {
  await page.goto('/sorting');
  await page.evaluate(() => Object.assign(window, { sameDocument: true }));
  await page.getByRole('navigation', { name: 'Documentation' }).getByRole('link', { name: 'Pagination' }).click();
  await expect(page).toHaveURL('/pagination');
  await expect(page).toHaveTitle('Pagination - KVMB React Data Table');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Sorting' })).toBeVisible();
  expect(await page.evaluate(() => 'sameDocument' in window)).toBe(true);
});
