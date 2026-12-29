import type { CSSProperties, MouseEvent } from 'react';
import { Checkbox, Radio, Skeleton, Stack } from '@mantine/core';
import type { Row, RowData } from '@tanstack/react-table';
import clsx from 'clsx';
import { useDataGridContext } from '../../core/DataGridProvider';
import { RowActionsMenu } from '../../features/row-actions/RowActionsMenu';
import { EmptyState, ErrorState } from '../overlays/GridStates';
import { selectRowRange } from '../../features/selection/selectRowRange';

export interface GridCardListProps<TData extends RowData> {
  rows: Row<TData>[];
  loading: boolean;
  showSkeleton: boolean;
  showEmpty: boolean;
  preFilteredCount: number;
  className?: string;
  style?: CSSProperties;
  cardClassName?: string;
  cardStyle?: CSSProperties;
  emptyClassName: string;
  emptyStyle?: CSSProperties;
  errorClassName: string;
  errorStyle?: CSSProperties;
}

/** Responsive mobile card presentation for `renderCard`. Reuses grid state, selection, row style, and actions. */
export function GridCardList<TData extends RowData>({
  rows,
  showSkeleton,
  showEmpty,
  preFilteredCount,
  className,
  style,
  cardClassName,
  cardStyle,
  emptyClassName,
  emptyStyle,
  errorClassName,
  errorStyle,
}: GridCardListProps<TData>) {
  const { table, props, labels, features, selectionAnchorRef } = useDataGridContext<TData>();
  const renderCard = props.renderCard;
  if (!renderCard) return null;

  const showSelection = features.selection && (props.showSelectionColumn ?? true);
  const single = props.selectionMode === 'single';
  const rowActions = props.rowActions ?? [];

  if (props.error) {
    return (
      <div className={className} style={style}>
        {props.renderError ? (
          <div className={errorClassName} style={errorStyle}>
            <div className="mdg-state-cell">{props.renderError(props.error)}</div>
          </div>
        ) : (
          <ErrorState
            error={props.error}
            labels={labels}
            onRetry={props.onRetry}
            className={errorClassName}
            style={errorStyle}
          />
        )}
      </div>
    );
  }

  if (showSkeleton) {
    const count = Math.min(props.skeletonRows ?? 6, 8);
    return (
      <div className={clsx(className, 'mdg-card-list')} style={style} aria-busy="true">
        {Array.from({ length: count }, (_, idx) => (
          <div key={idx} className={clsx(cardClassName, 'mdg-card')} style={cardStyle} data-skeleton="" aria-hidden>
            <Stack gap="xs" style={{ flex: 1 }}>
              <Skeleton height={14} width="55%" radius="sm" />
              <Skeleton height={10} width="80%" radius="sm" />
              <Skeleton height={10} width="40%" radius="sm" />
            </Stack>
          </div>
        ))}
      </div>
    );
  }

  if (showEmpty) {
    return (
      <div className={className} style={style}>
        {props.renderEmpty ? (
          <div className={emptyClassName} style={emptyStyle}>
            <div className="mdg-state-cell">{props.renderEmpty({ filtered: preFilteredCount > 0 })}</div>
          </div>
        ) : (
          <EmptyState
            filtered={preFilteredCount > 0}
            labels={labels}
            className={emptyClassName}
            style={emptyStyle}
          />
        )}
      </div>
    );
  }

  const handleCardClick = (row: Row<TData>, event: MouseEvent<HTMLDivElement>) => {
    props.onRowClick?.(row, event);
    const target = event.target as HTMLElement;
    const onControl = !!target.closest('button, input, a, [role="checkbox"], [role="radio"], .mdg-editor');
    if (!onControl) props.onActiveRowChange?.(row.id, row);
    if (features.selection && props.selectOnRowClick && row.getCanSelect() && !onControl) {
      if (single) row.toggleSelected(true);
      else selectRowRange(table, selectionAnchorRef, row, !row.getIsSelected(), event.shiftKey);
    }
  };

  return (
    <div
      className={clsx(className, 'mdg-card-list')}
      style={style}
      role="list"
      aria-label={props['aria-label']}
      aria-labelledby={props['aria-labelledby']}
    >
      {rows.map((row, index) => {
        const selected = row.getIsSelected();
        const active = props.activeRowId !== undefined && props.activeRowId !== null && row.id === props.activeRowId;
        const visibleActions = rowActions.filter((a) => !a.isHidden?.(row.original));
        const customClass = props.getRowClassName?.(row);
        const customStyle = props.getRowStyle?.(row);
        const hasChromeRight = visibleActions.length > 0;
        const clickable = !!props.onRowClick || !!props.onActiveRowChange || (features.selection && !!props.selectOnRowClick);

        return (
          <div
            key={row.id}
            role="listitem"
            className={clsx(cardClassName, 'mdg-card', customClass)}
            style={{ ...cardStyle, ...customStyle }}
            data-row-id={row.id}
            data-row-index={index}
            data-selected={selected || undefined}
            data-active={active || undefined}
            data-clickable={clickable || undefined}
            onClick={(e) => handleCardClick(row, e)}
          >
            {showSelection && (
              <div className="mdg-card-select" onClick={(e) => e.stopPropagation()}>
                {single ? (
                  <Radio
                    size="xs"
                    aria-label={labels.selectRow}
                    checked={selected}
                    disabled={!row.getCanSelect()}
                    onChange={() => row.toggleSelected(true)}
                  />
                ) : (
                  <Checkbox
                    size="xs"
                    aria-label={labels.selectRow}
                    checked={selected}
                    indeterminate={!selected && row.getIsSomeSelected()}
                    disabled={!row.getCanSelect()}
                    onChange={(e) =>
                      selectRowRange(
                        table,
                        selectionAnchorRef,
                        row,
                        e.currentTarget.checked,
                        (e.nativeEvent as globalThis.MouseEvent).shiftKey === true,
                      )
                    }
                  />
                )}
              </div>
            )}
            <div className="mdg-card-body">
              {renderCard({
                row,
                table,
                index,
                selected,
                toggleSelected: (value) => row.toggleSelected(value),
                actions: visibleActions,
              })}
            </div>
            {hasChromeRight && (
              <div className="mdg-card-actions" onClick={(e) => e.stopPropagation()}>
                <RowActionsMenu row={row} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
