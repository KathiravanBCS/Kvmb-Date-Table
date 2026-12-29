import { allPages, type PageEntry } from './docsConfig';
import { HOME_SLUG, SITE_NAME, SITE_URL } from './site';

const HOME_TITLE = 'KVMB: React data table and data grid for Mantine';
const HOME_DESCRIPTION =
  'KVMB is a React data table for Mantine with sorting, filtering, inline editing, virtualization and Excel export. Beginner guide, live examples and API reference.';
const REPOSITORY = 'https://github.com/KathiravanBCS/Kvmb-Date-Table';

const absolute = (slug: string) => (slug === HOME_SLUG ? `${SITE_URL}/` : `${SITE_URL}/${slug}`);

export function pageTitle(page: PageEntry): string {
  return page.slug === HOME_SLUG ? HOME_TITLE : `${page.label} - ${SITE_NAME} React Data Table`;
}

export function pageDescription(page: PageEntry): string {
  if (page.slug === HOME_SLUG) return HOME_DESCRIPTION;
  return `${page.description} Guide and code for the ${SITE_NAME} React data table for Mantine.`;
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
          alternateName: ['KVMB Data Table', 'KVMB React Data Grid', new URL(SITE_URL).hostname],
          url: `${SITE_URL}/`,
          publisher: organization,
        },
        {
          '@type': 'Organization',
          ...organization,
          name: SITE_NAME,
          url: `${SITE_URL}/`,
          logo: `${SITE_URL}/icon-512.png`,
          sameAs: [REPOSITORY, 'https://www.npmjs.com/package/@kvmb/react-data-grid'],
        },
        {
          '@type': 'SoftwareSourceCode',
          name: '@kvmb/react-data-grid',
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
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: page.label, item: absolute(page.slug) },
    ],
  };
}

const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Everything search engines and link previews read, for the `<head>` of one prerendered page. */
export function headTags(page: PageEntry): string {
  const title = escapeHtml(pageTitle(page));
  const description = escapeHtml(pageDescription(page));
  const url = absolute(page.slug);
  const image = `${SITE_URL}/social-card.png`;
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
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="KVMB, React data table for Mantine" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<script type="application/ld+json">${JSON.stringify(structuredData(page)).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ');
}

/** Keeps the head in step while someone moves between pages without a reload. */
export function updateHead(page: PageEntry) {
  document.title = pageTitle(page);
  document.querySelector('meta[name="description"]')?.setAttribute('content', pageDescription(page));
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', absolute(page.slug));
}

export function sitemap(): string {
  const urls = allPages.map((page) => `  <url><loc>${absolute(page.slug)}</loc></url>`);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

export const robots = `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
