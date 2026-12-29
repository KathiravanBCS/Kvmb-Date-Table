import type { ReactElement } from 'react';
import type { RowData } from '@tanstack/react-table';
import { AppTable, type AppTableProps, type AppTableVariant } from '../components/app-table/AppTable';
import { RollupTable, type RollupTableProps } from '../rollup/RollupTable';
import { DataGridRoot } from './DataGridRoot';
import { DataGridViewInner } from './DataGridView';
import type { DataGridProps } from './grid.types';

export type { DataGridFactory } from './DataGridView';

/** Props for `<DataGrid variant="grid">` (default full-featured data grid). */
export type DataGridStandardProps<TData extends RowData> = DataGridProps<TData> & {
  variant?: 'grid';
};

/** Props for `<DataGrid variant="list" | "simple" | "report">` (flat columns, query, persistence, server mode, mobile cards). */
export type DataGridTableVariantProps<TData extends RowData> = Omit<AppTableProps<TData>, 'variant' | 'rows'> & {
  variant: AppTableVariant;
  /** Row records (alias of `rows` for a consistent API across all variants). */
  data?: TData[];
  rows?: TData[];
};

/** Props for `<DataGrid variant="rollup">` (grouped summary & drill-down table with heat-tinted count cells). */
export type DataGridRollupProps<TChild = unknown> = Omit<RollupTableProps<TChild>, 'label'> & {
  variant: 'rollup';
  label?: string;
  'aria-label'?: string;
};

/**
 * The single unified table component for `@kvmb/react-data-grid`.
 *
 * Choose a preset with `variant`:
 * - `'grid'` (default): full-featured grid (editing, virtualization, drag & drop, tree data, cell selection).
 * - `'list' | 'simple' | 'report'`: flat-column everyday tables with persistence, Query state, server mode, totals, and mobile cards.
 * - `'rollup'`: grouped category × status summary table with heat-tinted count cells, filter chips, and expandable panels.
 */
export function DataGrid<TChild = unknown>(props: DataGridRollupProps<TChild>): ReactElement;
export function DataGrid<TData extends RowData>(props: DataGridTableVariantProps<TData>): ReactElement;
export function DataGrid<TData extends RowData>(props: DataGridStandardProps<TData>): ReactElement;
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- implementation signature unifying the three public overloads
export function DataGrid(props: any): ReactElement {
  if (props.variant === 'rollup') {
    const { variant: _variant, label, 'aria-label': ariaLabel, ...rest } = props;
    void _variant;
    return <RollupTable {...rest} label={label ?? ariaLabel ?? 'Rollup table'} />;
  }

  if (props.variant === 'list' || props.variant === 'simple' || props.variant === 'report') {
    const { variant, data, rows, ...rest } = props;
    return <AppTable {...rest} variant={variant} rows={rows ?? data ?? []} />;
  }

  const { variant: _variant, ...rest } = props;
  void _variant;
  return (
    <DataGridRoot {...rest}>
      <DataGridViewInner showToolbar />
    </DataGridRoot>
  );
}

export type { DataGridProps };
