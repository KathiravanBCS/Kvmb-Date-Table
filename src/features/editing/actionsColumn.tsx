import { ActionIcon, Group, Loader, Tooltip } from '@mantine/core';
import { IconAlertTriangle, IconCheck, IconPencil, IconX } from '@tabler/icons-react';
import type { CellContext, ColumnDef, RowData } from '@tanstack/react-table';
import { RowActionsMenu } from '../row-actions/RowActionsMenu';
import { ACTIONS_COLUMN_ID } from '../../core/grid.constants';
import { useStableDataGridContext } from '../../core/DataGridProvider';

function ActionsHeader() {
  const { labels } = useStableDataGridContext();
  return <span className="mdg-sr-only">{labels.rowActions}</span>;
}

function ActionsCell<TData extends RowData>({ row, table }: CellContext<TData, unknown>) {
  const { editing, labels, props } = useStableDataGridContext<TData>();
  if (row.getIsGrouped()) return null;
  const isEditing = props.editMode === 'row' && editing.active?.rowId === row.id;
  const save = editing.saveStates[row.id];
  const draft = editing.drafts[row.id];

  if (save?.status === 'saving') {
    return <Loader size="xs" aria-label={labels.saving} />;
  }
  if (isEditing) {
    return (
      <Group gap={4} wrap="nowrap" justify="center">
        <Tooltip label={labels.save} withinPortal>
          <ActionIcon
            size="sm"
            variant="subtle"
            color="green"
            aria-label={labels.save}
            loading={draft?.validating}
            onClick={(e) => {
              e.stopPropagation();
              void editing.commit();
            }}
          >
            <IconCheck size={16} />
          </ActionIcon>
        </Tooltip>
        <Tooltip label={labels.cancel} withinPortal>
          <ActionIcon
            size="sm"
            variant="subtle"
            color="gray"
            aria-label={labels.cancel}
            onClick={(e) => {
              e.stopPropagation();
              editing.cancel();
            }}
          >
            <IconX size={16} />
          </ActionIcon>
        </Tooltip>
      </Group>
    );
  }
  const canEdit =
    editing.enabled && props.editMode === 'row' && table.getVisibleLeafColumns().some((c) => editing.isCellEditable(row, c.id));
  return (
    <Group gap={4} wrap="nowrap" justify="center">
      {save?.status === 'error' && (
        <Tooltip label={`${labels.saveFailed}: ${save.error ?? ''}`} withinPortal>
          <ActionIcon
            size="sm"
            variant="subtle"
            color="red"
            aria-label={`${labels.saveFailed}: ${save.error ?? ''}`}
            onClick={() => editing.dismissSaveError(row.id)}
          >
            <IconAlertTriangle size={16} />
          </ActionIcon>
        </Tooltip>
      )}
      {canEdit && (
        <Tooltip label={labels.edit} withinPortal>
          <ActionIcon
            size="sm"
            variant="subtle"
            aria-label={labels.edit}
            onClick={(e) => {
              e.stopPropagation();
              editing.startEditing(row.id);
            }}
          >
            <IconPencil size={16} />
          </ActionIcon>
        </Tooltip>
      )}
      <RowActionsMenu row={row} />
    </Group>
  );
}

/** Column at the end of the row with the row edit buttons and / or the `rowActions` menu. */
export function createActionsColumn<TData extends RowData>({ edit, menu }: { edit: boolean; menu: boolean }): ColumnDef<TData, unknown> {
  const size = !edit ? 56 : menu ? 112 : 84;
  return {
    id: ACTIONS_COLUMN_ID,
    header: ActionsHeader,
    cell: ActionsCell,
    size,
    minSize: size,
    maxSize: size,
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
