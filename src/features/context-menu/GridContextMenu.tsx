import { Menu } from '@mantine/core';
import {
  IconArrowBackUp,
  IconColumns,
  IconCopy,
  IconFileSpreadsheet,
  IconFileTypeCsv,
  IconFilter,
  IconFilterOff,
  IconMaximize,
  IconMinimize,
  IconRowInsertTop,
} from '@tabler/icons-react';
import type { Cell, RowData } from '@tanstack/react-table';
import { useDataGridContext } from '../../core/DataGridProvider';
import type { DataGridContextValue } from '../../core/useDataGrid';
import { getExportValue, isInternalColumnId } from '../../export/shared';
import { writeClipboardText } from '../../export/clipboard';
import { toCsv } from '../../export/csv';
import { getColumnLabel } from '../../utils/columns';
import { getColumnFilterVariant } from '../filtering/facets';
import { setColumnQuickFilter } from '../filtering/filter.model';
import { isEmptyValue, toIsoDay } from '../filtering/filter.operators';
import type { FilterOperator, FilterValue, FilterVariant } from '../filtering/filter.types';
import { toPercentUnits } from '../filtering/percent';
import { getDisplayColumns } from '../cell-selection/useCellSelection';
import type { ContextMenuBuiltIns, ContextMenuItem } from './contextMenu.types';

export interface ContextMenuTarget {
  x: number;
  y: number;
  rowId: string;
  columnId: string;
  rowIndex: number;
  colIndex: number;
}

export interface GridContextMenuProps {
  target: ContextMenuTarget | null;
  onClose: () => void;
}

/** The condition that keeps rows with the same value as the cell. */
export function getValueFilter(variant: FilterVariant, value: unknown): { operator: FilterOperator; value?: FilterValue } {
  if (isEmptyValue(value)) return { operator: 'isEmpty' };
  switch (variant) {
    case 'number':
      return { operator: 'eq', value: Number(value) };
    case 'percent':
      return { operator: 'eq', value: toPercentUnits(value) as number };
    case 'date':
      return { operator: 'on', value: toIsoDay(value) };
    case 'boolean':
      return { operator: value === true ? 'isTrue' : 'isFalse' };
    case 'select':
    case 'multiSelect':
      return { operator: 'in', value: Array.isArray(value) ? value.map(String) : [String(value)] };
    default:
      return { operator: 'equals', value: String(value) };
  }
}

