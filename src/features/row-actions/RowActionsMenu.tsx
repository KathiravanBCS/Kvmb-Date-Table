import { useState, type ReactNode } from 'react';
import { ActionIcon, Menu } from '@mantine/core';
import { IconDots } from '@tabler/icons-react';
import type { Row, RowData } from '@tanstack/react-table';
import { useStableDataGridContext } from '../../core/DataGridProvider';

export interface RowAction<TData extends RowData> {
  label: string;
  icon?: ReactNode;
  /** Mantine color of the item, e.g. `'red'` for destructive actions. */
  color?: string;
  onClick: (row: TData) => void;
  isHidden?: (row: TData) => boolean;
  isDisabled?: (row: TData) => boolean;
}

/** The "⋯" menu of a row, built from the grid's `rowActions`. */
export function RowActionsMenu<TData extends RowData>({ row }: { row: Row<TData> }) {
  const { props, labels } = useStableDataGridContext<TData>();
  const [opened, setOpened] = useState(false);
  const actions = (props.rowActions ?? []).filter((action) => !action.isHidden?.(row.original));
  if (!actions.length) return null;
  return (
    <Menu opened={opened} onChange={setOpened} position="bottom-end" withinPortal shadow="md">
      <Menu.Target>
        <ActionIcon size="sm" variant="subtle" color="gray" aria-label={labels.rowActions} onClick={(e) => e.stopPropagation()}>
          <IconDots size={16} />
        </ActionIcon>
      </Menu.Target>
      {/* Events of portalled menus still bubble to the row through React. */}
      <Menu.Dropdown onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
        {actions.map((action) => (
          <Menu.Item
            key={action.label}
            leftSection={action.icon}
            color={action.color}
            disabled={action.isDisabled?.(row.original)}
            onClick={() => action.onClick(row.original)}
          >
            {action.label}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}
