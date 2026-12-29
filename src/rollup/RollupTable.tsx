import { Fragment, useCallback, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Group,
  Paper,
  SimpleGrid,
  Skeleton,
  Stack,
  Table,
  Text,
  UnstyledButton,
} from '@mantine/core';
import { useElementSize } from '@mantine/hooks';
import {
  IconAlertCircle,
  IconArrowUpRight,
  IconChevronDown,
  IconChevronRight,
  IconDatabaseOff,
  IconDownload,
  IconRefresh,
} from '@tabler/icons-react';
import { buildRollupRoute, exportRollupCsv } from './buildGroupedRollup';
import { filterRollupChildren, useExpansion } from './useExpansion';
import type { RollupChipCount, RollupColumn, RollupGroupRow, RollupResult, RollupRow } from './rollup.types';

/** Declarative column for sample child records shown inside an expanded row panel. */
export interface RollupChildColumn<TChild> {
  key: string;
  label: ReactNode;
  align?: 'left' | 'center' | 'right';
  width?: number | string;
  render: (child: TChild) => ReactNode;
}

export interface RollupTableProps<TChild = unknown> {
  /**
   * High-level declarative mode: pass the server `RollupResult` and let `RollupTable`
   * handle columns, heat tint, late badges, expansion, filter chips, footer, mobile cards,
   * and CSV export automatically.
   */
  data?: RollupResult<TChild>;
  /** Low-level custom mode: supply pre-built `columns` and `rows` directly. */
  columns?: RollupColumn[];
  rows?: RollupRow[];
  /** Totals row cells aligned with `columns` (low-level mode). */
  footer?: ReactNode[];
  /** Optional explanatory note rendered beneath the footer row (e.g. when groups overlap). */
  footerNote?: ReactNode;
  /** Custom overlap explanation shown when `data.overlapping` is true. */
  overlapNote?: ReactNode;
  /** Column header labels used in declarative `data` mode. */
  entityLabel?: ReactNode;
  totalLabel?: ReactNode;
  lateLabel?: ReactNode;
  amountLabel?: ReactNode;
  /** Noun used in "Showing X of Y {noun}" and empty messages. Default `'records'`. */
  noun?: string;
  /** Initial chip filter when expanding a row via its chevron toggle. Default `'OPEN'`. */
  defaultFilter?: string;
  /** Formatter for the amount column (e.g. `(v) => '$' + v.toLocaleString()`). */
  formatAmount?: (value: number) => ReactNode;
  /** Show heat-map tint on non-zero count cells. Default `true`. */
  heatTint?: boolean;
  /** Show the footer totals row in `data` mode. Default `true`. */
  showFooter?: boolean;
  /** Enable one-click CSV export in `data` mode (or pass a custom filename). */
  exportCsv?: boolean | string;
  /** Child table columns rendered inside an expanded row panel (`data` mode). */
  childColumns?: RollupChildColumn<TChild>[];
  /** Optional custom renderer for the child list inside an expanded row panel (`data` mode). */
  renderChildren?: (children: TChild[], row: RollupGroupRow<TChild>, activeFilter: string) => ReactNode;
  /** Optional expandable detail renderer beneath each child row (e.g. line items). */
  renderChildDetail?: (child: TChild) => ReactNode;
  /** Stable key extractor for each child record (defaults to `child.id` or index). */
  getChildId?: (child: TChild, index: number) => string;
  /** Accessors used by filter chips inside expanded panels (`data` mode). */
  getChildStatus?: (child: TChild) => string;
  isChildLate?: (child: TChild) => boolean;
  isChildOpen?: (child: TChild) => boolean;
  /** Called when the user clicks "View all" inside an expanded panel (`data` mode). */
  onViewAll?: (route: string, row: RollupGroupRow<TChild>, activeFilter: string) => void;
  /** Customizes the route passed to `onViewAll` (defaults to appending `?category=&status=`). */
  buildViewAllRoute?: (row: RollupGroupRow<TChild>, activeFilter: string) => string;

