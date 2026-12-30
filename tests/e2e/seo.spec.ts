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
  expect(html).toContain('<h1');
  expect(html).toContain('KVMB Data Table');
});

test('the home page links a favicon Google can show (a multiple of 48px)', async ({ request }) => {
  const html = await (await request.get('/')).text();
  expect(html).toContain('<link rel="icon" href="/favicon-48.png" sizes="48x48" type="image/png" />');
  for (const path of ['/favicon.ico', '/favicon-48.png', '/favicon-96.png']) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
  }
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
  await expect(page).toHaveTitle('Pagination | KVMB Data Table (React Data Grid)');
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Sorting' })).toBeVisible();
  expect(await page.evaluate(() => 'sameDocument' in window)).toBe(true);
});

test('the promo video has a watch page Google can index', async ({ page, request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"');
  expect(sitemap).toContain(`<video:content_loc>${site}/media/kvmb-promo.mp4</video:content_loc>`);

  const html = await (await request.get('/video/')).text();
  const data = JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/.exec(html)![1]);
  const video = data['@graph'].find((item: { '@type': string }) => item['@type'] === 'VideoObject');
  expect(video).toMatchObject({
    duration: 'PT1M13S',
    contentUrl: `${site}/media/kvmb-promo.mp4`,
    thumbnailUrl: [`${site}/media/kvmb-promo-poster.jpg`],
  });
  expect(video.uploadDate).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  expect(html).toContain('<video');
  expect(html).toContain('Transcript');

  const file = await request.head('/media/kvmb-promo.mp4');
  expect(file.status()).toBe(200);
  expect(file.headers()['content-type']).toContain('video/mp4');

  await page.goto('/video?t=40');
  await expect(page.getByRole('heading', { level: 1, name: 'Video tour of KVMB Data Table' })).toBeVisible();
  await expect.poll(() => page.locator('video').evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThanOrEqual(40);
});
