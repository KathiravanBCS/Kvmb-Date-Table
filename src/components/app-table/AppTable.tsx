import { useMemo, useRef, type CSSProperties, type ReactNode } from 'react';
import { Alert, Button, Paper, SimpleGrid, Stack, Text } from '@mantine/core';
import { IconAlertTriangle, IconDatabaseOff, IconFilterOff } from '@tabler/icons-react';
import type { CellContext, ColumnDef, Row, RowData, RowSelectionState, SortingState, Table } from '@tanstack/react-table';
import { DataGridRoot } from '../../core/DataGridRoot';
import { DataGridViewInner } from '../../core/DataGridView';
import type { ColumnAlign } from '../../core/column-meta';
import type {
  BulkActionsContext,
  CardViewContext,
  DataGridApi,
  DataGridExportOptions,
  DataGridQuery,
  GridDensity,
} from '../../core/grid.types';
import type { FilterGroup, FilterOption, FilterVariant } from '../../features/filtering/filter.types';
import type { RowAction } from '../../features/row-actions/RowActionsMenu';

export type AppTableFilterKind = 'text' | 'number' | 'set' | 'date';
export type AppTableVariant = 'list' | 'simple' | 'report';

export interface AppTableColumn<TData extends RowData> {
  id: string;
  header: ReactNode;
  /** Property path (`'customer.name'`) or accessor function. */
  accessor?: string | ((row: TData) => unknown);
  size?: number;
  minSize?: number;
  maxSize?: number;
  align?: ColumnAlign;
  /** Shorthand filter type mapped to DataGrid `filterVariant`. Set `false` to disable filtering on this column. */
  filter?: AppTableFilterKind | false;
  /** Options for `filter: 'set'`. */
  options?: readonly FilterOption[];
  /** Custom cell renderer receiving the row object and raw value. */
  cell?: (row: TData, value: unknown, ctx: CellContext<TData, unknown>) => ReactNode;
  /** Simple display formatter used when no `cell` renderer is provided. */
  format?: (value: unknown, row: Row<TData>) => ReactNode;
  sortable?: boolean;
  hideable?: boolean;
  locked?: boolean;
  pinned?: 'left' | 'right';
  /** Computes a totals footer cell across the visible/filtered rows. */
  totals?: (rows: TData[], table: Table<TData>) => ReactNode;
  /** Explicit footer renderer (wins over `totals`). */
  footer?: ReactNode | ((table: Table<TData>) => ReactNode);
  exportable?: boolean;
  exportValue?: (row: TData, value: unknown) => unknown;
  excelNumberFormat?: string;
}

export interface AppTableRowAction<TData extends RowData> {
  label: string;
  icon?: ReactNode;
  color?: string;
  onClick: (row: TData) => void;
  hidden?: (row: TData) => boolean;
  disabled?: (row: TData) => boolean;
}

export interface AppTableQueryState {
  isFetching?: boolean;
  isLoading?: boolean;
  isError?: boolean;
  error?: unknown;
  refetch?: () => void;
}

export interface AppTableEmptyConfig {
  icon?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}

export interface AppTableServerMode {
  total: number;
  /** 1-based page number matching most backend APIs. */
  page: number;
  pageSize: number;
  sort?: SortingState;
  filters?: FilterGroup;
  search?: string;
  onChange: (next: { page: number; pageSize: number; sort: SortingState; filters: FilterGroup; search: string }) => void;
}

export interface AppTableSelectionConfig<TData extends RowData> {
  mode?: 'single' | 'multiple';
  selectOnRowClick?: boolean;
  rowSelection?: RowSelectionState;
  onRowSelectionChange?: (selection: RowSelectionState) => void;
  canSelect?: (row: TData) => boolean;
  toolbar?: (ctx: BulkActionsContext<TData>) => ReactNode;
}

export interface AppTableStat {
  label: string;
  value: ReactNode;
  hint?: string;
}

