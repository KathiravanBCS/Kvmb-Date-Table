import type { ReactNode } from 'react';
import type { Cell, Column, Row, RowData, Table } from '@tanstack/react-table';
import type { DataGridApi } from '../../core/grid.types';

export interface ContextMenuAction {
  label: string;
  icon?: ReactNode;
  color?: string;
  disabled?: boolean;
  onClick: () => void;
}

export type ContextMenuItem = ContextMenuAction | 'divider';

/** Ready-made actions, for composing a custom menu. */
export interface ContextMenuBuiltIns {
  filterByValue: ContextMenuAction;
  /** Copies the selected cells, or the clicked cell when it is not part of a selection. */
  copyCells: ContextMenuAction;
  copyRow: ContextMenuAction;
  clearFilters: ContextMenuAction;
  resetColumns: ContextMenuAction;
  chooseColumns: ContextMenuAction;
  toggleFullscreen: ContextMenuAction;
  exportCsv: ContextMenuAction;
  exportExcel: ContextMenuAction;
  /** Every loaded row, ignoring filters. */
  exportAllExcel: ContextMenuAction;
}

export interface ContextMenuContext<TData extends RowData> {
  cell: Cell<TData, unknown>;
  row: Row<TData>;
  column: Column<TData, unknown>;
  table: Table<TData>;
  api: DataGridApi<TData>;
  builtIn: ContextMenuBuiltIns;
  /** The default menu for this cell. */
  defaultItems: ContextMenuItem[];
}
