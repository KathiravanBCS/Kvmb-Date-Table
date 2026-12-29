import type { ReactNode } from 'react';

/** One status/bucket column returned by the server in display order. */
export interface RollupGroupColumn {
  key: string;
  label: string;
}

/** Server-computed count for a single filter chip inside an expanded row. */
export interface RollupChipCount {
  key: string;
  label: string;
  count: number;
}

/** One rolled-up summary row returned by the server (e.g. a category, vendor, or hub). */
export interface RollupGroupRow<TChild> {
  id: string | number;
  label: string;
  /** Total records in this group (counted once per group). */
  total: number;
  /** Record count per status column key. */
  byGroup: Record<string, number>;
  /** Number of overdue/late records in this group. */
  late: number;
  /** Monetary or numeric sum for this group. */
  amount: number;
  /** Optional server-computed counts for filter chips (keeps chips aligned with totals). */
  chipCounts?: RollupChipCount[];
  /** Sample of the most urgent child records. */
  children: TChild[];
  /** Number of matching records omitted from `children` (`total - children.length`). */
  moreCount: number;
  /** Target URL for the "View all" button (e.g. `/orders?category=electronics`). */
  route: string;
}

/** Aggregate totals returned for the table footer row. */
export interface RollupTotals {
  total: number;
  byGroup: Record<string, number>;
  late: number;
  amount: number;
}

/** Complete Layer-1 server response payload for a grouped rollup table. */
export interface RollupResult<TChild> {
  /** Status columns in display order. */
  groups: RollupGroupColumn[];
  /** Top-N rolled-up rows sorted by count descending. */
  rows: RollupGroupRow<TChild>[];
  /** Number of additional groups omitted beyond the top-N limit. */
  hiddenGroups: number;
  /** True when at least one record belonged to more than one group. */
  overlapping?: boolean;
  /** Footer totals computed on the server (deduplicated across overlapping groups). */
  footer?: RollupTotals;
}

/** Generic column definition for `RollupTable` (domain-agnostic). */
export interface RollupColumn {
  key: string;
  label: ReactNode;
  align?: 'left' | 'center' | 'right';
  width?: number | string;
}

/** Generic row descriptor for `RollupTable` (domain-agnostic). */
export interface RollupRow {
  key: string;
  /** Whether the expandable `panel` is currently shown beneath this row. */
  open?: boolean;
  /** Cells aligned with `columns` (rendered in `<table>` mode). */
  cells: ReactNode[];
  /** Card content rendered when container width is below `cardsBelow`. */
  card: ReactNode;
  /** Optional full-width `colSpan` panel shown under the row when `open` is true. */
  panel?: ReactNode;
  /** Accessible name used when focusing or announcing the row. */
  label?: string;
}

/** Active expansion entry managed by `useExpansion`. */
export interface RollupExpansionState {
  key: string;
  filter: string;
}