export interface AppTableProps<TData extends RowData> {
  /** Unique key used to persist sorting, filters, widths, and hidden columns. */
  tableKey?: string;
  columns: AppTableColumn<TData>[];
  rows: TData[];
  getRowId?: (row: TData, index: number) => string;
  /** TanStack Query status object. */
  query?: AppTableQueryState;
  /** Plural noun used for empty, no-match, error, and truncation messages (e.g. `'orders'`, `'units'`). */
  noun?: string;
  empty?: AppTableEmptyConfig;
  /** `'client'` (default) or `{ server: { ... } }` for manual server-side pagination, sorting, and filtering. */
  mode?: 'client' | { server: AppTableServerMode };
  /**
   * Layout preset:
   * - `'list'` (default): full admin list with search, filters, column chooser, and paging.
   * - `'simple'`: minimal sticky-header table replacing hand-built Mantine `<Table>`s.
   * - `'report'`: adds serial `#` column, stats strip, search, totals footer, and paging.
   */
  variant?: AppTableVariant;
  /** Compact embedded mode for detail tabs (no outer border, lighter toolbar). */
  embedded?: boolean;
  /** Stats rendered above the table (commonly used with `variant="report"`). */
  stats?: AppTableStat[];
  rowActions?: AppTableRowAction<TData>[];
  rowStyle?: (row: TData) => CSSProperties | undefined;
  onRowClick?: (row: TData) => void;
  selection?: AppTableSelectionConfig<TData>;
  density?: GridDensity;
  /** Enable CSV/Excel export in the toolbar (`true` or export filename/options). */
  export?: boolean | DataGridExportOptions<TData>;
  /** Mobile card renderer shown automatically below `cardBreakpoint` (or when `viewMode="card"`). */
  cardView?: (row: TData, ctx: CardViewContext<TData>) => ReactNode;
  cardBreakpoint?: number | string;
  viewMode?: 'auto' | 'table' | 'card';
  /** Warns users when client-side `fetchAllPages` caps loaded records. */
  truncatedLimit?: number;
  totalAvailable?: number;
  pageSizeOptions?: number[];
  defaultPageSize?: number;
  height?: number | string;
  maxHeight?: number | string;
  striped?: boolean;
  toolbarActions?: ReactNode;
  'aria-label'?: string;
}

const DEFAULT_PAGE_SIZES = [10, 20, 50, 100];

const filterMap: Record<AppTableFilterKind, FilterVariant> = {
  text: 'text',
  number: 'number',
  set: 'multiSelect',
  date: 'date',
};

function toColumnDefs<TData extends RowData>(columns: AppTableColumn<TData>[], variant: AppTableVariant): ColumnDef<TData, unknown>[] {
  const defs: ColumnDef<TData, unknown>[] = [];

  if (variant === 'report') {
    defs.push({
      id: '__serial',
      header: '#',
      size: 56,
      minSize: 48,
      enableSorting: false,
      enableColumnFilter: false,
      enableGlobalFilter: false,
      enableHiding: false,
      enableResizing: false,
      meta: { align: 'right', locked: true, exportable: false },
      cell: ({ row, table }) => {
        const { pageIndex, pageSize } = table.getState().pagination;
        const pageOffset = table.options.getPaginationRowModel ? pageIndex * pageSize : 0;
        const idx = table.getRowModel().rows.findIndex((r) => r.id === row.id);
        return (
          <Text size="xs" c="dimmed" ff="monospace">
            {pageOffset + (idx >= 0 ? idx : row.index) + 1}
          </Text>
        );
      },
      footer: () => 'Total',
    });
  }

  for (const col of columns) {
    const filterVariant: FilterVariant | undefined = col.filter ? filterMap[col.filter] : undefined;
    const isAccessorFn = typeof col.accessor === 'function';
    const isAccessorKey = typeof col.accessor === 'string';
    const base: Partial<ColumnDef<TData, unknown>> = {
      id: col.id,
      header: () => col.header,
      size: col.size,
      minSize: col.minSize,
      maxSize: col.maxSize,
      enableSorting: col.sortable ?? variant !== 'simple',
      enableHiding: col.hideable ?? true,
      enableColumnFilter: col.filter !== false && variant !== 'simple',
      enableGlobalFilter: col.filter !== false && (isAccessorFn || isAccessorKey),
      meta: {
        align: col.align ?? (col.filter === 'number' ? 'right' : 'left'),
        filterVariant,
        filterOptions: col.options,
        format: col.format,
        locked: col.locked,
        pinned: col.pinned,
        exportable: col.exportable,
        exportValue: col.exportValue,
        excelNumberFormat: col.excelNumberFormat,
      },
      cell: col.cell ? (ctx) => col.cell!(ctx.row.original, ctx.getValue(), ctx) : undefined,
      footer:
        col.footer !== undefined
          ? ({ table }) => (typeof col.footer === 'function' ? col.footer(table) : col.footer)
          : col.totals
            ? ({ table }) =>
                col.totals!(
                  table.getFilteredRowModel().rows.map((r) => r.original),
                  table,
                )
            : undefined,
    };

    if (isAccessorFn) {
      defs.push({ ...base, accessorFn: col.accessor as (row: TData) => unknown } as ColumnDef<TData, unknown>);
    } else if (isAccessorKey) {
      defs.push({ ...base, accessorKey: col.accessor as string } as ColumnDef<TData, unknown>);
    } else {
      defs.push({ ...base, accessorFn: (row) => (row as Record<string, unknown>)[col.id] } as ColumnDef<TData, unknown>);
    }
  }

  return defs;
}