  /** Container width (px) below which rows switch to cards. Default `720`. */
  cardsBelow?: number;
  /** Minimum width (px) of the `<table>` inside the horizontal scroll container. Default `880`. */
  minWidth?: number;
  /** Accessible name (`aria-label`) of the table or card list. */
  label: string;
  /** Optional heading rendered above the table. */
  title?: ReactNode;
  /** Optional subtitle rendered below `title`. */
  subtitle?: ReactNode;
  /** Extra controls rendered on the right of the header bar. */
  actions?: ReactNode;
  /** Custom CSV export handler (overrides `exportCsv`). */
  onExportCsv?: () => void;
  exportCsvLabel?: string;
  /** Optional explicit override for responsive layout (useful for previews and testing). */
  viewMode?: 'auto' | 'table' | 'card';
  /** Show skeleton loading rows. */
  loading?: boolean;
  skeletonRows?: number;
  /** Error state message or Error object. */
  error?: ReactNode | Error | null;
  /** Retry callback shown in the error state. */
  onRetry?: () => void;
  /** Empty state rendered when there are no rows. */
  empty?: ReactNode;
  /** Called when Enter or Space is pressed on a focused row (low-level mode). */
  onRowKeyToggle?: (key: string) => void;
  /** Called when Escape is pressed inside the table (low-level mode). */
  onCollapse?: () => void;
  className?: string;
  style?: CSSProperties;
}

const defaultFormatAmount = (value: number) => value.toLocaleString();

function getDefaultChildId<TChild>(child: TChild, index: number): string {
  if (child && typeof child === 'object' && 'id' in child) {
    const id = (child as { id: unknown }).id;
    if (typeof id === 'string' || typeof id === 'number') return String(id);
  }
  return String(index);
}

/**
 * Generic grouped rollup table.
 *
 * Supports a concise declarative API (`<RollupTable data={result} ... />`) where
 * columns, heat-tinted clickable count cells, late badges, expansion state, filter chips,
 * nested child details, footer totals, CSV export, and mobile cards all work out of the box,
 * as well as low-level `columns` + `rows` for custom layouts.
 */
