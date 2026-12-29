import { renderToString } from 'react-dom/server';
import { allPages } from './docsConfig';
import { Root } from './Root';
import { headTags, robots, sitemap } from './seo';
import { HOME_SLUG } from './site';

/** Every page as ready HTML, so that search engines can read it without running the app. */
export function renderSite() {
  return {
    pages: allPages.map((page) => ({
      file: page.slug === HOME_SLUG ? 'index.html' : `${page.slug}/index.html`,
      head: headTags(page),
      body: renderToString(<Root initialSlug={page.slug} />),
    })),
    robots,
    sitemap: sitemap(),
  };
}
