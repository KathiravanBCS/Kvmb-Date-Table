import type {
  RollupChipCount,
  RollupGroupColumn,
  RollupGroupRow,
  RollupResult,
  RollupTotals,
} from './rollup.types';

export interface RollupGroupRef {
  id: string | number;
  label: string;
}

export interface BuildGroupedRollupOptions<TRecord> {
  /** Status columns in display order. */
  groups: RollupGroupColumn[];
  /** Extracts the group(s) a record belongs to (return multiple refs for overlapping groups). */
  getGroups: (record: TRecord) => readonly RollupGroupRef[];
  /** Extracts the status key matching one of `groups[i].key`. */
  getStatus: (record: TRecord) => string;
  /** Returns true if the record is overdue / late. */
  isLate: (record: TRecord) => boolean;
  /** Returns true if the record is still open (defaults to `!closedStatuses.has(status)`). */
  isOpen?: (record: TRecord) => boolean;
  /** Status keys treated as closed when `isOpen` is omitted. */
  closedStatuses?: readonly string[];
  /** Numeric amount summed per group row and footer. */
  getAmount: (record: TRecord) => number;
  /** Sorts children inside each bucket so the most urgent rows appear first. */
  sortChildren?: (a: TRecord, b: TRecord) => number;
  /** Builds the "View all" route for each group row. */
  buildRoute?: (group: RollupGroupRef, filter?: string) => string;
  /** Maximum number of group rows to return (sorted by count desc). Default `12`. */
  topN?: number;
  /** Maximum number of sample child rows embedded per group. Default `6`. */
  sampleSize?: number;
  /** Optional labels for the built-in summary chips. */
  chipLabels?: {
    open?: string;
    late?: string;
    all?: string;
  };
}

function emptyByGroup(groups: readonly RollupGroupColumn[]): Record<string, number> {
  const map: Record<string, number> = {};
  for (const g of groups) map[g.key] = 0;
  return map;
}

/**
 * Pure single-pass grouping helper suitable for Node/NestJS backends or tests.
 *
 * Counts each record at most once per group, detects overlapping group membership,
 * computes server-ready per-chip counts, caps rows to `topN`, and embeds the top
 * `sampleSize` most urgent children with `moreCount`.
 */