export function RollupTable<TChild = unknown>({
  data,
  columns: customColumns,
  rows: customRows,
  footer: customFooter,
  footerNote: customFooterNote,
  overlapNote,
  entityLabel = 'Category',
  totalLabel = 'Total',
  lateLabel = 'Late',
  amountLabel = 'Value',
  noun = 'records',
  defaultFilter = 'OPEN',
  formatAmount = defaultFormatAmount,
  heatTint = true,
  showFooter = true,
  exportCsv,
  childColumns,
  renderChildren,
  renderChildDetail,
  getChildId = getDefaultChildId,
  getChildStatus,
  isChildLate,
  isChildOpen,
  onViewAll,
  buildViewAllRoute,
  cardsBelow = 720,
  minWidth = 880,
  label,
  title,
  subtitle,
  actions,
  onExportCsv,
  exportCsvLabel = 'Export CSV',
  viewMode = 'auto',
  loading = false,
  skeletonRows = 5,
  error = null,
  onRetry,
  empty,
  onRowKeyToggle,
  onCollapse,
  className,
  style,
}: RollupTableProps<TChild>) {
  const { ref: measureRef, width } = useElementSize<HTMLDivElement>();
  const rowRefs = useRef<Array<HTMLElement | null>>([]);
  const expansion = useExpansion(defaultFilter);
  const [openChildId, setOpenChildId] = useState<string | null>(null);

  // Derive columns, rows, footer, and overlap note automatically when `data` is passed.
  const isDeclarative = data !== undefined;
  let columns: RollupColumn[] = customColumns ?? [];
  let rows: RollupRow[] = customRows ?? [];
  let footer: ReactNode[] | undefined = customFooter;
  let footerNote: ReactNode | undefined = customFooterNote;

  if (data) {
    let maxCount = 0;
    for (const row of data.rows) {
      for (const g of data.groups) {
        maxCount = Math.max(maxCount, row.byGroup[g.key] ?? 0);
      }
    }

    columns = [
      { key: '__entity', label: entityLabel, width: 220 },
      { key: '__total', label: totalLabel, align: 'right', width: 84 },
      ...data.groups.map((g) => ({
        key: g.key,
        label: g.label,
        align: 'right' as const,
        width: 96,
      })),
      { key: '__late', label: lateLabel, align: 'right', width: 92 },
      { key: '__amount', label: amountLabel, align: 'right', width: 120 },
    ];

    const canFilterChildren = !!(getChildStatus && isChildLate && isChildOpen);

    rows = data.rows.map((group) => {
      const key = String(group.id);
      const isOpen = expansion.expanded?.key === key;
      const activeFilter = isOpen ? expansion.expanded!.filter : defaultFilter;
      const filteredChildren =
        isOpen && canFilterChildren
          ? filterRollupChildren(group.children, activeFilter, {
              getStatus: getChildStatus!,
              isLate: isChildLate!,
              isOpen: isChildOpen!,
            })
          : isOpen
            ? group.children
            : [];

      const chipCounts = group.chipCounts ?? [];
      const activeChip = chipCounts.find((c) => c.key === activeFilter);
      const totalForChip = activeChip ? activeChip.count : group.total;
      const route = buildViewAllRoute
        ? buildViewAllRoute(group, activeFilter)
        : buildRollupRoute(group.route.split('?')[0] || group.route, group.id, activeFilter);

      const hasExpandablePanel =
        chipCounts.length > 0 || !!childColumns?.length || !!renderChildren || group.children.length > 0;

      const panel = hasExpandablePanel ? (
        <Stack gap="xs">
          {chipCounts.length > 0 && canFilterChildren && (
            <RollupFilterChips
              chips={chipCounts}
              activeFilter={activeFilter}
              onChange={expansion.setFilter}
              shownCount={filteredChildren.length}
              totalCount={totalForChip}
              noun={noun}
            />
          )}

          {renderChildren ? (
            renderChildren(filteredChildren, group, activeFilter)
          ) : childColumns && childColumns.length > 0 ? (
            filteredChildren.length === 0 ? (
              <Text size="xs" c="dimmed" py="xs">
                No sample {noun} match this filter in {group.label}.
              </Text>
            ) : (
              <Table.ScrollContainer minWidth={560}>
                <Table fz="xs" highlightOnHover withTableBorder>
                  <Table.Thead>
                    <Table.Tr>
                      {renderChildDetail && <Table.Th w={32} />}
                      {childColumns.map((col) => (
                        <Table.Th key={col.key} w={col.width} ta={col.align}>
                          {col.label}
                        </Table.Th>
                      ))}
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {filteredChildren.map((child, childIdx) => {
                      const childKey = `${key}:${getChildId(child, childIdx)}`;
                      const detailOpen = openChildId === childKey;
                      return (
                        <Fragment key={childKey}>
                          <Table.Tr>
                            {renderChildDetail && (
                              <Table.Td>
                                <ActionIcon
                                  size="xs"
                                  variant="subtle"
                                  color="gray"
                                  aria-label={`${detailOpen ? 'Hide' : 'Show'} details`}
                                  aria-expanded={detailOpen}
                                  onClick={() => setOpenChildId((cur) => (cur === childKey ? null : childKey))}
                                >
                                  {detailOpen ? <IconChevronDown size={13} /> : <IconChevronRight size={13} />}
                                </ActionIcon>
                              </Table.Td>
                            )}
                            {childColumns.map((col) => (
                              <Table.Td key={col.key} ta={col.align}>
                                {col.render(child)}
                              </Table.Td>
                            ))}
                          </Table.Tr>
                          {renderChildDetail && detailOpen && (
                            <Table.Tr>
                              <Table.Td colSpan={childColumns.length + 1} bg="var(--mantine-color-body)">
                                {renderChildDetail(child)}
                              </Table.Td>
                            </Table.Tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </Table.Tbody>
                </Table>
              </Table.ScrollContainer>
            )
          ) : null}

          <Group justify="space-between" align="center" wrap="wrap" gap="xs">
            <Text size="xs" c="dimmed">
              {group.moreCount > 0
                ? `${group.moreCount.toLocaleString()} more ${noun} beyond this sample.`
                : `All sample ${noun} are loaded.`}
            </Text>
            {onViewAll && (group.moreCount > 0 || activeFilter !== 'ALL') && (
              <Button
                size="compact-xs"
                variant="light"
                rightSection={<IconArrowUpRight size={13} />}
                onClick={() => onViewAll(route, group, activeFilter)}
              >
                View all ({totalForChip.toLocaleString()})
              </Button>
            )}
          </Group>
        </Stack>
      ) : undefined;

      const card = (
        <Stack gap="xs">
          <Group justify="space-between" align="flex-start" wrap="nowrap">
            <RollupRowToggle
              label={group.label}
              open={isOpen}
              ariaLabel={`${isOpen ? 'Collapse' : 'Expand'} ${group.label}`}
              onClick={() => expansion.toggleRow(key)}
            />
            <Group gap="xs" wrap="nowrap">
              <RollupLateBadge
                count={group.late}
                onClick={() => expansion.openCell(key, 'LATE')}
                ariaLabel={`Show ${group.late} late ${noun} in ${group.label}`}
              />
              <Text size="sm" fw={600}>
                {formatAmount(group.amount)}
              </Text>
            </Group>
          </Group>
          <SimpleGrid cols={Math.min(data.groups.length, 4)} spacing={6}>
            {data.groups.map((g) => {
              const count = group.byGroup[g.key] ?? 0;
              return (
                <Paper key={g.key} p={6} radius="sm" withBorder>
                  <Text size="xs" c="dimmed" truncate>
                    {g.label}
                  </Text>
                  <RollupCountCell
                    value={count}
                    max={heatTint ? maxCount : 0}
                    active={isOpen && activeFilter === g.key}
                    expanded={isOpen && activeFilter === g.key}
                    ariaLabel={`${group.label}: ${count} ${g.label} ${noun}`}
                    onClick={() => expansion.openCell(key, g.key)}
                  />
                </Paper>
              );
            })}
          </SimpleGrid>
        </Stack>
      );

      return {
        key,
        label: `${group.label}: ${group.total} ${noun}`,
        open: isOpen,
        panel,
        card,
        cells: [
          <RollupRowToggle
            key="toggle"
            label={group.label}
            open={isOpen}
            ariaLabel={`${isOpen ? 'Collapse' : 'Expand'} ${group.label}`}
            onClick={() => expansion.toggleRow(key)}
          />,
          <Text key="total" size="sm" fw={600}>
            {group.total.toLocaleString()}
          </Text>,
          ...data.groups.map((g) => {
            const count = group.byGroup[g.key] ?? 0;
            const isCellActive = isOpen && activeFilter === g.key;
            return (
              <RollupCountCell
                key={g.key}
                value={count}
                max={heatTint ? maxCount : 0}
                active={isCellActive}
                expanded={isCellActive}
                ariaLabel={`${group.label}: ${count} ${g.label} ${noun}`}
                onClick={() => expansion.openCell(key, g.key)}
              />
            );
          }),
          <RollupLateBadge
            key="late"
            count={group.late}
            onClick={() => expansion.openCell(key, 'LATE')}
            ariaLabel={`Show ${group.late} late ${noun} in ${group.label}`}
          />,
          <Text key="amount" size="sm" fw={500}>
            {formatAmount(group.amount)}
          </Text>,
        ],
      };
    });

    if (showFooter && data.footer) {
      footer = [
        data.overlapping ? 'Total (unique)' : 'Total',
        data.footer.total.toLocaleString(),
        ...data.groups.map((g) => (data.footer!.byGroup[g.key] ?? 0).toLocaleString()),
        data.footer.late > 0 ? `${data.footer.late.toLocaleString()} late` : '0',
        formatAmount(data.footer.amount),
      ];
    }

    if (!footerNote && data.overlapping) {
      footerNote =
        overlapNote ??
        `Footer counts unique ${noun}. Group rows may sum higher when records belong to more than one group.`;
    }
  }

  const toggleRowFromExpansion = expansion.toggleRow;
  const collapseFromExpansion = expansion.collapse;
  const effectiveExportCsv =
    onExportCsv ??
    (data && exportCsv
      ? () =>
          exportRollupCsv(
            data,
            typeof exportCsv === 'string' ? exportCsv : 'rollup-summary.csv',
            {
              categoryLabel: typeof entityLabel === 'string' ? entityLabel : 'Group',
              totalLabel: typeof totalLabel === 'string' ? totalLabel : 'Total',
              lateLabel: typeof lateLabel === 'string' ? lateLabel : 'Late',
              amountLabel: typeof amountLabel === 'string' ? amountLabel : 'Amount',
            },
          )
      : undefined);

  // Before ResizeObserver reports a non-zero width (e.g. SSR or jsdom), stay in table mode unless forced.
  const showCards = viewMode === 'card' || (viewMode === 'auto' && width > 0 && width < cardsBelow);

  const handleRowKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>, index: number, rowKey: string) => {
      if (event.target !== event.currentTarget) return;

      const handleCollapse = onCollapse ?? (isDeclarative ? collapseFromExpansion : undefined);
      const handleToggle = onRowKeyToggle ?? (isDeclarative ? toggleRowFromExpansion : undefined);

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        rowRefs.current[Math.min(rows.length - 1, index + 1)]?.focus();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        rowRefs.current[Math.max(0, index - 1)]?.focus();
      } else if (event.key === 'Home') {
        event.preventDefault();
        rowRefs.current[0]?.focus();
      } else if (event.key === 'End') {
        event.preventDefault();
        rowRefs.current[rows.length - 1]?.focus();
      } else if (event.key === 'Escape') {
        if (handleCollapse) {
          event.preventDefault();
          handleCollapse();
        }
      } else if ((event.key === 'Enter' || event.key === ' ') && handleToggle) {
        event.preventDefault();
        handleToggle(rowKey);
      }
    },
    [collapseFromExpansion, isDeclarative, onCollapse, onRowKeyToggle, rows.length, toggleRowFromExpansion],
  );

  const errorMessage = error instanceof Error ? error.message : error;
  const hasHeaderBar = !!(title || subtitle || actions || effectiveExportCsv);

  return (
    <div
      ref={measureRef}
      className={className ? `mdg-rollup-root ${className}` : 'mdg-rollup-root'}
      data-view-mode={showCards ? 'card' : 'table'}
      style={style}
    >
      {hasHeaderBar && (
        <Group justify="space-between" align="flex-start" wrap="wrap" gap="xs" className="mdg-rollup-header-bar">
          <Stack gap={2}>
            {title && (
              <Text fw={600} size="sm">
                {title}
              </Text>
            )}
            {subtitle && (
              <Text size="xs" c="dimmed">
                {subtitle}
              </Text>
            )}
          </Stack>
          <Group gap="xs" wrap="wrap">
            {actions}
            {effectiveExportCsv && (
              <Button
                size="xs"
                variant="default"
                leftSection={<IconDownload size={14} />}
                onClick={effectiveExportCsv}
                disabled={loading || !!error || rows.length === 0}
              >
                {exportCsvLabel}
              </Button>
            )}
          </Group>
        </Group>
      )}

      {error ? (
        <Box className="mdg-rollup-state" role="alert">
          <Stack align="center" gap="xs">
            <IconAlertCircle size={28} stroke={1.5} className="mdg-rollup-error-icon" aria-hidden />
            <Text size="sm" fw={600}>
              Failed to load data
            </Text>
            {errorMessage && (
              <Text size="xs" c="dimmed" ta="center" maw={420}>
                {errorMessage}
              </Text>
            )}
            {onRetry && (
              <Button size="xs" variant="light" leftSection={<IconRefresh size={14} />} onClick={onRetry}>
                Retry
              </Button>
            )}
          </Stack>
        </Box>
      ) : loading ? (
        <Box className="mdg-rollup-skeleton" aria-busy="true" aria-label={`Loading ${label}`}>
          <Stack gap="xs" p="sm">
            {Array.from({ length: skeletonRows }, (_, i) => (
              <Skeleton key={i} height={showCards ? 76 : 28} radius="sm" />
            ))}
          </Stack>
        </Box>
      ) : rows.length === 0 ? (
        <Box className="mdg-rollup-state">
          {empty ?? (
            <Stack align="center" gap={6}>
              <IconDatabaseOff size={28} stroke={1.5} className="mdg-state-icon" aria-hidden />
              <Text size="sm" fw={600}>
                No grouped data yet
              </Text>
              <Text size="xs" c="dimmed">
                Matching records will appear here once available.
              </Text>
            </Stack>
          )}
        </Box>
      ) : showCards ? (
        <div role="list" aria-label={label} className="mdg-rollup-card-list">
          {rows.map((row, idx) => (
            <div
              key={row.key}
              role="listitem"
              tabIndex={0}
              ref={(el) => {
                rowRefs.current[idx] = el;
              }}
              aria-label={row.label}
              aria-expanded={row.panel ? !!row.open : undefined}
              data-open={row.open || undefined}
              className="mdg-rollup-card"
              onKeyDown={(e) => handleRowKeyDown(e, idx, row.key)}
            >
              {row.card}
              {row.open && row.panel && <div className="mdg-rollup-card-panel">{row.panel}</div>}
            </div>
          ))}
          {footerNote && (
            <Text size="xs" c="dimmed" px={2}>
              {footerNote}
            </Text>
          )}
        </div>
      ) : (
        <Box className="mdg-rollup-surface">
          <Box className="mdg-rollup-scroll">
            <table className="mdg-rollup-table" aria-label={label} style={{ minWidth }}>
              <thead>
                <tr>
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      scope="col"
                      data-align={col.align ?? 'left'}
                      style={{ width: col.width }}
                    >
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <Fragment key={row.key}>
                    <tr
                      tabIndex={0}
                      ref={(el) => {
                        rowRefs.current[idx] = el;
                      }}
                      aria-label={row.label}
                      aria-expanded={row.panel ? !!row.open : undefined}
                      data-open={row.open || undefined}
                      className="mdg-rollup-row"
                      onKeyDown={(e) => handleRowKeyDown(e, idx, row.key)}
                    >
                      {columns.map((col, colIdx) => (
                        <td key={col.key} data-align={col.align ?? 'left'}>
                          {row.cells[colIdx]}
                        </td>
                      ))}
                    </tr>
                    {row.open && row.panel && (
                      <tr className="mdg-rollup-panel-row">
                        <td colSpan={columns.length} className="mdg-rollup-panel-cell">
                          {row.panel}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
              {footer && footer.length > 0 && (
                <tfoot>
                  <tr className="mdg-rollup-footer-row">
                    {columns.map((col, colIdx) => (
                      <td key={col.key} data-align={col.align ?? 'left'}>
                        {footer![colIdx]}
                      </td>
                    ))}
                  </tr>
                </tfoot>
              )}
            </table>
          </Box>
          {footerNote && (
            <Box className="mdg-rollup-footer-note">
              <Text size="xs" c="dimmed">
                {footerNote}
              </Text>
            </Box>
          )}
        </Box>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ reusable helpers */

export interface RollupRowToggleProps {
  label: ReactNode;
  open: boolean;
  onClick: () => void;
  ariaLabel?: string;
}

/** First-column label + chevron toggle button with `aria-expanded`. */
export function RollupRowToggle({ label, open, onClick, ariaLabel }: RollupRowToggleProps) {
  return (
    <UnstyledButton
      type="button"
      className="mdg-rollup-row-toggle"
      aria-expanded={open}
      aria-label={ariaLabel}
      onClick={onClick}
    >
      <ActionIcon
        component="span"
        size="xs"
        variant="subtle"
        color="gray"
        tabIndex={-1}
        aria-hidden
      >
        {open ? <IconChevronDown size={14} /> : <IconChevronRight size={14} />}
      </ActionIcon>
      <span className="mdg-rollup-row-label">{label}</span>
    </UnstyledButton>
  );
}

export interface RollupCountCellProps {
  value: number;
  /** Maximum count across this column/table used to compute the `value / max` heat tint. */
  max: number;
  active?: boolean;
  expanded?: boolean;
  onClick: () => void;
  ariaLabel: string;
}

/**
 * Clickable count button with heat-map tint (`value / max`), dimmed zero state,
 * and `aria-pressed` / `aria-expanded` semantics.
 */
export function RollupCountCell({
  value,
  max,
  active = false,
  expanded = false,
  onClick,
  ariaLabel,
}: RollupCountCellProps) {
  const ratio = max > 0 && value > 0 ? Math.min(1, value / max) : 0;
  const style =
    ratio > 0
      ? ({ '--rollup-heat': ratio.toFixed(3) } as CSSProperties)
      : undefined;

  return (
    <UnstyledButton
      type="button"
      className="mdg-rollup-count-btn"
      data-zero={value === 0 || undefined}
      data-active={active || undefined}
      style={style}
      aria-pressed={active}
      aria-expanded={expanded}
      aria-label={ariaLabel}
      onClick={onClick}
    >
      {value.toLocaleString()}
    </UnstyledButton>
  );
}

export interface RollupLateBadgeProps {
  count: number;
  onClick?: () => void;
  ariaLabel?: string;
}

/** Late count badge; renders dimmed zero when `count === 0`. */
export function RollupLateBadge({ count, onClick, ariaLabel }: RollupLateBadgeProps) {
  if (count === 0) {
    return (
      <Text span size="xs" className="mdg-rollup-zero">
        0
      </Text>
    );
  }
  if (onClick) {
    return (
      <UnstyledButton
        type="button"
        onClick={onClick}
        aria-label={ariaLabel ?? `Show ${count} late records`}
        className="mdg-rollup-late-btn"
      >
        <Badge size="sm" color="red" variant="light" radius="sm">
          {count} late
        </Badge>
      </UnstyledButton>
    );
  }
  return (
    <Badge size="sm" color="red" variant="light" radius="sm">
      {count} late
    </Badge>
  );
}

export interface RollupFilterChipsProps {
  chips: readonly RollupChipCount[];
  activeFilter: string;
  onChange: (filter: string) => void;
  /** Number of child records currently rendered. */
  shownCount: number;
  /** Total records matching the active chip (usually from server chip count). */
  totalCount: number;
  /** Label noun for the "Showing X of Y ..." summary. Default `'records'`. */
  noun?: string;
}

/** Accessible filter chip bar displaying server-computed per-chip counts and "Showing X of Y". */
export function RollupFilterChips({
  chips,
  activeFilter,
  onChange,
  shownCount,
  totalCount,
  noun = 'records',
}: RollupFilterChipsProps) {
  return (
    <Group justify="space-between" align="center" gap="xs" wrap="wrap" className="mdg-rollup-chips-bar">
      <Group gap={6} wrap="wrap" role="group" aria-label="Filter expanded records">
        {chips.map((chip) => {
          const active = activeFilter === chip.key;
          return (
            <Button
              key={chip.key}
              size="compact-xs"
              variant={active ? 'filled' : 'default'}
              color={chip.key === 'LATE' && active ? 'red' : undefined}
              aria-pressed={active}
              onClick={() => onChange(chip.key)}
            >
              {chip.label} ({chip.count.toLocaleString()})
            </Button>
          );
        })}
      </Group>
      <Text size="xs" c="dimmed" className="mdg-rollup-showing">
        Showing {shownCount.toLocaleString()} of {totalCount.toLocaleString()} {noun}
      </Text>
    </Group>
  );
}
