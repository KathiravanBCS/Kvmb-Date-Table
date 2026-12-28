import { Checkbox, Radio } from '@mantine/core';
import type { ColumnDef, HeaderContext, CellContext, RowData, Table } from '@tanstack/react-table';
import { SELECT_COLUMN_ID } from '../../core/grid.constants';
import { selectRowRange } from './selectRowRange';
import { useStableDataGridContext } from '../../core/DataGridProvider';

function SelectAllHeader<TData extends RowData>({ table }: HeaderContext<TData, unknown>) {
  const { labels, features, props } = useStableDataGridContext<TData>();
  // With pagination the header toggles the current page; otherwise every filtered row.
  const scope = props.selectAllScope ?? (features.pagination ? 'page' : 'filtered');
  if (props.showSelectAll === false) return <span className="mdg-sr-only">{labels.selectRow}</span>;
  if (scope === 'all') return <SelectEveryRow table={table} />;
  const pageMode = scope === 'page';
  const checked = pageMode ? table.getIsAllPageRowsSelected() : table.getIsAllRowsSelected();
  const indeterminate = !checked && (pageMode ? table.getIsSomePageRowsSelected() : table.getIsSomeRowsSelected());
  return (
    <Checkbox
      size="xs"
      aria-label={props.selectAllScope === 'filtered' ? labels.selectAllRows : labels.selectAllOnPage}
      checked={checked}
      indeterminate={indeterminate}
      tabIndex={-1}
      data-dg-nav-passthrough=""
      onChange={() => (pageMode ? table.toggleAllPageRowsSelected(!checked) : table.toggleAllRowsSelected(!checked))}
      onClick={(e) => e.stopPropagation()}
    />
  );
}

/** `selectAllScope="all"`: every loaded row, also those hidden by filters. */
function SelectEveryRow<TData extends RowData>({ table }: { table: Table<TData> }) {
  const { labels } = useStableDataGridContext<TData>();
  const rows = table.getCoreRowModel().flatRows.filter((row) => row.getCanSelect());
  const selection = table.getState().rowSelection;
  const count = rows.filter((row) => selection[row.id]).length;
  const checked = rows.length > 0 && count === rows.length;
  return (
    <Checkbox
      size="xs"
      aria-label={labels.selectAllRows}
      checked={checked}
      indeterminate={count > 0 && !checked}
      tabIndex={-1}
      data-dg-nav-passthrough=""
      onChange={() => table.setRowSelection(checked ? {} : Object.fromEntries(rows.map((row) => [row.id, true])))}
      onClick={(e) => e.stopPropagation()}
    />
  );
}

function SingleSelectHeader() {
  const { labels } = useStableDataGridContext();
  return <span className="mdg-sr-only">{labels.selectRow}</span>;
}

function SelectCell<TData extends RowData>({ row, table }: CellContext<TData, unknown>) {
  const { labels, props, selectionAnchorRef } = useStableDataGridContext<TData>();
  const single = props.selectionMode === 'single';
  const common = {
    size: 'xs' as const,
    'aria-label': labels.selectRow,
    checked: row.getIsSelected(),
    disabled: !row.getCanSelect(),
    tabIndex: -1,
    'data-dg-nav-passthrough': '',
    onClick: (e: React.MouseEvent) => e.stopPropagation(),
  };
  if (single) {
    return <Radio {...common} onChange={() => row.toggleSelected(true)} />;
  }
  return (
    <Checkbox
      {...common}
      indeterminate={!row.getIsSelected() && row.getIsSomeSelected()}
      onChange={(e) =>
        selectRowRange(table, selectionAnchorRef, row, e.currentTarget.checked, (e.nativeEvent as globalThis.MouseEvent).shiftKey === true)
      }
    />
  );
}

export function createSelectColumn<TData extends RowData>(mode: 'single' | 'multiple'): ColumnDef<TData, unknown> {
  return {
    id: SELECT_COLUMN_ID,
    header: mode === 'multiple' ? SelectAllHeader : SingleSelectHeader,
    cell: SelectCell,
    size: 44,
    minSize: 44,
    maxSize: 44,
    enableSorting: false,
    enableHiding: false,
    enableResizing: false,
    enableColumnFilter: false,
    enableGlobalFilter: false,
    enableGrouping: false,
    enablePinning: false,
    meta: { align: 'center', exportable: false, editable: false, locked: true },
  };
}
