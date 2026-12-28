import { useCallback, useState, type ReactNode } from 'react';
import { ActionIcon, Button, Checkbox, CloseButton, Group, Popover, ScrollArea, Stack, Text, TextInput, Tooltip } from '@mantine/core';
import { IconColumns, IconPinned, IconPinnedOff, IconSearch } from '@tabler/icons-react';
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Column, RowData } from '@tanstack/react-table';
import { useDataGridContext } from '../../core/DataGridProvider';
import { DragHandleContext } from '../../features/drag-drop/RowDragContext';
import { DragHandle } from '../../features/drag-drop/DragHandle';
import { buildColumnTree, filterColumnTree, moveInColumnTree, type ColumnTreeNode } from '../../features/column-groups/columnTree';
import { getColumnLabel } from '../../utils/columns';
import { useOutsideDismiss } from '../../hooks/useOutsideDismiss';

const MANAGER_CLASS = 'mdg-column-manager';

const canToggle = <TData extends RowData>(column: Column<TData, unknown>) => column.getCanHide() && !column.columnDef.meta?.locked;

interface SortableItemProps {
  id: string;
  label: string;
  sortable: boolean;
  /** Locked entries keep a disabled handle. */
  locked: boolean;
  /** Content after the drag handle. */
  children: ReactNode;
  /** Content at the end of the line. */
  end?: ReactNode;
  /** Entries nested below (columns of a group). */
  nested?: ReactNode;
}

function SortableItem({ id, label, sortable, locked, children, end, nested }: SortableItemProps) {
  const { labels } = useDataGridContext();
  const disabled = !sortable || locked;
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });
  return (
    <DragHandleContext.Provider value={{ attributes, listeners, setActivatorNodeRef, disabled, isDragging }}>
      <div
        ref={setNodeRef}
        className="mdg-column-manager-item"
        data-dragging={isDragging || undefined}
        style={{ transform: CSS.Translate.toString(transform), transition }}
      >
        <Group gap={6} wrap="nowrap" justify="space-between">
          <Group gap={6} wrap="nowrap">
            {sortable && <DragHandle label={`${labels.dragColumn}: ${label}`} size={14} />}
            {children}
          </Group>
          {end}
        </Group>
        {nested}
      </div>
    </DragHandleContext.Provider>
  );
}

function ColumnItem<TData extends RowData>({ column, sortable }: { column: Column<TData, unknown>; sortable: boolean }) {
  const { labels, features, columnVisibility, groupHiddenColumns } = useDataGridContext<TData>();
  const label = getColumnLabel(column);
  const pinned = column.getIsPinned();
  return (
    <SortableItem
      id={column.id}
      label={label}
      sortable={sortable}
      locked={!!column.columnDef.meta?.locked}
      end={
        features.pinning &&
        column.getCanPin() && (
          <Tooltip label={pinned ? labels.unpin : labels.pinLeft} withinPortal>
            <ActionIcon
              size="sm"
              variant={pinned ? 'light' : 'subtle'}
              color="gray"
              aria-label={`${pinned ? labels.unpin : labels.pinLeft}: ${label}`}
              aria-pressed={!!pinned}
              onClick={() => column.pin(pinned ? false : 'left')}
            >
              {pinned ? <IconPinnedOff size={14} /> : <IconPinned size={14} />}
            </ActionIcon>
          </Tooltip>
        )
      }
    >
      {/* Shows the user's own choice, also while a collapsed column group hides the column. */}
      <Checkbox
        size="xs"
        label={label}
        checked={columnVisibility[column.id] ?? true}
        disabled={!canToggle(column) || groupHiddenColumns.has(column.id)}
        onChange={column.getToggleVisibilityHandler()}
      />
    </SortableItem>
  );
}

function GroupItem<TData extends RowData>({ node, sortable }: { node: ColumnTreeNode<TData>; sortable: boolean }) {
  const { table, columnVisibility } = useDataGridContext<TData>();
  const visible = node.columns.filter((c) => columnVisibility[c.id] ?? true).length;
  const toggleable = node.columns.filter(canToggle);
  const all = visible === node.columns.length;
  return (
    <SortableItem
      id={node.key}
      label={node.label}
      sortable={sortable}
      locked={node.columns.some((c) => c.columnDef.meta?.locked)}
      nested={
        <Stack gap={2} pl="lg" mt={2} role="group" aria-label={node.label}>
          <SortableContext items={node.columns.map((c) => c.id)} strategy={verticalListSortingStrategy}>
            {node.columns.map((column) => (
              <ColumnItem key={column.id} column={column} sortable={sortable} />
            ))}
          </SortableContext>
        </Stack>
      }
    >
      <Checkbox
        size="xs"
        fw={600}
        label={node.label}
        checked={all}
        indeterminate={visible > 0 && !all}
        disabled={!toggleable.length}
        onChange={() => table.setColumnVisibility((prev) => ({ ...prev, ...Object.fromEntries(toggleable.map((c) => [c.id, !all])) }))}
      />
    </SortableItem>
  );
}

