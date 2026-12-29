import { useState } from 'react';
import { ActionIcon, Button, Group, Menu, Text, Tooltip } from '@mantine/core';
import {
  IconCheck,
  IconChevronsDown,
  IconChevronsUp,
  IconCopy,
  IconDownload,
  IconFileSpreadsheet,
  IconFileTypeCsv,
  IconLayoutRows,
} from '@tabler/icons-react';
import type { RowData } from '@tanstack/react-table';
import { useDataGridContext } from '../../core/DataGridProvider';
import type { GridDensity } from '../../core/grid.types';
import { exportToCsv } from '../../export/csv';

export function DensityMenu<TData extends RowData>() {
  const { density, setDensity, labels } = useDataGridContext<TData>();
  const options: { value: GridDensity; label: string }[] = [
    { value: 'compact', label: labels.densityCompact },
    { value: 'standard', label: labels.densityStandard },
    { value: 'comfortable', label: labels.densityComfortable },
  ];
  return (
    <Menu position="bottom-end" withinPortal>
      <Menu.Target>
        <Tooltip label={labels.density} withinPortal>
          <ActionIcon variant="default" size="md" aria-label={labels.density}>
            <IconLayoutRows size={16} />
          </ActionIcon>
        </Tooltip>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>{labels.density}</Menu.Label>
        {options.map((o) => (
          <Menu.Item
            key={o.value}
            onClick={() => setDensity(o.value)}
            // Mantine forces role="menuitem", so the current choice is exposed via aria-current.
            aria-current={density === o.value ? 'true' : undefined}
            leftSection={<IconCheck size={14} style={{ visibility: density === o.value ? 'visible' : 'hidden' }} aria-hidden />}
            fw={density === o.value ? 600 : undefined}
          >
            {o.label}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}

export function ExportMenu<TData extends RowData>() {
  const { table, labels, api, props, announce, exportOptions } = useDataGridContext<TData>();
  const [busy, setBusy] = useState(false);
  const selectedCount = Object.keys(table.getState().rowSelection).length;
  const csv = (rows: 'filtered' | 'selected') => exportToCsv(table, { filename: exportOptions.filename, ...exportOptions.csv, rows });
  const excel = async (rows: 'filtered' | 'selected') => {
    setBusy(true);
    try {
      await api.exportExcel({ filename: exportOptions.filename, ...exportOptions.excel, rows });
    } catch (error) {
      if (props.onExportError) props.onExportError(error);
      else console.error(error);
    } finally {
      setBusy(false);
    }
  };
  const copy = async () => {
    try {
      const { rowCount } = await api.copyToClipboard({ rows: selectedCount ? 'selected' : 'filtered' });
      announce(labels.copiedRows(rowCount));
    } catch (error) {
      announce(labels.copyFailed);
      if (props.onExportError) props.onExportError(error);
      else console.error(error);
    }
  };
  return (
    <Menu position="bottom-end" withinPortal>
      <Menu.Target>
        <Button
          size="xs"
          variant="default"
          leftSection={<IconDownload size={14} />}
          loading={busy}
          aria-label={busy ? labels.exporting : labels.export}
        >
          {labels.export}
        </Button>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item leftSection={<IconFileTypeCsv size={16} />} onClick={() => csv('filtered')}>
          {labels.exportCsvFiltered}
        </Menu.Item>
        <Menu.Item leftSection={<IconFileTypeCsv size={16} />} disabled={!selectedCount} onClick={() => csv('selected')}>
          {labels.exportCsvSelected}
        </Menu.Item>
        <Menu.Divider />
        <Menu.Item leftSection={<IconFileSpreadsheet size={16} />} onClick={() => void excel('filtered')}>
          {labels.exportExcelFiltered}
        </Menu.Item>
        <Menu.Item leftSection={<IconFileSpreadsheet size={16} />} disabled={!selectedCount} onClick={() => void excel('selected')}>
          {labels.exportExcelSelected}
        </Menu.Item>
        <Menu.Divider />
        <Menu.Item leftSection={<IconCopy size={16} />} onClick={() => void copy()}>
          {labels.copyToClipboard}
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}

/** Selection summary, "select all filtered" shortcut and consumer bulk actions. */
export function SelectionBar<TData extends RowData>() {
  const { table, labels, props, features, api } = useDataGridContext<TData>();
  const selection = table.getState().rowSelection;
  const count = Object.keys(selection).filter((k) => selection[k]).length;
  if (!count) return null;
  const filteredCount = table.getFilteredRowModel().flatRows.filter((r) => r.getCanSelect()).length;
  const pageAll = features.pagination && table.getIsAllPageRowsSelected();
  const allFiltered = table.getIsAllRowsSelected();
  const multi = props.selectionMode !== 'single';
  return (
    <Group gap="xs" className="mdg-selection-bar" role="status" aria-live="polite">
      <Text size="xs" fw={600}>
        {labels.selectedCount(count)}
      </Text>
      {multi && pageAll && !allFiltered && !props.manualPagination && filteredCount > count && (
        <Button
          color="gray"
          c="var(--mantine-color-text)"
          size="compact-xs"
          variant="subtle"
          onClick={() => table.toggleAllRowsSelected(true)}
        >
          {labels.selectAllFiltered(filteredCount)}
        </Button>
      )}
      {multi && allFiltered && filteredCount > 1 && (
        <Text size="xs" className="mdg-muted">
          {labels.allFilteredSelected(filteredCount)}
        </Text>
      )}
      <Button color="gray" c="var(--mantine-color-text)" size="compact-xs" variant="subtle" onClick={() => api.clearSelection()}>
        {labels.clearSelection}
      </Button>
      {props.renderBulkActions?.({
        selectedRows: api.getSelectedRows(),
        table,
        clearSelection: api.clearSelection,
      })}
    </Group>
  );
}

/** Expand/collapse controls for hierarchical tree grids (`getSubRows`). */
export function TreeExpandControls<TData extends RowData>() {
  const { labels, props, api } = useDataGridContext<TData>();
  if (!props.getSubRows) return null;
  return (
    <Group gap={4}>
      <Button
        size="compact-xs"
        variant="subtle"
        color="gray"
        c="var(--mantine-color-text)"
        leftSection={<IconChevronsDown size={14} />}
        onClick={() => api.expandAll()}
      >
        {labels.expandAll}
      </Button>
      <Button
        size="compact-xs"
        variant="subtle"
        color="gray"
        c="var(--mantine-color-text)"
        leftSection={<IconChevronsUp size={14} />}
        onClick={() => api.collapseAll()}
      >
        {labels.collapseAll}
      </Button>
    </Group>
  );
}