export function buildGroupedRollup<TRecord>(
  records: readonly TRecord[],
  options: BuildGroupedRollupOptions<TRecord>,
): RollupResult<TRecord> {
  const {
    groups,
    getGroups,
    getStatus,
    isLate,
    closedStatuses = [],
    getAmount,
    sortChildren,
    buildRoute = (group) => `?category=${encodeURIComponent(String(group.id))}`,
    topN = 12,
    sampleSize = 6,
    chipLabels,
  } = options;

  const closedSet = new Set(closedStatuses);
  const checkOpen = options.isOpen ?? ((record: TRecord) => !closedSet.has(getStatus(record)));

  interface Bucket {
    id: string | number;
    label: string;
    total: number;
    byGroup: Record<string, number>;
    late: number;
    open: number;
    amount: number;
    records: TRecord[];
  }

  const buckets = new Map<string | number, Bucket>();
  const footer: RollupTotals = {
    total: 0,
    byGroup: emptyByGroup(groups),
    late: 0,
    amount: 0,
  };
  let overlapping = false;

  for (const record of records) {
    const status = getStatus(record);
    const late = isLate(record);
    const open = checkOpen(record);
    const amount = getAmount(record);
    const refs = getGroups(record);

    const counted = new Set<string | number>();
    let matchedCount = 0;

    for (const ref of refs) {
      if (counted.has(ref.id)) continue;
      counted.add(ref.id);
      matchedCount += 1;

      let bucket = buckets.get(ref.id);
      if (!bucket) {
        bucket = {
          id: ref.id,
          label: ref.label,
          total: 0,
          byGroup: emptyByGroup(groups),
          late: 0,
          open: 0,
          amount: 0,
          records: [],
        };
        buckets.set(ref.id, bucket);
      }

      bucket.total += 1;
      bucket.byGroup[status] = (bucket.byGroup[status] ?? 0) + 1;
      if (late) bucket.late += 1;
      if (open) bucket.open += 1;
      bucket.amount += amount;
      bucket.records.push(record);
    }

    if (matchedCount > 1) overlapping = true;
    if (matchedCount > 0) {
      footer.total += 1;
      footer.byGroup[status] = (footer.byGroup[status] ?? 0) + 1;
      if (late) footer.late += 1;
      footer.amount += amount;
    }
  }

  const sortedBuckets = Array.from(buckets.values()).sort(
    (a, b) => b.total - a.total || b.late - a.late || a.label.localeCompare(b.label),
  );

  const visibleBuckets = sortedBuckets.slice(0, Math.max(0, topN));
  const hiddenGroups = Math.max(0, sortedBuckets.length - visibleBuckets.length);

  const rows: RollupGroupRow<TRecord>[] = visibleBuckets.map((bucket) => {
    const ordered = sortChildren ? [...bucket.records].sort(sortChildren) : bucket.records;
    const children = ordered.slice(0, Math.max(0, sampleSize));
    const chipCounts: RollupChipCount[] = [
      { key: 'OPEN', label: chipLabels?.open ?? 'Open', count: bucket.open },
      { key: 'LATE', label: chipLabels?.late ?? 'Late', count: bucket.late },
      { key: 'ALL', label: chipLabels?.all ?? 'All', count: bucket.total },
      ...groups.map((g) => ({
        key: g.key,
        label: g.label,
        count: bucket.byGroup[g.key] ?? 0,
      })),
    ];

    return {
      id: bucket.id,
      label: bucket.label,
      total: bucket.total,
      byGroup: bucket.byGroup,
      late: bucket.late,
      amount: bucket.amount,
      chipCounts,
      children,
      moreCount: Math.max(0, bucket.total - children.length),
      route: buildRoute({ id: bucket.id, label: bucket.label }),
    };
  });

  return {
    groups,
    rows,
    hiddenGroups,
    overlapping,
    footer,
  };
}

/** Appends `category` and optional `status` filter params to a rollup route URL. */
export function buildRollupRoute(basePath: string, categoryId: string | number, status?: string): string {
  const params = new URLSearchParams();
  params.set('category', String(categoryId));
  if (status && status !== 'ALL') params.set('status', status);
  const sep = basePath.includes('?') ? '&' : '?';
  return `${basePath}${sep}${params.toString()}`;
}

function csvEscape(value: string | number | boolean | null | undefined): string {
  const text = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

/** Converts a `RollupResult` summary into RFC 4180 CSV text. */
export function rollupToCsv<TChild>(
  result: RollupResult<TChild>,
  options: { categoryLabel?: string; totalLabel?: string; lateLabel?: string; amountLabel?: string } = {},
): string {
  const {
    categoryLabel = 'Group',
    totalLabel = 'Total',
    lateLabel = 'Late',
    amountLabel = 'Amount',
  } = options;

  const header = [categoryLabel, totalLabel, ...result.groups.map((g) => g.label), lateLabel, amountLabel];
  const lines = [header.map(csvEscape).join(',')];

  for (const row of result.rows) {
    lines.push(
      [
        row.label,
        row.total,
        ...result.groups.map((g) => row.byGroup[g.key] ?? 0),
        row.late,
        row.amount,
      ]
        .map(csvEscape)
        .join(','),
    );
  }

  if (result.footer) {
    lines.push(
      [
        'Total',
        result.footer.total,
        ...result.groups.map((g) => result.footer!.byGroup[g.key] ?? 0),
        result.footer.late,
        result.footer.amount,
      ]
        .map(csvEscape)
        .join(','),
    );
  }

  return lines.join('\r\n');
}

/** Triggers a browser download for a `RollupResult` CSV summary. */
export function exportRollupCsv<TChild>(
  result: RollupResult<TChild>,
  filename = 'rollup-summary.csv',
  options?: { categoryLabel?: string; totalLabel?: string; lateLabel?: string; amountLabel?: string },
): string {
  const csv = rollupToCsv(result, options);
  if (typeof document !== 'undefined' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
  return csv;
}
