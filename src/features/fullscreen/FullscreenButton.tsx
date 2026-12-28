import { ActionIcon } from '@mantine/core';
import { IconMaximize, IconMinimize } from '@tabler/icons-react';
import type { RowData } from '@tanstack/react-table';
import { useDataGridContext } from '../../core/DataGridProvider';

/** Expands the grid to fill the browser window, and back. Works anywhere under a `DataGridRoot`. */
export function FullscreenButton<TData extends RowData>() {
  const { fullscreen, setFullscreen, labels } = useDataGridContext<TData>();
  const label = fullscreen ? labels.exitFullscreen : labels.enterFullscreen;
  // A native title: an open Mantine tooltip would use up the Escape that leaves full screen.
  return (
    <ActionIcon variant="default" size="md" title={label} aria-label={label} onClick={() => setFullscreen(!fullscreen)}>
      {fullscreen ? <IconMinimize size={16} /> : <IconMaximize size={16} />}
    </ActionIcon>
  );
}