function ColumnManagerContent<TData extends RowData>() {
  const { table, labels, features, isInternalColumn, api, columnManager } = useDataGridContext<TData>();
  const [search, setSearch] = useState('');
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const columns = table.getAllLeafColumns().filter((c) => !isInternalColumn(c.id));
  const tree = buildColumnTree(columns);
  const shown = filterColumnTree(tree, search);
  const sortable = features.ordering && !search.trim();

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    const order = moveInColumnTree(tree, String(active.id), String(over.id));
    if (order) table.setColumnOrder(order);
  };

  return (
    <>
      <Group gap={4} justify="space-between">
        <Button
          color="gray"
          c="var(--mantine-color-text)"
          size="compact-xs"
          variant="subtle"
          onClick={() => table.setColumnVisibility((prev) => ({ ...prev, ...Object.fromEntries(columns.map((c) => [c.id, true])) }))}
        >
          {labels.showAllColumns}
        </Button>
        <Button
          color="gray"
          c="var(--mantine-color-text)"
          size="compact-xs"
          variant="subtle"
          onClick={() =>
            table.setColumnVisibility((prev) => ({ ...prev, ...Object.fromEntries(columns.filter(canToggle).map((c) => [c.id, false])) }))
          }
        >
          {labels.hideAllColumns}
        </Button>
        <Button color="gray" c="var(--mantine-color-text)" size="compact-xs" variant="subtle" onClick={() => api.resetColumnLayout()}>
          {labels.resetColumns}
        </Button>
      </Group>
      {columnManager.searchable && (
        <TextInput
          size="xs"
          aria-label={labels.searchColumns}
          placeholder={labels.searchColumns}
          leftSection={<IconSearch size={14} aria-hidden />}
          value={search}
          onChange={(e) => setSearch(e.currentTarget.value)}
        />
      )}
      <ScrollArea.Autosize mah={columnManager.variant === 'panel' ? undefined : 360} type="auto" className="mdg-column-manager-list">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={shown.map((n) => n.key)} strategy={verticalListSortingStrategy}>
            <Stack gap={2}>
              {shown.map((node) =>
                node.group ? (
                  <GroupItem key={node.key} node={node} sortable={sortable} />
                ) : (
                  <ColumnItem key={node.key} column={node.columns[0]} sortable={sortable} />
                ),
              )}
              {!shown.length && (
                <Text size="xs" className="mdg-muted" role="status">
                  {labels.noColumnsFound}
                </Text>
              )}
            </Stack>
          </SortableContext>
        </DndContext>
      </ScrollArea.Autosize>
    </>
  );
}

/** "Columns" button: visibility, order and pinning in a popover, or in the panel docked to the grid (`columnManager.variant`). */
export function ColumnManager<TData extends RowData>() {
  const { labels, columnManager, columnManagerOpened: opened, setColumnManagerOpened: setOpened } = useDataGridContext<TData>();
  const panel = columnManager.variant === 'panel';
  const close = useCallback(() => setOpened(false), [setOpened]);
  useOutsideDismiss(opened && !panel, close, `.${MANAGER_CLASS}, [data-dg-columns-target]`);
  const button = (
    <Button
      size="xs"
      variant="default"
      leftSection={<IconColumns size={14} />}
      onClick={() => setOpened(!opened)}
      aria-expanded={opened}
      aria-haspopup={panel ? undefined : 'dialog'}
      data-dg-columns-target=""
    >
      {labels.columns}
    </Button>
  );
  if (panel) return button;
  return (
    <Popover
      opened={opened}
      onChange={setOpened}
      position="bottom-end"
      withinPortal
      shadow="md"
      closeOnClickOutside={false}
      classNames={{ dropdown: MANAGER_CLASS }}
    >
      <Popover.Target>{button}</Popover.Target>
      <Popover.Dropdown p="xs" role="dialog" aria-label={labels.columns}>
        <Stack gap={4} miw={240}>
          {columnManager.title && (
            <Text fw={600} size="sm">
              {columnManager.title}
            </Text>
          )}
          <ColumnManagerContent<TData> />
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );
}

/** @internal The docked variant, rendered by the grid beside its rows. */
export function ColumnManagerPanel<TData extends RowData>() {
  const { labels, columnManager, setColumnManagerOpened } = useDataGridContext<TData>();
  return (
    <section className="mdg-column-panel" aria-label={labels.columns} style={{ width: columnManager.width ?? 280 }}>
      <div className="mdg-column-panel-inner">
        <Group justify="space-between" wrap="nowrap">
          <Text fw={600} size="sm">
            {columnManager.title ?? labels.columns}
          </Text>
          <CloseButton size="sm" aria-label={labels.closePanel} onClick={() => setColumnManagerOpened(false)} />
        </Group>
        <ColumnManagerContent<TData> />
      </div>
    </section>
  );
}
