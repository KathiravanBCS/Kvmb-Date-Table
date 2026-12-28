import { describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { getCoreRowModel, useReactTable, type ColumnDef } from '@tanstack/react-table';
import ExcelJS from 'exceljs';
import { exportToCsv } from '../../src/export/csv';
import { exportToExcel } from '../../src/export';
import {
  applyFilterModel,
  createDefaultLabels,
  createFilterCondition,
  createFilterGroup,
  createOperatorRegistry,
  formatCurrency,
  formatDate,
  formatNumber,
  formatPercent,
  getRelativeDateRange,
  type RelativeDateFilterOperator,
} from '../../src';
import { getRangeMatrix, getSelectedColumnsKey, type CellRect } from '../../src/features/cell-selection/cellRanges';
import { getGroupHiddenColumns, getPinnedFromMeta } from '../../src/features/column-groups/columnGroups';
import { getValueFilter } from '../../src/features/context-menu/GridContextMenu';
import { fromPercentUnits, toPercentUnits } from '../../src/features/filtering/percent';
import { employees, type Employee } from '../utils';

describe('formatters', () => {
  it('follows the locale', () => {
    expect(formatNumber(1234567.5, 'en-IN')).toBe('12,34,567.5');
    expect(formatNumber(1234567.5, 'en-US')).toBe('1,234,567.5');
    expect(formatCurrency(1500, 'INR', 'en-IN', { maximumFractionDigits: 0 })).toBe('₹1,500');
    expect(formatPercent(0.068, 'en-US')).toBe('6.8%');
    expect(createDefaultLabels('en-IN').selectedCount(100000)).toBe('1,00,000 selected');
  });

  it('returns an empty string for values it cannot format', () => {
    for (const value of [null, undefined, '', 'abc', NaN]) expect(formatNumber(value)).toBe('');
    expect(formatDate('not a date')).toBe('');
    expect(formatDate(null)).toBe('');
  });

  it('reads plain dates as calendar dates', () => {
    expect(formatDate('2024-03-05', 'en-GB')).toBe('05/03/2024');
  });
});

describe('relative date filters', () => {
  const iso = (day: number) => new Date(day * 86_400_000).toISOString().slice(0, 10);
  const range = (operator: RelativeDateFilterOperator, now: Date) => getRelativeDateRange(operator, now).map(iso);

  it('computes inclusive ranges, also across a year boundary', () => {
    const now = new Date(2024, 1, 10); // 10 Feb 2024, leap year
    expect(range('today', now)).toEqual(['2024-02-10', '2024-02-10']);
    expect(range('yesterday', now)).toEqual(['2024-02-09', '2024-02-09']);
    expect(range('last7Days', now)).toEqual(['2024-02-04', '2024-02-10']);
    expect(range('last30Days', now)).toEqual(['2024-01-12', '2024-02-10']);
    expect(range('thisMonth', now)).toEqual(['2024-02-01', '2024-02-29']);
    expect(range('lastMonth', now)).toEqual(['2024-01-01', '2024-01-31']);
    expect(range('thisQuarter', now)).toEqual(['2024-01-01', '2024-03-31']);
    expect(range('lastQuarter', now)).toEqual(['2023-10-01', '2023-12-31']);
    expect(range('yearToDate', now)).toEqual(['2024-01-01', '2024-02-10']);
    expect(range('lastMonth', new Date(2024, 0, 31))).toEqual(['2023-12-01', '2023-12-31']);
  });

  it('filters rows without a value in the condition', () => {
    vi.useFakeTimers({ now: new Date(2024, 1, 10, 23, 30) });
    try {
      const rows = [{ d: '2024-02-10' }, { d: '2024-02-03' }, { d: null }, { d: new Date(2024, 1, 4) }];
      const model = createFilterGroup('and', [createFilterCondition('d', 'last7Days')]);
      expect(applyFilterModel(rows, model, createOperatorRegistry(), (r) => r.d)).toEqual([rows[0], rows[3]]);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('percent units', () => {
  it('converts without floating point noise', () => {
    expect(toPercentUnits(0.07)).toBe(7);
    expect(toPercentUnits(0.068)).toBe(6.8);
    expect(fromPercentUnits(6.8)).toBe(0.068);
    expect(toPercentUnits(null)).toBeNull();
  });
});

describe('cell ranges', () => {
  const rect = (r1: number, c1: number, r2: number, c2: number): CellRect => ({ anchor: { row: r1, col: c1 }, head: { row: r2, col: c2 } });

  it('normalises corners and merges separate ranges into one block', () => {
    expect(getSelectedColumnsKey([rect(3, 4, 1, 2)], 2)).toBe('2,3,4');
    expect(getSelectedColumnsKey([rect(3, 4, 1, 2)], 0)).toBe('');
    expect(getRangeMatrix([rect(1, 1, 0, 0), rect(4, 3, 4, 3)], (r, c) => `${r}:${c}`)).toEqual([
      ['0:0', '0:1', null],
      ['1:0', '1:1', null],
      [null, null, '4:3'],
    ]);
  });
});

describe('column groups', () => {
  const defs = [
    { accessorKey: 'name' },
    {
      id: 'pay',
      meta: { collapsible: true },
      columns: [
        { accessorKey: 'base' },
        { accessorKey: 'bonus' },
        { accessorKey: 'total', meta: { visibleWhen: 'always' } },
        { accessorKey: 'summary', meta: { visibleWhen: 'collapsed' } },
      ],
    },
    { id: 'plain', meta: { collapsible: true, pinned: 'right' }, columns: [{ accessorKey: 'a.b' }, { accessorKey: 'c' }] },
  ] as ColumnDef<Record<string, unknown>>[];

  it('hides columns according to the state of their group', () => {
    expect([...getGroupHiddenColumns(defs, {})]).toEqual(['summary']);
    expect([...getGroupHiddenColumns(defs, { pay: true })]).toEqual(['base', 'bonus']);
  });

  it('keeps the first column when nothing would be left', () => {
    expect([...getGroupHiddenColumns(defs, { pay: false, plain: true })]).toEqual(['summary', 'c']);
  });

  it('reads pinning from meta, inherited from groups', () => {
    expect(getPinnedFromMeta(defs)).toEqual({ right: ['a_b', 'c'] });
  });
});

describe('filter by cell value', () => {
  it('chooses an operator for the variant', () => {
    expect(getValueFilter('text', 'x')).toEqual({ operator: 'equals', value: 'x' });
    expect(getValueFilter('percent', 0.07)).toEqual({ operator: 'eq', value: 7 });
    expect(getValueFilter('boolean', false)).toEqual({ operator: 'isFalse' });
    expect(getValueFilter('multiSelect', ['a', 'b'])).toEqual({ operator: 'in', value: ['a', 'b'] });
    expect(getValueFilter('date', '2024-02-10T10:00:00')).toEqual({ operator: 'on', value: '2024-02-10' });
    expect(getValueFilter('number', null)).toEqual({ operator: 'isEmpty' });
  });
});

describe('grouped headers, titles and footers in exports', () => {
  const columns: ColumnDef<Employee>[] = [
    { accessorKey: 'name', header: 'Name', meta: { excel: { width: 33, headerFillColor: '#FF0000' } } },
    {
      id: 'work',
      header: 'Work',
      columns: [
        { accessorKey: 'department', header: 'Department', meta: { excel: { align: 'center', wrapText: true } } },
        {
          accessorKey: 'salary',
          header: 'Salary',
          meta: { excel: { footer: [{ label: 'Total', formula: 'sum' }, { formula: (r) => `=ROUND(AVERAGE(${r}),0)` }] } },
        },
      ],
    },
  ];
  const setup = () =>
    renderHook(() => useReactTable({ data: employees, columns, getRowId: (r) => r.id, getCoreRowModel: getCoreRowModel() })).result.current;

  it('joins group names in CSV headers', () => {
    const table = setup();
    expect(exportToCsv(table, { download: false, groupHeaders: true }).csv.split('\r\n')[0]).toBe('Name,Work / Department,Work / Salary');
    expect(exportToCsv(table, { download: false }).csv.split('\r\n')[0]).toBe('Name,Department,Salary');
  });

  it('writes titles, merged headers, footer formulas and column styles to Excel', async () => {
    const result = await exportToExcel(setup(), { download: false, title: ['Staff', '2024'], groupHeaders: true, autoFilter: true });
    const book = new ExcelJS.Workbook();
    await book.xlsx.load((await toBuffer(result.blob)) as never);
    const sheet = book.worksheets[0];
    expect([1, 2].map((r) => sheet.getCell(r, 1).value)).toEqual(['Staff', '2024']);
    expect(sheet.getCell('C1').master.address).toBe('A1');
    // Name spans both header rows, Work spans its two columns.
    expect(sheet.getCell('A4').master.address).toBe('A3');
    expect(sheet.getCell('C3').master.address).toBe('B3');
    expect(sheet.getCell('B3').value).toBe('Work');
    expect([sheet.getCell('B4').value, sheet.getCell('C4').value]).toEqual(['Department', 'Salary']);
    expect(sheet.getCell('A3').fill).toMatchObject({ fgColor: { argb: 'FFFF0000' } });
    expect(sheet.getCell('A5').value).toBe('Alice');
    expect(sheet.getColumn(1).width).toBe(33);
    expect(sheet.getCell('B5').alignment).toMatchObject({ horizontal: 'center', wrapText: true });
    expect(sheet.getCell('B10').value).toBe('Total');
    expect(sheet.getCell('C10').value).toMatchObject({ formula: 'SUM(C5:C9)' });
    expect(sheet.getCell('C11').value).toMatchObject({ formula: 'ROUND(AVERAGE(C5:C9),0)' });
    expect(sheet.views[0]).toMatchObject({ state: 'frozen', ySplit: 4 });
  });
});

function toBuffer(blob: Blob): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(blob);
  });
}
