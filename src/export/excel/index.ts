import type { Column, RowData, Table } from '@tanstack/react-table';
import type * as ExcelJSTypes from 'exceljs';
import type { Fill, Workbook, Worksheet } from 'exceljs';
import type { ExcelFooterFormula } from '../../core/column-meta';
import {
  downloadBlob,
  ensureExtension,
  getExportHeader,
  getExportValue,
  getGroupPath,
  resolveExportColumns,
  resolveExportRows,
  type BaseExportOptions,
  type ExportColumnScope,
  type ExportRowScope,
} from '../shared';

export interface ExcelHeaderStyle {
  bold?: boolean;
  /** ARGB or RGB hex, e.g. `'FF228BE6'` or `'#228BE6'`. */
  fillColor?: string;
  fontColor?: string;
}

/** A sheet built from a grid table. */
export interface ExcelTableSheet<TData extends RowData> {
  name: string;
  /** Defaults to the table passed to `exportToExcel`. */
  table?: Table<TData>;
  rows?: ExportRowScope;
  columns?: ExportColumnScope;
}

/** A sheet built from arbitrary data (e.g. a summary sheet). */
export interface ExcelRawSheet {
  name: string;
  columns: ReadonlyArray<{ key: string; header: string; width?: number; numberFormat?: string }>;
  data: ReadonlyArray<Record<string, unknown>>;
}

export type ExcelExportPhase = 'loading' | 'building' | 'writing' | 'done';

export interface ExcelExportOptions<TData extends RowData> extends BaseExportOptions<TData> {
  /** Name of the single sheet (ignored when `sheets` is given). Default `'Sheet1'`. */
  sheetName?: string;
  /** Multiple sheets. When set, replaces the default single sheet. */
  sheets?: ReadonlyArray<ExcelTableSheet<TData> | ExcelRawSheet>;
  headerStyle?: ExcelHeaderStyle;
  /** `grid` (default) derives widths from grid column sizes; `auto` from content length. */
  columnWidths?: 'grid' | 'auto' | Readonly<Record<string, number>>;
  /** Format applied to `Date` cells and `date` filter-variant columns. Default `'yyyy-mm-dd'`. */
  dateFormat?: string;
  /** Lines above the header, in bold and merged across the columns. */
  title?: string | readonly string[];
  /** Freeze the title and header rows. Default `true`. */
  freezeHeader?: boolean;
  /** Add an Excel auto-filter to the header row. Default `false`. */
  autoFilter?: boolean;
  /** Trigger a browser download. Default `true`. */
  download?: boolean;
  creator?: string;
  onProgress?: (state: { phase: ExcelExportPhase; progress: number }) => void;
}

export interface ExcelExportResult {
  blob: Blob;
  filename: string;
  rowCount: number;
}

type ExcelJSModule = typeof ExcelJSTypes;

let excelJsPromise: Promise<ExcelJSModule> | null = null;

/** Lazily loads ExcelJS (an optional peer dependency) the first time it is needed. */
/** @internal */
export function loadExcelJS(): Promise<ExcelJSModule> {
  if (!excelJsPromise) {
    excelJsPromise = import('exceljs')
      .then((mod) => ((mod as unknown as { default?: ExcelJSModule }).default ?? mod) as ExcelJSModule)
      .catch((error: unknown) => {
        excelJsPromise = null;
        throw new Error(
          `Excel export requires the optional peer dependency "exceljs". Install it with \`npm install exceljs\`. (${String(error)})`,
        );
      });
  }
  return excelJsPromise;
}

function toArgb(color: string): string {
  const hex = color.replace('#', '').toUpperCase();
  return hex.length === 6 ? `FF${hex}` : hex;
}

function isRawSheet<TData extends RowData>(sheet: ExcelTableSheet<TData> | ExcelRawSheet): sheet is ExcelRawSheet {
  return 'data' in sheet;
}

