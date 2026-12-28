import type { Row, RowData, Table } from '@tanstack/react-table';

/** Toggles a row or, with `range` (Shift), every row between the previously toggled row and this one. */
export function selectRowRange<TData extends RowData>(
  table: Table<TData>,
  anchor: { current: string | null },
  row: Row<TData>,
  selected: boolean,
  range: boolean,
): void {
  const rows = table.getRowModel().rows;
  const from = range && anchor.current !== null ? rows.findIndex((r) => r.id === anchor.current) : -1;
  const to = rows.findIndex((r) => r.id === row.id);
  anchor.current = row.id;
  if (from < 0 || to < 0) {
    row.toggleSelected(selected);
    return;
  }
  const affected = rows.slice(Math.min(from, to), Math.max(from, to) + 1).filter((r) => !r.getIsGrouped() && r.getCanSelect());
  table.setRowSelection((previous) => {
    const next = { ...previous };
    for (const r of affected) {
      if (selected) next[r.id] = true;
      else delete next[r.id];
    }
    return next;
  });
}
