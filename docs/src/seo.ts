import { allPages, type PageEntry } from './docsConfig';
import { HOME_SLUG, SITE_NAME, SITE_URL } from './site';
import { promoVideo, promoVideoUrls, sitemapVideoTag, videoObject } from './video';

const HOME_TITLE = 'KVMB Data Table: React Data Grid for Mantine';
const HOME_DESCRIPTION =
  'KVMB Data Table (@kvmb/react-data-grid) is the KVMB React data grid for Mantine: sorting, filtering, inline editing, virtualization and Excel export. Guide, live examples and API.';
const PRODUCT_NAME = 'KVMB Data Table';
const PACKAGE_NAME = '@kvmb/react-data-grid';
const NPM_URL = 'https://www.npmjs.com/package/@kvmb/react-data-grid';
const LOGO = { '@type': 'ImageObject', url: `${SITE_URL}/icon-512.png`, width: 512, height: 512 };
const REPOSITORY = 'https://github.com/KathiravanBCS/Kvmb-Date-Table';

const absolute = (slug: string) => (slug === HOME_SLUG ? `${SITE_URL}/` : `${SITE_URL}/${slug}`);

export function pageTitle(page: PageEntry): string {
  return page.slug === HOME_SLUG ? HOME_TITLE : `${page.label} | ${PRODUCT_NAME} (React Data Grid)`;
}

export function pageDescription(page: PageEntry): string {
  if (page.slug === HOME_SLUG) return HOME_DESCRIPTION;
  return `${page.description} Guide and code for ${PRODUCT_NAME}, the KVMB React data grid for Mantine (${PACKAGE_NAME}).`;
}

function structuredData(page: PageEntry): object {
  const organization = { '@id': `${SITE_URL}/#organization` };
  if (page.slug === HOME_SLUG) {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': `${SITE_URL}/#website`,
          name: SITE_NAME,
          alternateName: [PRODUCT_NAME, 'KVMB React Data Grid', PACKAGE_NAME, new URL(SITE_URL).hostname],
          description: HOME_DESCRIPTION,
          inLanguage: 'en',
          url: `${SITE_URL}/`,
          publisher: organization,
        },
        {
          '@type': 'Organization',
          ...organization,
          name: SITE_NAME,
          url: `${SITE_URL}/`,
          logo: LOGO,
          image: LOGO,
          sameAs: [REPOSITORY, NPM_URL],
        },
        videoObject(),
        {
          '@type': 'SoftwareSourceCode',
          '@id': `${SITE_URL}/#software`,
          name: PRODUCT_NAME,
          alternateName: ['KVMB React Data Grid', PACKAGE_NAME],
          image: LOGO,
          sameAs: [REPOSITORY, NPM_URL],
          keywords: 'KVMB Data Table, KVMB React Data Grid, @kvmb/react-data-grid, React data table, React data grid, Mantine table',
          description: HOME_DESCRIPTION,
          url: `${SITE_URL}/`,
          codeRepository: REPOSITORY,
          programmingLanguage: 'TypeScript',
          runtimePlatform: 'React',
          license: 'https://opensource.org/licenses/MIT',
          author: organization,
        },
      ],
    };
  }
  const breadcrumbs = {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: page.label, item: absolute(page.slug) },
    ],
  };
  if (page.slug === promoVideo.slug) {
    return {
      '@context': 'https://schema.org',
      '@graph': [{ ...videoObject(), mainEntityOfPage: absolute(page.slug) }, breadcrumbs],
    };
  }
  return { '@context': 'https://schema.org', ...breadcrumbs };
}

const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Everything search engines and link previews read, for the `<head>` of one prerendered page. */
export function headTags(page: PageEntry): string {
  const title = escapeHtml(pageTitle(page));
  const description = escapeHtml(pageDescription(page));
  const url = absolute(page.slug);
  const image = page.slug === promoVideo.slug ? promoVideoUrls.thumbnail : `${SITE_URL}/social-card.png`;
  const imageSize = page.slug === promoVideo.slug ? [promoVideo.width, promoVideo.height] : [1200, 630];
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${page.slug === HOME_SLUG ? 'website' : 'article'}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="${imageSize[0]}" />`,
    `<meta property="og:image:height" content="${imageSize[1]}" />`,
    `<meta property="og:image:alt" content="KVMB Data Table, React data grid for Mantine" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    ...(page.slug === promoVideo.slug ? videoMetaTags() : []),
    `<script type="application/ld+json">${JSON.stringify(structuredData(page)).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');
}

function videoMetaTags(): string[] {
  return [
    `<meta property="og:video" content="${promoVideoUrls.content}" />`,
    `<meta property="og:video:secure_url" content="${promoVideoUrls.content}" />`,
    `<meta property="og:video:type" content="video/mp4" />`,
    `<meta property="og:video:width" content="${promoVideo.width}" />`,
    `<meta property="og:video:height" content="${promoVideo.height}" />`,
  ];
}

/** Keeps the head in step while someone moves between pages without a reload. */
export function updateHead(page: PageEntry) {
  document.title = pageTitle(page);
  document.querySelector('meta[name="description"]')?.setAttribute('content', pageDescription(page));
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', absolute(page.slug));
}

export function sitemap(): string {
  const urls = allPages.map((page) =>
    page.slug === promoVideo.slug
      ? `  <url>\n    <loc>${absolute(page.slug)}</loc>\n${sitemapVideoTag()}\n  </url>`
      : `  <url><loc>${absolute(page.slug)}</loc></url>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n${urls.join('\n')}\n</urlset>\n`;
}

export const robots = `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
