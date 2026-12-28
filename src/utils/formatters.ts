/** Locale-aware value formatters. `locale` is a BCP 47 tag (`'en-IN'` groups by lakhs and crores); the browser default applies when omitted. */

const numberFormats = new Map<string, Intl.NumberFormat>();

function numberFormat(locale: string | undefined, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = `${locale ?? ''}|${JSON.stringify(options)}`;
  let format = numberFormats.get(key);
  if (!format) {
    format = new Intl.NumberFormat(locale, options);
    numberFormats.set(key, format);
  }
  return format;
}

function toFiniteNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : null;
}

/** `1234567.5` → `1,234,567.5` (`12,34,567.5` in `en-IN`). Returns `''` for empty or non-numeric values. */
export function formatNumber(value: unknown, locale?: string, options: Intl.NumberFormatOptions = {}): string {
  const n = toFiniteNumber(value);
  return n === null ? '' : numberFormat(locale, options).format(n);
}

/** Formats an amount in `currency` (an ISO 4217 code such as `'INR'`). */
export function formatCurrency(value: unknown, currency: string, locale?: string, options: Intl.NumberFormatOptions = {}): string {
  return formatNumber(value, locale, { style: 'currency', currency, ...options });
}

/** Formats a ratio as a percentage: `0.068` → `6.8%`. */
export function formatPercent(value: unknown, locale?: string, options: Intl.NumberFormatOptions = {}): string {
  return formatNumber(value, locale, { style: 'percent', maximumFractionDigits: 2, ...options });
}

/** Formats a `Date`, timestamp or date string. Plain `YYYY-MM-DD` strings are read as calendar dates, without time zone shifts. */
export function formatDate(value: unknown, locale?: string, options: Intl.DateTimeFormatOptions = {}): string {
  if (value === null || value === undefined || value === '') return '';
  const plain = typeof value === 'string' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(value) : null;
  const date = plain ? new Date(Number(plain[1]), Number(plain[2]) - 1, Number(plain[3])) : new Date(value as string | number | Date);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString(locale, options);
}
