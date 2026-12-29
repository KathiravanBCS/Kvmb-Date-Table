/**
 * Turns the props of a live example into source code. The playground renders and prints the
 * same object, so the code shown to the reader cannot drift from the table above it.
 */

/** A live value together with the source that produces it (functions, JSX, imported constants). */
export class Raw {
  constructor(
    readonly value: unknown,
    readonly code: string,
  ) {}
}

export const raw = (value: unknown, code: string) => new Raw(value, code);

export type Spec = Record<string, unknown>;

const MAX_INLINE = 92;

const isPlain = (value: unknown): value is Spec =>
  !!value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype && !('$$typeof' in value);

/** Replaces every `raw()` by its live value. */
export function unwrap<T = unknown>(value: unknown): T {
  if (value instanceof Raw) return value.value as T;
  if (Array.isArray(value)) return value.map((item) => unwrap(item)) as T;
  if (isPlain(value)) {
    const entries = Object.entries(value).map(([key, item]) => [key, unwrap(item)] as const);
    return Object.fromEntries(entries.filter(([, item]) => item !== undefined)) as T;
  }
  return value as T;
}

export const indent = (code: string, spaces: number) => code.replace(/\n(?=[^\n])/g, `\n${' '.repeat(spaces)}`);

const quote = (text: string) => `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n')}'`;
const propertyName = (key: string) => (/^[A-Za-z_$][\w$]*$/.test(key) ? key : quote(key));

/** Prints a value as TypeScript, on one line when it is short. */
export function toCode(value: unknown): string {
  if (value instanceof Raw) return value.code;
  if (typeof value === 'string') return quote(value);
  if (Array.isArray(value)) return wrapItems('[', ']', value.map(toCode), false);
  if (isPlain(value)) {
    const parts = Object.entries(value)
      .filter(([, item]) => item !== undefined)
      .map(([key, item]) => {
        const code = toCode(item);
        return code === key ? key : `${propertyName(key)}: ${code}`;
      });
    return wrapItems('{', '}', parts, true);
  }
  return String(value);
}

function wrapItems(open: string, close: string, parts: string[], pad: boolean): string {
  if (!parts.length) return open + close;
  const line = parts.join(', ');
  if (line.length <= MAX_INLINE && !line.includes('\n')) return pad ? `${open} ${line} ${close}` : open + line + close;
  return `${open}\n${parts.map((part) => `  ${indent(part, 2)},`).join('\n')}\n${close}`;
}

/** Grid defaults. A prop that equals its default is left out of the code, as you would do by hand. */
const DEFAULTS: Record<string, unknown> = {
  withBorder: true,
  withRowBorders: true,
  highlightOnHover: true,
  stickyHeader: true,
  enableSorting: true,
  enableMultiSort: true,
  enableHiding: true,
  enableDensityToggle: true,
  enableToolbar: true,
  enableKeyboardNavigation: true,
  // Both follow `enableFiltering`, which every example that sets them turns on.
  enableGlobalFilter: true,
  enableFilterBuilder: true,
  showFilterChips: true,
  showSelectionColumn: true,
  showSelectAll: true,
  optimisticUpdates: true,
  hasMore: true,
  density: 'standard',
  layoutMode: 'fill',
  selectionMode: 'multiple',
  editMode: 'cell',
  editTrigger: 'doubleClick',
  overscan: 8,
  skeletonRows: 8,
  loadMoreThreshold: 200,
  globalFilterDebounce: 250,
};

/** Prints props as JSX attributes, one per line. */
export function toAttributes(props: Spec): string[] {
  return Object.entries(props)
    .filter(([name, value]) => value !== undefined && value !== (name in DEFAULTS ? DEFAULTS[name] : false))
    .map(([name, value]) => {
      const code = toCode(value);
      if (code === 'true') return name;
      if (typeof value === 'string' && !/["\\\n]/.test(value)) return `${name}="${value}"`;
      return `${name}={${code}}`;
    });
}
