import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Row, RowData, Table } from '@tanstack/react-table';
import { useLatestRef } from '../../hooks/useLatestRef';
import { getExportValue, isInternalColumnId } from '../../export/shared';
import { writeClipboardText } from '../../export/clipboard';
import { toCsv } from '../../export/csv';
import { getRangeMatrix, getSelectedColumnsKey, isCellInRects, type CellPosition, type CellRect } from './cellRanges';

/** A selected rectangle, described by two opposite corners. */
export interface CellRange {
  from: { rowId: string; columnId: string };
  to: { rowId: string; columnId: string };
}

export interface CellSelection {
  enabled: boolean;
  rects: readonly CellRect[];
  /** Starts a new selection at a cell; `add` keeps the existing ranges (and removes the cell if it was selected on its own). */
  start: (position: CellPosition, add?: boolean) => void;
  /** Moves the free corner of the current range. */
  extend: (position: CellPosition) => void;
  selectAll: () => void;
  clear: () => void;
  isSelected: (position: CellPosition) => boolean;
  getRowKey: (row: number) => string;
  getRanges: () => CellRange[];
  /** Copies the selected cells as tab-separated text. Resolves to the number of copied rows (0 when nothing is selected). */
  copy: () => Promise<number>;
}

export interface UseCellSelectionOptions<TData extends RowData> {
  enabled: boolean;
  table: Table<TData>;
  onChange?: (ranges: CellRange[]) => void;
}

/** Visible columns in display order: left-pinned, center, right-pinned. */
export function getDisplayColumns<TData extends RowData>(table: Table<TData>) {
  return [...table.getLeftVisibleLeafColumns(), ...table.getCenterVisibleLeafColumns(), ...table.getRightVisibleLeafColumns()];
}

const NONE: readonly CellRect[] = [];

/** Spreadsheet-like selection of rectangular cell ranges. */
export function useCellSelection<TData extends RowData>({ enabled, table, onChange }: UseCellSelectionOptions<TData>): CellSelection {
  const [state, setState] = useState<readonly CellRect[]>(NONE);
  const rects = enabled ? state : NONE;
  const rectsRef = useRef(rects);
  rectsRef.current = rects;
  const latest = useLatestRef({ table, onChange, enabled });

  const toRanges = useCallback(
    (list: readonly CellRect[]): CellRange[] => {
      const rows = latest.current.table.getRowModel().rows;
      const columns = getDisplayColumns(latest.current.table);
      const ref = (p: CellPosition) => ({ rowId: rows[p.row]?.id ?? '', columnId: columns[p.col]?.id ?? '' });
      return list.map((r) => ({ from: ref(r.anchor), to: ref(r.head) }));
    },
    [latest],
  );

  const update = useCallback(
    (next: readonly CellRect[]) => {
      if (next === rectsRef.current || (!next.length && !rectsRef.current.length)) return;
      rectsRef.current = next;
      setState(next);
      latest.current.onChange?.(toRanges(next));
    },
    [latest, toRanges],
  );

  // Positions are indices: drop the selection when they would point at other cells. Appended rows keep it.
  const rows = table.getRowModel().rows;
  const columnsKey = enabled
    ? getDisplayColumns(table)
        .map((c) => c.id)
        .join('|')
    : '';
  const previous = useRef<{ rows: Row<TData>[]; columnsKey: string }>({ rows, columnsKey });
  useEffect(() => {
    const before = previous.current;
    previous.current = { rows, columnsKey };
    if (!rectsRef.current.length || (before.rows === rows && before.columnsKey === columnsKey)) return;
    const kept = before.columnsKey === columnsKey && before.rows.length <= rows.length && before.rows.every((r, i) => r.id === rows[i].id);
    if (!kept) update(NONE);
  }, [rows, columnsKey, update]);

  return useMemo<CellSelection>(() => {
    const isDataColumn = (col: number) => {
      const column = getDisplayColumns(latest.current.table)[col];
      return !!column && !isInternalColumnId(column.id);
    };
    /** Keeps ranges off the checkbox, drag and action columns. */
    const clamp = (p: CellPosition): CellPosition | null => {
      const columns = getDisplayColumns(latest.current.table);
      const data = columns.flatMap((c, i) => (isInternalColumnId(c.id) ? [] : [i]));
      if (!data.length || p.row < 0) return null;
      return { row: p.row, col: Math.max(data[0], Math.min(p.col, data[data.length - 1])) };
    };
    return {
      enabled,
      rects,
      start: (position, add) => {
        if (!latest.current.enabled || position.row < 0 || !isDataColumn(position.col)) return;
        const rect: CellRect = { anchor: position, head: position };
        if (!add) return update([rect]);
        const others = rectsRef.current.filter(
          (r) =>
            !(r.anchor.row === r.head.row && r.anchor.col === r.head.col && r.anchor.row === position.row && r.anchor.col === position.col),
        );
        update(others.length === rectsRef.current.length ? [...others, rect] : others);
      },
      extend: (position) => {
        const head = clamp(position);
        if (!latest.current.enabled || !head) return;
        const current = rectsRef.current.at(-1);
        if (!current) return update([{ anchor: head, head }]);
        if (current.head.row === head.row && current.head.col === head.col) return;
        update([...rectsRef.current.slice(0, -1), { anchor: current.anchor, head }]);
      },
      selectAll: () => {
        const count = latest.current.table.getRowModel().rows.length;
        const from = clamp({ row: 0, col: 0 });
        const to = clamp({ row: count - 1, col: Number.MAX_SAFE_INTEGER });
        if (latest.current.enabled && from && to) update([{ anchor: from, head: to }]);
      },
      clear: () => update(NONE),
      isSelected: ({ row, col }) => isCellInRects(rectsRef.current, row, col),
      getRowKey: (row) => getSelectedColumnsKey(rects, row),
      getRanges: () => toRanges(rectsRef.current),
      copy: async () => {
        if (!rectsRef.current.length) return 0;
        const modelRows = latest.current.table.getRowModel().rows;
        const columns = getDisplayColumns(latest.current.table);
        const matrix = getRangeMatrix(rectsRef.current, (row, col) => getExportValue(modelRows[row], columns[col]));
        await writeClipboardText(toCsv(matrix, { delimiter: '\t', lineSeparator: '\n' }));
        return matrix.length;
      },
    };
  }, [enabled, rects, latest, update, toRanges]);
}