/**
 * Built-in high-level table wrapper included in `@kvmb/react-data-grid`.
 * Unifies list tables, simple read-only tables (`variant="simple"`), and
 * report tables (`variant="report"`) behind flat props with zero boilerplate.
 */
export function AppTable<TData extends RowData>({
  tableKey,
  columns,
  rows,
  getRowId,
  query,
  noun = 'records',
  empty,
  mode = 'client',
  variant = 'list',
  embedded = false,
  stats,
  rowActions,
  rowStyle,
  onRowClick,
  selection,
  density = 'compact',
  export: exportProp,
  cardView,
  cardBreakpoint = 'sm',
  viewMode,
  truncatedLimit,
  totalAvailable,
  pageSizeOptions = DEFAULT_PAGE_SIZES,
  defaultPageSize,
  height,
  maxHeight,
  striped = variant === 'report',
  toolbarActions,
  'aria-label': ariaLabel,
}: AppTableProps<TData>) {
  const apiRef = useRef<DataGridApi<TData> | null>(null);
  const server = typeof mode === 'object' ? mode.server : undefined;
  const isSimple = variant === 'simple';
  const isReport = variant === 'report';
  const hasFooter = useMemo(() => columns.some((c) => c.totals || c.footer !== undefined), [columns]);

  const columnDefs = useMemo(() => toColumnDefs(columns, variant), [columns, variant]);

  const mappedActions = useMemo<RowAction<TData>[] | undefined>(() => {
    if (!rowActions?.length) return undefined;
    return rowActions.map((action) => ({
      label: action.label,
      icon: action.icon,
      color: action.color,
      onClick: action.onClick,
      isHidden: action.hidden,
      isDisabled: action.disabled,
    }));
  }, [rowActions]);

  const persistState = useMemo(
    () =>
      tableKey
        ? {
            key: `app-table:${tableKey}`,
            include: [
              'sorting',
              'filterModel',
              'globalFilter',
              'columnVisibility',
              'columnSizing',
              'columnOrder',
              'columnPinning',
            ] as const,
          }
        : undefined,
    [tableKey],
  );

  const handleServerQueryChange = (next: DataGridQuery) => {
    if (!server) return;
    server.onChange({
      page: next.pagination.pageIndex + 1,
      pageSize: next.pagination.pageSize,
      sort: next.sorting,
      filters: next.filterModel,
      search: next.globalFilter,
    });
  };

  const showTruncationBanner = !server && truncatedLimit !== undefined && totalAvailable !== undefined && totalAvailable > truncatedLimit;

  const exportOptions = typeof exportProp === 'object' ? exportProp : undefined;
  const enableExport = !!exportProp;
  const initialPageSize = defaultPageSize ?? pageSizeOptions[0] ?? 10;

  return (
    <Stack gap="xs">
      {showTruncationBanner && (
        <Alert color="yellow" variant="light" icon={<IconAlertTriangle size={16} />} py="xs">
          <Text size="xs">
            Showing the first {truncatedLimit.toLocaleString()} of {totalAvailable.toLocaleString()} {noun}. Refine your search or switch to
            server mode to browse all records.
          </Text>
        </Alert>
      )}

      {stats && stats.length > 0 && (
        <SimpleGrid cols={{ base: 2, sm: Math.min(stats.length, 4) }} spacing="xs">
          {stats.map((item) => (
            <Paper key={item.label} withBorder p="xs" radius="md">
              <Text size="xs" tt="uppercase" fw={600} c="dimmed">
                {item.label}
              </Text>
              <Text fw={700} size="lg">
                {item.value}
              </Text>
              {item.hint && (
                <Text size="xs" c="dimmed">
                  {item.hint}
                </Text>
              )}
            </Paper>
          ))}
        </SimpleGrid>
      )}

      <DataGridRoot<TData>
        apiRef={apiRef}
        data={rows}
        columns={columnDefs}
        getRowId={getRowId}
        defaultDensity={density}
        enableDensityToggle={!isSimple && !embedded}
        enableFiltering={!isSimple}
        enableFilterBuilder={!isSimple && !isReport}
        enableGlobalFilter={!isSimple}
        enableHiding={!isSimple}
        enableColumnResizing={!isSimple}
        enableSorting={!isSimple}
        enablePagination={!isSimple}
        pageSizeOptions={pageSizeOptions}
        defaultPagination={{ pageIndex: 0, pageSize: initialPageSize }}
        enableToolbar={!isSimple && !(embedded && !enableExport && !toolbarActions)}
        enableExport={enableExport}
        exportOptions={exportOptions}
        toolbarActions={toolbarActions}
        withBorder={!embedded}
        withColumnBorders={isReport}
        striped={striped}
        stickyHeader
        showFooter={hasFooter || isReport}
        height={height}
        maxHeight={maxHeight}
        loading={!!(query?.isLoading || query?.isFetching)}
        error={query?.isError ? ((query.error as Error | ReactNode) ?? `Failed to load ${noun}`) : null}
        onRetry={query?.refetch}
        persistState={server ? undefined : persistState}
        manualPagination={!!server}
        manualSorting={!!server}
        manualFiltering={!!server}
        rowCount={server?.total}
        pagination={server ? { pageIndex: Math.max(0, server.page - 1), pageSize: server.pageSize } : undefined}
        sorting={server?.sort}
        filterModel={server?.filters}
        globalFilter={server?.search}
        onQueryChange={server ? handleServerQueryChange : undefined}
        rowActions={mappedActions}
        getRowStyle={rowStyle ? (row) => rowStyle(row.original) : undefined}
        onRowClick={onRowClick ? (row) => onRowClick(row.original) : undefined}
        enableRowSelection={selection ? (selection.canSelect ? (row) => selection.canSelect!(row.original) : true) : false}
        selectionMode={selection?.mode ?? 'multiple'}
        selectOnRowClick={selection?.selectOnRowClick}
        rowSelection={selection?.rowSelection}
        onRowSelectionChange={selection?.onRowSelectionChange}
        renderBulkActions={selection?.toolbar}
        renderCard={cardView ? (ctx) => cardView(ctx.row.original, ctx) : undefined}
        cardBreakpoint={cardBreakpoint}
        viewMode={viewMode}
        labels={{
          searchPlaceholder: `Search ${noun}…`,
          errorTitle: `Failed to load ${noun}`,
          noRows: `No ${noun} yet`,
          noResults: `No ${noun} match your filters`,
        }}
        renderEmpty={({ filtered }) =>
          filtered ? (
            <Stack align="center" gap={6} py="xl">
              <IconFilterOff size={28} stroke={1.5} className="mdg-state-icon" aria-hidden />
              <Text size="sm" fw={600}>
                No {noun} match your filters
              </Text>
              <Button size="xs" variant="light" onClick={() => apiRef.current?.clearFilters()}>
                Clear filters
              </Button>
            </Stack>
          ) : (
            <Stack align="center" gap={6} py="xl">
              {empty?.icon ?? <IconDatabaseOff size={28} stroke={1.5} className="mdg-state-icon" aria-hidden />}
              <Text size="sm" fw={600}>
                {empty?.title ?? `No ${noun} yet`}
              </Text>
              {empty?.description && (
                <Text size="xs" c="dimmed">
                  {empty.description}
                </Text>
              )}
              {empty?.action}
            </Stack>
          )
        }
        aria-label={ariaLabel ?? `${noun} table`}
      >
        <DataGridViewInner<TData> showToolbar />
      </DataGridRoot>
    </Stack>
  );
}
