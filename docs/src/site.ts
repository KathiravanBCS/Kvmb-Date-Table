/** Public address of the docs. Search engines are always pointed here, also from preview or mirror hosts. */
export const SITE_URL = 'https://kvmb-data-table.kathiravanvittobha.com';
/** The name Google shows above a result. */
export const SITE_NAME = 'KVMB';
export const HOME_SLUG = 'getting-started';

const base = import.meta.env.BASE_URL;

/** Address of a docs page inside the site, e.g. `/sorting`. The first page is the home page. */
export const pagePath = (slug: string) => (slug === HOME_SLUG ? base : `${base}${slug}`);

/** The page a path points to. */
export function slugFromPath(pathname: string): string {
  const rest = pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
  return rest.replace(/^\/+|\/+$/g, '') || HOME_SLUG;
}

/** Links from before pages had their own address, e.g. `/#/sorting`. Returns the new address, or null. */
export function legacyTarget(hash: string): string | null {
  const match = /^#\/([^#?]*)(\?[^#]*)?(#.*)?$/.exec(hash);
  if (!match) return null;
  return `${pagePath(match[1].replace(/\/+$/, '') || HOME_SLUG)}${match[2] ?? ''}${match[3] ?? ''}`;
}