/** Excel sheet names: max 31 chars, no `[]:*?/\`, unique. */
export function sanitizeSheetName(name: string, used: Set<string>): string {
  let base =
    name
      .replace(/[[\]:*?/\\]/g, ' ')
      .trim()
      .slice(0, 31) || 'Sheet';
  let candidate = base;
  let i = 2;
  while (used.has(candidate.toLowerCase())) {
    const suffix = ` (${i++})`;
    candidate = base.slice(0, 31 - suffix.length) + suffix;
  }
  used.add(candidate.toLowerCase());
  base = candidate;
  return base;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/;

function normalizeCellValue(value: unknown, isDateColumn: boolean): unknown {
  if (value === undefined || value === null) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (isDateColumn && typeof value === 'string') {
    if (ISO_DATE.test(value)) {
      const [y, m, d] = value.split('-').map(Number);
      return new Date(Date.UTC(y, m - 1, d));
    }
    if (ISO_DATE_TIME.test(value)) {
      const date = new Date(value);
      if (!Number.isNaN(date.getTime())) return date;
    }
  }
  if (typeof value === 'number' || typeof value === 'string' || typeof value === 'boolean') return value;
  if (typeof value === 'bigint') return Number(value);
  if (Array.isArray(value)) return value.map((v) => (v === null || v === undefined ? '' : String(v))).join(', ');
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

const solidFill = (color: string): Fill => ({ type: 'pattern', pattern: 'solid', fgColor: { argb: toArgb(color) } });

function styleHeader(sheet: Worksheet, style: ExcelHeaderStyle, columnCount: number, firstRow = 1, lastRow = firstRow) {
  for (let r = firstRow; r <= lastRow; r++) {
    const header = sheet.getRow(r);
    header.font = { bold: style.bold ?? true, color: style.fontColor ? { argb: toArgb(style.fontColor) } : undefined };
    if (style.fillColor) for (let c = 1; c <= columnCount; c++) header.getCell(c).fill = solidFill(style.fillColor);
  }
}

/**
 * Header rows for grouped columns. Each cell names the block it belongs to, so equal neighbours in a row
 * (a group over its columns) and in a column (a column without a group at that level) can be merged.
 */
function buildGroupedHeader<TData extends RowData>(columns: Column<TData, unknown>[], getHeader: (c: Column<TData, unknown>) => string) {
  const paths = columns.map((c) => getGroupPath(c));
  const depth = Math.max(0, ...paths.map((p) => p.length)) + 1;
  const rows = Array.from({ length: depth }, (_, level) =>
    columns.map((c, i) => {
      const group = paths[i][level];
      return group ? { block: `group:${group.id}`, label: group.label } : { block: `column:${c.id}`, label: getHeader(c) };
    }),
  );
  const merges: { top: number; left: number; bottom: number; right: number }[] = [];
  rows.forEach((cells, top) => {
    for (let left = 0; left < cells.length;) {
      let right = left;
      while (right + 1 < cells.length && cells[right + 1].block === cells[left].block) right++;
      let bottom = top;
      while (bottom + 1 < depth && rows[bottom + 1][left].block === cells[left].block) bottom++;
      const continuesAbove = top > 0 && rows[top - 1][left].block === cells[left].block;
      if (!continuesAbove && (right > left || bottom > top)) merges.push({ top, left, bottom, right });
      left = right + 1;
    }
  });
  return { labels: rows.map((cells) => cells.map((c) => c.label)), merges };
}

const FORMULA_NAMES = { sum: 'SUM', average: 'AVERAGE', count: 'COUNTA', min: 'MIN', max: 'MAX', median: 'MEDIAN' } as const;

function toFormula(formula: ExcelFooterFormula, range: string): string {
  return typeof formula === 'function' ? formula(range).replace(/^=/, '') : `${FORMULA_NAMES[formula]}(${range})`;
}

function addFooterRows<TData extends RowData>(sheet: Worksheet, columns: Column<TData, unknown>[], firstRow: number, lastRow: number) {
  const footers = columns.map((c) => c.columnDef.meta?.excel?.footer ?? []);
  const count = Math.max(0, ...footers.map((f) => f.length));
  if (!count || lastRow < firstRow) return;
  for (let line = 0; line < count; line++) {
    const row = sheet.getRow(lastRow + 1 + line);
    footers.forEach((footer, i) => {
      const entry = footer[line];
      if (!entry) return;
      const letter = sheet.getColumn(i + 1).letter;
      row.getCell(i + 1).value = { formula: toFormula(entry.formula, `${letter}${firstRow}:${letter}${lastRow}`) };
      if (entry.label && i > 0 && !footers[i - 1][line]) row.getCell(i).value = entry.label;
    });
    row.font = { bold: true };
  }
  // The file holds no computed results; ask Excel to calculate them when it opens.
  sheet.workbook.calcProperties.fullCalcOnLoad = true;
}

function autoWidth(values: unknown[]): number {
  let max = 8;
  for (const v of values) {
    const len = v instanceof Date ? 12 : v === null || v === undefined ? 0 : String(v).length;
    if (len > max) max = len;
  }
  return Math.min(60, max + 2);
}

function addTableSheet<TData extends RowData>(
  workbook: Workbook,
  name: string,
  table: Table<TData>,
  rowScope: ExportRowScope,
  columnScope: ExportColumnScope,
  options: ExcelExportOptions<TData>,
): number {
  const {
    includeHeaders = true,
    getHeader = getExportHeader,
    getValue = getExportValue,
    columnWidths = 'grid',
    dateFormat = 'yyyy-mm-dd',
    freezeHeader = true,
    autoFilter = false,
    headerStyle = {},
  } = options;
  const columns = resolveExportColumns(table, columnScope);
  const rows = resolveExportRows(table, rowScope);
  const title = options.title === undefined ? [] : typeof options.title === 'string' ? [options.title] : options.title;
  const header = options.groupHeaders ? buildGroupedHeader(columns, getHeader) : { labels: [columns.map((c) => getHeader(c))], merges: [] };
  const lastHeaderRow = title.length + (includeHeaders ? header.labels.length : 0);
  const sheet = workbook.addWorksheet(name, {
    views: freezeHeader && includeHeaders ? [{ state: 'frozen', ySplit: lastHeaderRow }] : undefined,
  });

  const isDate = columns.map((c: Column<TData, unknown>) => c.columnDef.meta?.filterVariant === 'date');
  const matrix = rows.map((row) => columns.map((c, i) => normalizeCellValue(getValue(row, c), isDate[i])));

  for (const line of title) {
    const row = sheet.addRow([line]);
    row.font = { bold: true, size: 14 };
    if (columns.length > 1) sheet.mergeCells(row.number, 1, row.number, columns.length);
  }
  if (includeHeaders) for (const labels of header.labels) sheet.addRow(labels);
  for (const values of matrix) sheet.addRow(values);

  columns.forEach((column, i) => {
    const sheetColumn = sheet.getColumn(i + 1);
    const excel = column.columnDef.meta?.excel;
    if (excel?.width) sheetColumn.width = excel.width;
    else if (columnWidths === 'grid') sheetColumn.width = Math.max(8, Math.round(column.getSize() / 7));
    else if (columnWidths === 'auto') sheetColumn.width = autoWidth([getHeader(column), ...matrix.map((r) => r[i])]);
    else if (columnWidths[column.id]) sheetColumn.width = columnWidths[column.id];
    const isPercent = column.columnDef.meta?.filterVariant === 'percent';
    const fmt = column.columnDef.meta?.excelNumberFormat ?? (isDate[i] ? dateFormat : isPercent ? '0.00%' : undefined);
    if (fmt) sheetColumn.numFmt = fmt;
    if (excel?.align || excel?.wrapText) {
      sheetColumn.alignment = { horizontal: excel.align, wrapText: excel.wrapText, vertical: excel.wrapText ? 'top' : undefined };
    }
  });
  // Plain Date values in non-date columns still get a date format.
  matrix.forEach((values, r) =>
    values.forEach((v, c) => {
      if (v instanceof Date && !columns[c].columnDef.meta?.excelNumberFormat && !isDate[c]) {
        sheet.getCell(r + lastHeaderRow + 1, c + 1).numFmt = dateFormat;
      }
    }),
  );

  if (includeHeaders) {
    const firstHeaderRow = title.length + 1;
    styleHeader(sheet, headerStyle, columns.length, firstHeaderRow, lastHeaderRow);
    columns.forEach((column, i) => {
      const excel = column.columnDef.meta?.excel;
      const cell = sheet.getCell(lastHeaderRow, i + 1);
      if (excel?.headerFillColor) cell.fill = solidFill(excel.headerFillColor);
      if (excel?.headerFontColor) cell.font = { ...cell.font, color: { argb: toArgb(excel.headerFontColor) } };
    });
    for (const { top, left, bottom, right } of header.merges) {
      const cell = sheet.getCell(firstHeaderRow + top, left + 1);
      // Merged cells take the style of their top-left cell; a column's own colors were set on its bottom one.
      if (right === left) cell.style = { ...sheet.getCell(firstHeaderRow + bottom, left + 1).style };
      sheet.mergeCells(firstHeaderRow + top, left + 1, firstHeaderRow + bottom, right + 1);
      cell.alignment = { ...cell.alignment, horizontal: right > left ? 'center' : cell.alignment?.horizontal, vertical: 'middle' };
    }
    if (autoFilter && columns.length) {
      sheet.autoFilter = { from: { row: lastHeaderRow, column: 1 }, to: { row: lastHeaderRow, column: columns.length } };
    }
  }
  addFooterRows(sheet, columns, lastHeaderRow + 1, lastHeaderRow + rows.length);
  return rows.length;
}

function addRawSheet(workbook: Workbook, name: string, spec: ExcelRawSheet, headerStyle: ExcelHeaderStyle) {
  const sheet = workbook.addWorksheet(name, { views: [{ state: 'frozen', ySplit: 1 }] });
  sheet.columns = spec.columns.map((c) => ({
    key: c.key,
    header: c.header,
    width: c.width ?? 16,
    style: c.numberFormat ? { numFmt: c.numberFormat } : {},
  }));
  for (const row of spec.data) {
    const values: Record<string, unknown> = {};
    for (const c of spec.columns) values[c.key] = normalizeCellValue(row[c.key], false);
    sheet.addRow(values);
  }
  styleHeader(sheet, headerStyle, spec.columns.length);
  return spec.data.length;
}

/**
 * Exports grid rows to an `.xlsx` workbook using ExcelJS (loaded on demand).
 *
 * Only rows present in the client-side table can be exported. For server-side
 * data, fetch the full dataset first or use a dedicated server export endpoint.
 */
export async function exportToExcel<TData extends RowData>(
  table: Table<TData>,
  options: ExcelExportOptions<TData> = {},
): Promise<ExcelExportResult> {
  const { filename = 'export.xlsx', sheetName = 'Sheet1', download = true, onProgress, creator, headerStyle = {} } = options;
  onProgress?.({ phase: 'loading', progress: 0 });
  const ExcelJS = await loadExcelJS();
  onProgress?.({ phase: 'building', progress: 0.2 });

  const workbook = new ExcelJS.Workbook();
  if (creator) workbook.creator = creator;
  workbook.created = new Date();

  const used = new Set<string>();
  const sheets = options.sheets?.length
    ? options.sheets
    : [{ name: sheetName, rows: options.rows ?? 'filtered', columns: options.columns ?? 'visible' } satisfies ExcelTableSheet<TData>];

  let rowCount = 0;
  sheets.forEach((sheet, i) => {
    const name = sanitizeSheetName(sheet.name, used);
    if (isRawSheet(sheet)) rowCount += addRawSheet(workbook, name, sheet, headerStyle);
    else rowCount += addTableSheet(workbook, name, sheet.table ?? table, sheet.rows ?? 'filtered', sheet.columns ?? 'visible', options);
    onProgress?.({ phase: 'building', progress: 0.2 + (0.6 * (i + 1)) / sheets.length });
  });

  onProgress?.({ phase: 'writing', progress: 0.8 });
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer as ArrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const name = ensureExtension(filename, 'xlsx');
  if (download) downloadBlob(blob, name);
  onProgress?.({ phase: 'done', progress: 1 });
  return { blob, filename: name, rowCount };
}
