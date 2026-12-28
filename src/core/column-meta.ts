import type { CSSProperties, ReactNode } from 'react';
import type { Cell, Row, RowData } from '@tanstack/react-table';
import type { FilterOption, FilterVariant } from '../features/filtering/filter.types';
import type { BuiltInEditor, CellEditorComponent, CellValidator } from '../features/editing/editing.types';

export type ColumnAlign = 'left' | 'center' | 'right';

/** Formula written below a column. A function receives the cell range (`'C2:C101'`) and returns the formula without `=`. */
export type ExcelFooterFormula = 'sum' | 'average' | 'count' | 'min' | 'max' | 'median' | ((range: string) => string);

export interface ExcelColumnOptions {
  /** Width in characters. Wins over the export's `columnWidths`. */
  width?: number;
  align?: ColumnAlign;
  wrapText?: boolean;
  /** Header cell colors, e.g. `'#228BE6'`. */
  headerFillColor?: string;
  headerFontColor?: string;
  /** One formula per footer row. The label goes into the column to the left when that cell is free. */
  footer?: ReadonlyArray<{ label?: string; formula: ExcelFooterFormula }>;
}

/**
 * Data-grid specific column configuration, placed on TanStack's `columnDef.meta`.
 *
 * Standard TanStack options (`enableSorting`, `enableHiding`, `enablePinning`,
 * `enableResizing`, `enableGrouping`, `size`, `minSize`, `maxSize`, `sortingFn`,
 * `aggregationFn`, `aggregatedCell`, `footer`, ...) are used as-is.
 */
export interface DataGridColumnMeta<TData extends RowData, TValue> {
  /** Horizontal alignment of header and cells. Defaults to `right` for number filter variants, otherwise `left`. */
  align?: ColumnAlign;
  /** Filter UI / operator set. Defaults to `text`. Set `enableColumnFilter: false` to disable. */
  filterVariant?: FilterVariant;
  /** Options for `select` / `multiSelect` filters. Derived from data when omitted. */
  filterOptions?: readonly FilterOption[];

  /** Placeholder of the column's filter input. */
  filterPlaceholder?: string;

  /** Whether the column can be edited (in addition to the grid-level `enableEditing`). Defaults to `true` for accessor columns. */
  editable?: boolean | ((row: TData) => boolean);
  /** Built-in editor name or custom editor component. Defaults to an editor matching `filterVariant`. */
  editor?: BuiltInEditor | CellEditorComponent<TData, TValue>;
  /** Options for `select` / `multiSelect` editors (falls back to `filterOptions`). */
  editorOptions?: readonly FilterOption[];
  /** Sync or async validator for edited values. */
  validate?: CellValidator<TData, TValue>;
  /**
   * Writes an edited value into a row. Required for editable `accessorFn` columns.
   * `accessorKey` columns (including nested `a.b.c` paths) are handled automatically.
   */
  setValue?: (row: TData, value: TValue) => TData;
  /** Parses an editor's raw value before it is stored (e.g. string → number). */
  parseValue?: (value: unknown) => TValue;

  /** Locked columns cannot be hidden or reordered by the user. */
  locked?: boolean;
  /** Initial pinning side. Ignored when `defaultColumnPinning`, `columnPinning` or saved state sets the pinning. */
  pinned?: 'left' | 'right';

  /** Column groups: show a button in the group header that collapses the group. Give the group a stable `id`. */
  collapsible?: boolean;
  /** Column groups: start collapsed. */
  defaultCollapsed?: boolean;
  /**
   * Columns (or nested groups) inside a collapsible group: when to show them. Default `'expanded'`.
   * Use `'collapsed'` for a summary column. If nothing would be left, the first column stays visible.
   */
  visibleWhen?: 'expanded' | 'collapsed' | 'always';

  /** Overrides the grid's text wrapping for this column. */
  wrap?: boolean;

  /** Extra class names / styles for body cells. */
  cellClassName?: string | ((cell: Cell<TData, TValue>) => string | undefined);
  cellStyle?: CSSProperties | ((cell: Cell<TData, TValue>) => CSSProperties | undefined);
  headerClassName?: string;
  headerStyle?: CSSProperties;
  footerClassName?: string;
  footerStyle?: CSSProperties;

  /** Formats values for display when no `cell` renderer is supplied. */
  format?: (value: TValue, row: Row<TData>) => ReactNode;

  /**
   * Show the column's `aggregationFn` result in the footer row.
   * - `true` / `'leaves'`: aggregate the filtered leaf rows (rows without sub rows).
   * - `'roots'`: aggregate the filtered top-level rows. Use it for tree data whose
   *   parent rows already carry the totals of their children.
   */
  footerAggregation?: boolean | 'leaves' | 'roots';
  /** Formats the aggregated footer value. */
  formatAggregate?: (value: unknown) => ReactNode;

  /** Export: value written to CSV/Excel. Defaults to the cell value. */
  exportValue?: (row: TData, value: TValue) => unknown;
  /** Export: header text. Defaults to the header string or column id. */
  exportHeader?: string;
  /** Export: exclude this column from exports. */
  exportable?: boolean;
  /** Export: Excel number format, e.g. `'#,##0.00'` or `'yyyy-mm-dd'`. */
  excelNumberFormat?: string;
  /** Export: Excel styling and footer formulas for this column. */
  excel?: ExcelColumnOptions;
}

declare module '@tanstack/react-table' {
  interface ColumnMeta<TData extends RowData, TValue> extends DataGridColumnMeta<TData, TValue> {}
}