function buildItems<TData extends RowData>(ctx: DataGridContextValue<TData>, cell: Cell<TData, unknown>, target: ContextMenuTarget) {
  const { table, api, labels, features, props, announce } = ctx;
  const { row, column } = cell;
  const icon = 14;
  const internal = isInternalColumnId(column.id);
  const canFilter = !internal && features.filtering && !!column.accessorFn && column.columnDef.enableColumnFilter !== false;
  const inSelection = ctx.cellSelection.isSelected({ row: target.rowIndex, col: target.colIndex });

  const copy = async (write: () => Promise<unknown>) => {
    try {
      await write();
      announce(labels.copied);
    } catch (error) {
      announce(labels.copyFailed);
      props.onExportError?.(error);
    }
  };
  const copyValues = (values: unknown[]) => copy(() => writeClipboardText(toCsv([values], { delimiter: '\t' })));
  const excel = (rows: 'filtered' | 'all') => {
    api.exportExcel({ filename: ctx.exportOptions.filename, ...ctx.exportOptions.excel, rows }).catch((error: unknown) => {
      if (props.onExportError) props.onExportError(error);
      else console.error(error);
    });
  };

  const builtIn: ContextMenuBuiltIns = {
    filterByValue: {
      label: labels.filterByValue(getColumnLabel(column)),
      icon: <IconFilter size={icon} />,
      disabled: !canFilter,
      onClick: () => {
        const filter = getValueFilter(getColumnFilterVariant(column), cell.getValue());
        ctx.setFilterModel((prev) => setColumnQuickFilter(prev, column.id, filter.operator, filter.value));
      },
    },
    copyCells: {
      label: inSelection ? labels.copyCells : labels.copyCell,
      icon: <IconCopy size={icon} />,
      disabled: internal,
      onClick: () => void (inSelection ? copy(ctx.cellSelection.copy) : copyValues([getExportValue(row, column)])),
    },
    copyRow: {
      label: labels.copyRow,
      icon: <IconRowInsertTop size={icon} />,
      onClick: () =>
        void copyValues(
          getDisplayColumns(table)
            .filter((c) => !isInternalColumnId(c.id))
            .map((c) => getExportValue(row, c)),
        ),
    },
    clearFilters: {
      label: labels.clearFilters,
      icon: <IconFilterOff size={icon} />,
      disabled: ctx.activeFilterCount === 0 && !table.getState().globalFilter,
      onClick: () => api.clearFilters(),
    },
    resetColumns: { label: labels.resetColumns, icon: <IconArrowBackUp size={icon} />, onClick: () => api.resetColumnLayout() },
    chooseColumns: { label: labels.chooseColumns, icon: <IconColumns size={icon} />, onClick: () => ctx.setColumnManagerOpened(true) },
    toggleFullscreen: {
      label: ctx.fullscreen ? labels.exitFullscreen : labels.enterFullscreen,
      icon: ctx.fullscreen ? <IconMinimize size={icon} /> : <IconMaximize size={icon} />,
      onClick: () => ctx.setFullscreen(!ctx.fullscreen),
    },
    exportCsv: {
      label: labels.exportCsvFiltered,
      icon: <IconFileTypeCsv size={icon} />,
      onClick: () => void api.exportCsv({ filename: ctx.exportOptions.filename, ...ctx.exportOptions.csv, rows: 'filtered' }),
    },
    exportExcel: { label: labels.exportExcelFiltered, icon: <IconFileSpreadsheet size={icon} />, onClick: () => excel('filtered') },
    exportAllExcel: { label: labels.exportExcelAll, icon: <IconFileSpreadsheet size={icon} />, onClick: () => excel('all') },
  };

  const sections: ContextMenuItem[][] = [
    [...(canFilter ? [builtIn.filterByValue] : []), ...(internal ? [] : [builtIn.copyCells]), builtIn.copyRow],
    [
      ...(features.filtering || features.globalFilter ? [builtIn.clearFilters] : []),
      builtIn.resetColumns,
      ...(ctx.columnManager.variant === 'panel' && features.hiding ? [builtIn.chooseColumns] : []),
      ...(features.fullscreen ? [builtIn.toggleFullscreen] : []),
    ],
    features.export ? [builtIn.exportCsv, builtIn.exportExcel, builtIn.exportAllExcel] : [],
  ];
  const defaultItems = sections.filter((s) => s.length).flatMap<ContextMenuItem>((s, i) => (i ? ['divider', ...s] : s));
  return props.contextMenuItems?.({ cell, row, column, table, api, builtIn, defaultItems }) ?? defaultItems;
}

/** Right-click menu of a body cell, anchored to the pointer. */
export function GridContextMenu<TData extends RowData>({ target, onClose }: GridContextMenuProps) {
  const ctx = useDataGridContext<TData>();
  const row = target ? ctx.table.getRowModel().rows.find((r) => r.id === target.rowId) : undefined;
  const cell = row?.getAllCells().find((c) => c.column.id === target?.columnId);
  if (!target || !cell) return null;
  const items = buildItems(ctx, cell, target);
  if (!items.length) return null;
  return (
    <Menu
      key={`${target.x}:${target.y}`}
      opened
      onChange={(opened) => !opened && onClose()}
      position="bottom-start"
      offset={2}
      withinPortal
      shadow="md"
      transitionProps={{ duration: 0 }}
    >
      <Menu.Target>
        <span aria-hidden style={{ position: 'fixed', left: target.x, top: target.y, width: 0, height: 0 }} />
      </Menu.Target>
      <Menu.Dropdown
        aria-label={ctx.labels.contextMenu}
        onKeyDown={(e) => e.stopPropagation()}
        onContextMenu={(e) => e.preventDefault()}
        onClick={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {items.map((item, index) =>
          item === 'divider' ? (
            <Menu.Divider key={`divider-${index}`} />
          ) : (
            <Menu.Item key={item.label} leftSection={item.icon} color={item.color} disabled={item.disabled} onClick={item.onClick}>
              {item.label}
            </Menu.Item>
          ),
        )}
      </Menu.Dropdown>
    </Menu>
  );
}
