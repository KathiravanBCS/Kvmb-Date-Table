import type { CellContext, RowData } from '@tanstack/react-table';
import type { ReactNode } from 'react';
import { formatPercent } from '../../utils/formatters';
import { useStableDataGridContext } from '../../core/DataGridProvider';

export function formatDisplayValue(value: unknown, trueLabel = 'Yes', falseLabel = 'No', locale?: string): ReactNode {
  if (value === null || value === undefined) return null;
  if (typeof value === 'boolean') return value ? trueLabel : falseLabel;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.toLocaleDateString(locale);
  if (Array.isArray(value)) return value.map((v) => formatDisplayValue(v, trueLabel, falseLabel, locale)).join(', ');
  if (typeof value === 'number') return Number.isFinite(value) ? value.toLocaleString(locale) : String(value);
  if (typeof value === 'object') return null;
  return String(value);
}

export function isPercentNumber(variant: string | undefined, value: unknown): value is number {
  return variant === 'percent' && typeof value === 'number';
}

/** Default cell renderer: applies `meta.format` or a sensible type-based formatting. */
export function DefaultCell<TData extends RowData>({ getValue, row, column }: CellContext<TData, unknown>) {
  const { labels, props } = useStableDataGridContext<TData>();
  const value = getValue();
  const format = column.columnDef.meta?.format;
  if (format) return <>{format(value, row)}</>;
  if (isPercentNumber(column.columnDef.meta?.filterVariant, value)) return <>{formatPercent(value, props.locale)}</>;
  return <>{formatDisplayValue(value, labels.trueLabel, labels.falseLabel, props.locale)}</>;
}

/** Default renderer for aggregated values in group rows: `meta.formatAggregate`, then `meta.format`. */
export function DefaultAggregatedCell<TData extends RowData>({ getValue, row, column }: CellContext<TData, unknown>) {
  const { labels, props } = useStableDataGridContext<TData>();
  const value = getValue();
  const meta = column.columnDef.meta;
  if (value === undefined || value === null) return null;
  if (meta?.formatAggregate) return <>{meta.formatAggregate(value)}</>;
  if (meta?.format) return <>{meta.format(value, row)}</>;
  if (isPercentNumber(meta?.filterVariant, value)) return <>{formatPercent(value, props.locale)}</>;
  return <>{formatDisplayValue(Array.isArray(value) ? value.join(' – ') : value, labels.trueLabel, labels.falseLabel, props.locale)}</>;
}
