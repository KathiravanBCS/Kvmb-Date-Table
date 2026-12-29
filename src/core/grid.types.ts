import type { CSSProperties, MouseEvent, ReactNode, Ref } from 'react';
import type {
  ColumnDef,
  ColumnOrderState,
  ColumnPinningState,
  ColumnSizingState,
  ExpandedState,
  PaginationState,
  Row,
  RowData,
  RowSelectionState,
  SortingState,
  Table,
  TableOptions,
  VisibilityState,
} from '@tanstack/react-table';
import type { FilterGroup, FilterOperatorDefinition, FilterPreset } from '../features/filtering/filter.types';
import type { EditMode, EditTrigger, RowUpdateHandler, RowValidator } from '../features/editing/editing.types';
import type { PersistStateOptions } from '../features/persistence/persistence';
import type { DataGridLabels } from './grid.defaults';
import type { CsvExportOptions, CsvExportResult } from '../export/csv';
import type { ExcelExportOptions, ExcelExportResult } from '../export/excel';
import type { CellRange } from '../features/cell-selection/useCellSelection';
import type { CollapsedColumnGroups } from '../features/column-groups/columnGroups';
import type { ContextMenuContext, ContextMenuItem } from '../features/context-menu/contextMenu.types';
import type { RowAction } from '../features/row-actions/RowActionsMenu';
import type { ClipboardCopyOptions, ClipboardCopyResult } from '../export/clipboard';

export type GridDensity = 'compact' | 'standard' | 'comfortable';

/** Selector names for `classNames` / `styles` (Mantine Styles API). */
export type DataGridStylesNames =
  | 'root'
  | 'toolbar'
  | 'statusBar'
  | 'scrollArea'
  | 'table'
  | 'header'
  | 'headerRow'
  | 'headerCell'
  | 'filterRow'
  | 'body'
  | 'row'
  | 'cell'
  | 'footer'
  | 'footerCell'
  | 'pagination'
  | 'cardList'
  | 'card'
  | 'emptyState'
  | 'errorState';

/** Numbers handed to a status bar renderer. */
export interface DataGridStatusBarContext {
  /** Rows matching the query overall (server `rowCount` in manual pagination, otherwise rows before pagination). */
  totalRows: number;
  /** Rows left after search and filters (equals `totalRows` for server-side filtering/pagination). */
  filteredRows: number;
  /** Rows in the current row model (the current page when paginated). */
  visibleRows: number;
  /** Whether row virtualization is active. */
  isVirtualized: boolean;
}

/** Content of the status bar: a flag, `{ left, right }` slots, or a render function for the whole bar. */
export type DataGridStatusBar = boolean | { left?: ReactNode; right?: ReactNode } | ((context: DataGridStatusBarContext) => ReactNode);

/** Server-relevant state, emitted by `onQueryChange` for manual (server-side) mode. */
export interface DataGridQuery {
  pagination: PaginationState;
  sorting: SortingState;
  filterModel: FilterGroup;
  globalFilter: string;
}

/** Snapshot of the user-adjustable column layout. */
export interface ColumnLayout {
  order: ColumnOrderState;
  visibility: VisibilityState;
  sizing: ColumnSizingState;
  pinning: ColumnPinningState;
}

/** Which rows the header checkbox selects. */
export type SelectAllScope = 'page' | 'filtered' | 'all';

/** How the "Columns" control is presented. */
export interface ColumnManagerOptions {
  /** `popover` (default) opens under the button; `panel` docks beside the rows. */
  variant?: 'popover' | 'panel';
  /** Side the panel docks to. Default `'right'`. */
  position?: 'left' | 'right';
  /** Show a search box. Defaults to `true` for the panel. */
  searchable?: boolean;
  /** Heading. Defaults to `labels.columns`. */
  title?: ReactNode;
  /** Panel width. Default `280`. */
  width?: number | string;
  defaultOpened?: boolean;
}

/** Defaults for the exports started from the toolbar and the context menu. */
export interface DataGridExportOptions<TData extends RowData> {
  /** File name; the extension is added. Default `'export'`. */
  filename?: string;
  csv?: Omit<CsvExportOptions<TData>, 'rows'>;
  excel?: Omit<ExcelExportOptions<TData>, 'rows'>;
}

export interface RowReorderEvent<TData> {
  rowId: string;
  fromIndex: number;
  toIndex: number;
  /** A copy of `data` with the row moved (only meaningful for flat, unsorted, unfiltered data). */
  reorderedData: TData[];
}

export interface BulkActionsContext<TData extends RowData> {
  selectedRows: Row<TData>[];
  table: Table<TData>;
  clearSelection: () => void;
}

export interface DetailPanelContext<TData extends RowData> {
  row: Row<TData>;
  table: Table<TData>;
}

export interface EmptyStateContext {
  /** True when rows exist but none pass the filters. */
  filtered: boolean;
}

export interface CardViewContext<TData extends RowData> {
  row: Row<TData>;
  table: Table<TData>;
  index: number;
  selected: boolean;
  toggleSelected: (value?: boolean) => void;
  actions: RowAction<TData>[];
}

/** Imperative API exposed through `apiRef`. */
export interface DataGridApi<TData extends RowData> {
  /** Underlying TanStack table instance. */
  table: Table<TData>;
  getSelectedRows: () => Row<TData>[];
  clearSelection: () => void;
  /** Selects all rows passing the current filters (client-side rows only). */
  selectAllFiltered: () => void;
  getFilterModel: () => FilterGroup;
  setFilterModel: (model: FilterGroup) => void;
  clearFilters: () => void;
  setGlobalFilter: (value: string) => void;
  resetSorting: () => void;
  getColumnLayout: () => ColumnLayout;
  setColumnLayout: (layout: Partial<ColumnLayout>) => void;
  resetColumnLayout: () => void;
  /** Starts editing a row (row mode) or a cell (cell mode; first editable column when omitted). */
  startEditing: (rowId: string, columnId?: string) => void;
  /** Commits the active edit. Resolves `true` when saved, `false` on validation or save failure. */
  commitEditing: () => Promise<boolean>;
  cancelEditing: () => void;
  /** Scrolls a row (index in the current row model) into view. */
  scrollToRow: (index: number) => void;
  focusCell: (rowIndex: number, columnId: string) => void;
  exportCsv: (options?: CsvExportOptions<TData>) => CsvExportResult;
  exportExcel: (options?: ExcelExportOptions<TData>) => Promise<ExcelExportResult>;
  /** Copies rows as tab-separated text (pastes into Excel / Google Sheets as cells). */
  copyToClipboard: (options?: ClipboardCopyOptions<TData>) => Promise<ClipboardCopyResult>;
  /** Selected cell ranges (`enableCellSelection`). */
  getSelectedCells: () => CellRange[];
  clearCellSelection: () => void;
  /** Copies the selected cells as tab-separated text. Resolves to the number of copied rows. */
  copySelectedCells: () => Promise<number>;
  /** Collapses or expands a column group with `meta.collapsible`. */
  setColumnGroupCollapsed: (groupId: string, collapsed: boolean) => void;
  /** Collapses or expands every collapsible column group. */
  setAllColumnGroupsCollapsed: (collapsed: boolean) => void;
  setFullscreen: (fullscreen: boolean) => void;
  /** Expands every tree node and detail panel. */
  expandAll: () => void;
  collapseAll: () => void;
}

/** Feature toggles accepted as top-level boolean props. */
export interface DataGridFeatureProps {
  enableSorting?: boolean;
  enableMultiSort?: boolean;
  /** Per-column filters (header menu) and the advanced filter builder. */
  enableFiltering?: boolean;
  /** Global search input in the toolbar. Defaults to `enableFiltering`. */
  enableGlobalFilter?: boolean;
  enableFilterBuilder?: boolean;
  enablePagination?: boolean;
  enableColumnResizing?: boolean;
  enableColumnOrdering?: boolean;
  enableColumnPinning?: boolean;
  enableHiding?: boolean;
  enableEditing?: boolean;
  enableVirtualization?: boolean;
  enableRowDragging?: boolean;
  enableExport?: boolean;
  enableDensityToggle?: boolean;
  enableToolbar?: boolean;
  enableKeyboardNavigation?: boolean;
  /** Select ranges of cells with the mouse or Shift+arrows, and copy them with Ctrl/⌘+C. */
  enableCellSelection?: boolean;
  /** Keyboard navigation moves a whole-row cursor instead of a cell cursor. Suits read-only lists that open a record. Turns cell selection off. */
  enableRowNavigation?: boolean;
  /** Right-click menu on body cells. Customise it with `contextMenuItems`. */
  enableContextMenu?: boolean;
  /** Filter inputs below the header. Needs `enableFiltering`. */
  enableFilterRow?: boolean;
  /** Toolbar button that expands the grid to the whole browser window. */
  enableFullscreen?: boolean;
}

export interface DataGridProps<TData extends RowData> extends DataGridFeatureProps {
  data: TData[];
  columns: ColumnDef<TData, any>[]; // eslint-disable-line @typescript-eslint/no-explicit-any -- matches TanStack's own `columns` option; value types differ per column
  /**
   * Stable row id. Strongly recommended (required for reliable selection,
   * editing and server-side data). Defaults to `row.id` when present, else the index.
   */
  getRowId?: (row: TData, index: number, parent?: Row<TData>) => string;
  /** Sub rows for tree data. */
  getSubRows?: (row: TData, index: number) => TData[] | undefined;
  /**
   * Column that shows the tree expander and indentation for `getSubRows` data.
   * Defaults to the first visible data column.
   */
  treeColumnId?: string;

  /* ---------- Layout ---------- */
  /** Fixed height of the scroll area. Required for virtualization. */
  height?: number | string;
  maxHeight?: number | string;
  density?: GridDensity;
  defaultDensity?: GridDensity;
  onDensityChange?: (density: GridDensity) => void;
  /** Row height in px for fixed-height rows (defaults depend on density). */
  rowHeight?: number;
  /** Measure each row's real height (for wrapping text / variable content). */
  dynamicRowHeight?: boolean;
  /** Wrap cell text instead of truncating with an ellipsis. */
  wrapText?: boolean;
  striped?: boolean;
  withColumnBorders?: boolean;
  withRowBorders?: boolean;
  withBorder?: boolean;
  highlightOnHover?: boolean;
  /** `fill` stretches unpinned columns to the available width; `fixed` uses exact sizes. */
  layoutMode?: 'fill' | 'fixed';
  stickyHeader?: boolean;
  /** Show the footer row when columns define `footer`. */
  showFooter?: boolean;

  /* ---------- Status ---------- */
  loading?: boolean;
  /** Show skeleton rows instead of an overlay while loading with no data. Default `true`. */
  skeletonRows?: number;
  error?: ReactNode | Error | null;
  onRetry?: () => void;
  renderEmpty?: (ctx: EmptyStateContext) => ReactNode;
  renderError?: (error: ReactNode | Error) => ReactNode;

  /* ---------- Sorting ---------- */
  sorting?: SortingState;
  defaultSorting?: SortingState;
  onSortingChange?: (sorting: SortingState) => void;
  manualSorting?: boolean;

  /* ---------- Filtering ---------- */
  filterModel?: FilterGroup;
  defaultFilterModel?: FilterGroup;
  onFilterModelChange?: (model: FilterGroup) => void;
  globalFilter?: string;
  defaultGlobalFilter?: string;
  onGlobalFilterChange?: (value: string) => void;
  /** Debounce (ms) between typing in the search box and applying the global filter. Default 250. */
  globalFilterDebounce?: number;
  manualFiltering?: boolean;
  /** Custom filter operators (merged with / overriding built-ins by `operator`). */
  filterOperators?: readonly FilterOperatorDefinition[];
  filterPresets?: FilterPreset[];
  defaultFilterPresets?: FilterPreset[];
  onFilterPresetsChange?: (presets: FilterPreset[]) => void;

  /* ---------- Pagination ---------- */
  pagination?: PaginationState;
  defaultPagination?: Partial<PaginationState>;
  onPaginationChange?: (pagination: PaginationState) => void;
  manualPagination?: boolean;
  /** Total rows on the server (manual pagination). */
  rowCount?: number;
  pageSizeOptions?: number[];

  /* ---------- Infinite scroll ---------- */
  /** Called when the end of the rows comes into view. Append the next rows to `data`. Needs `height` or `maxHeight`; ignored with pagination. */
  onLoadMore?: () => void;
  /** Whether more rows can be loaded. Default `true`. */
  hasMore?: boolean;
  /** A further page is being fetched: shows a loader below the rows and holds back `onLoadMore`. */
  loadingMore?: boolean;
  /** Distance from the bottom, in px, at which `onLoadMore` is called. Default `200`. */
  loadMoreThreshold?: number;

  /* ---------- Selection ---------- */
  enableRowSelection?: boolean | ((row: Row<TData>) => boolean);
  selectionMode?: 'single' | 'multiple';
  rowSelection?: RowSelectionState;
  defaultRowSelection?: RowSelectionState;
  onRowSelectionChange?: (selection: RowSelectionState) => void;
  /** Toggle selection when a row is clicked (in addition to the checkbox). */
  selectOnRowClick?: boolean;
  /** Show the checkbox column. Default `true`. */
  showSelectionColumn?: boolean;
  /** Show the "select all" checkbox in the header. Default `true`. */
  showSelectAll?: boolean;
  /** Rows the "select all" checkbox applies to. Defaults to the page with pagination, otherwise every filtered row. */
  selectAllScope?: SelectAllScope;
  renderBulkActions?: (ctx: BulkActionsContext<TData>) => ReactNode;

  /** Called when the cell range selection changes (`enableCellSelection`). */
  onCellSelectionChange?: (ranges: CellRange[]) => void;

  /* ---------- Active row ---------- */
  /** Id of the row that is open elsewhere, e.g. in a side pane. It is highlighted and scrolled into view. */
  activeRowId?: string | null;
  /** Called when a row is clicked, opened with Enter, or reached with ↑/↓ while another row is active (`enableRowNavigation`). */
  onActiveRowChange?: (rowId: string, row: Row<TData>) => void;

  /* ---------- Columns ---------- */
  columnManager?: ColumnManagerOptions;
  collapsedColumnGroups?: CollapsedColumnGroups;
  defaultCollapsedColumnGroups?: CollapsedColumnGroups;
  onCollapsedColumnGroupsChange?: (collapsed: CollapsedColumnGroups) => void;
  columnVisibility?: VisibilityState;
  defaultColumnVisibility?: VisibilityState;
  onColumnVisibilityChange?: (state: VisibilityState) => void;
  columnOrder?: ColumnOrderState;
  defaultColumnOrder?: ColumnOrderState;
  onColumnOrderChange?: (state: ColumnOrderState) => void;
  columnSizing?: ColumnSizingState;
  defaultColumnSizing?: ColumnSizingState;
  onColumnSizingChange?: (state: ColumnSizingState) => void;
  columnPinning?: ColumnPinningState;
  defaultColumnPinning?: ColumnPinningState;
  onColumnPinningChange?: (state: ColumnPinningState) => void;
  /** Default column options merged into every column definition. */
  defaultColumn?: Partial<ColumnDef<TData, unknown>>;

  /* ---------- Expansion ---------- */
  expanded?: ExpandedState;
  defaultExpanded?: ExpandedState;
  onExpandedChange?: (expanded: ExpandedState) => void;

  /* ---------- Master / detail ---------- */
  /**
   * Content shown in a full-width panel below an expanded row. Adds an expand
   * column on the left. Rows with sub rows expand to their children instead.
   */
  renderDetailPanel?: (ctx: DetailPanelContext<TData>) => ReactNode;
  /** Which rows can expand. Defaults to every row with `renderDetailPanel`, else rows with sub rows. */
  getRowCanExpand?: (row: Row<TData>) => boolean;

  /* ---------- Mobile card view ---------- */
  /** Renders each row as a card on narrow viewports (or when `viewMode="card"`). */
  renderCard?: (ctx: CardViewContext<TData>) => ReactNode;
  /** Breakpoint below which `renderCard` is active in `'auto'` mode. Accepts a Mantine breakpoint (`'xs'..'xl'`), px number, or CSS length. Default `'sm'`. */
  cardBreakpoint?: number | string;
  /** Controls whether the table or `renderCard` view is shown. Default `'auto'` when `renderCard` is supplied. */
  viewMode?: 'auto' | 'table' | 'card';

  /* ---------- Editing ---------- */
  editMode?: EditMode;
  editTrigger?: EditTrigger;
  /** Whether a row may be edited at all. */
  isRowEditable?: (row: TData) => boolean;
  onRowUpdate?: RowUpdateHandler<TData>;
  validateRow?: RowValidator<TData>;
  /** Show edited values immediately and roll back if `onRowUpdate` fails. Default `true`. */
  optimisticUpdates?: boolean;
  /** After Enter saves a cell, move to the cell below instead of staying. Default `false`. */
  moveDownOnEnter?: boolean;
  onEditError?: (error: unknown, row: TData) => void;

  /* ---------- Drag & drop ---------- */
  onRowReorder?: (event: RowReorderEvent<TData>) => void;
  canDragRow?: (row: Row<TData>) => boolean;

  /* ---------- Virtualization ---------- */
  overscan?: number;

  /* ---------- Server-side ---------- */
  /** Fired (after the debounce) whenever pagination, sorting, filters or search change. */
  onQueryChange?: (query: DataGridQuery) => void;

  /* ---------- Persistence ---------- */
  persistState?: PersistStateOptions;

  /* ---------- Customisation ---------- */
  renderToolbar?: (table: Table<TData>) => ReactNode;
  /** Extra toolbar content rendered on the right side. */
  toolbarActions?: ReactNode;
  /**
   * Slim status bar below the rows, inside the card. Off by default.
   * `true` shows the default texts (`labels.statusScrollHint` / `labels.statusRows`), an object overrides either side
   * (pass `null` to hide a side), a function renders the whole bar.
   */
  statusBar?: DataGridStatusBar;
  /** Show removable chips for the active filters in the toolbar. Default `true`. */
  showFilterChips?: boolean;
  /** Entries of the "⋯" menu at the end of each row. */
  rowActions?: RowAction<TData>[];
  /** Replaces the entries of the context menu. `builtIn` and `defaultItems` help to extend the default menu. */
  contextMenuItems?: (ctx: ContextMenuContext<TData>) => ContextMenuItem[];
  onFullscreenChange?: (fullscreen: boolean) => void;
  exportOptions?: DataGridExportOptions<TData>;
  /** BCP 47 tag for numbers and dates in cells, footers and labels, e.g. `'en-IN'`. Defaults to the browser's locale. */
  locale?: string;
  getRowClassName?: (row: Row<TData>) => string | undefined;
  getRowStyle?: (row: Row<TData>) => CSSProperties | undefined;
  onRowClick?: (row: Row<TData>, event: MouseEvent<HTMLDivElement>) => void;
  onRowDoubleClick?: (row: Row<TData>, event: MouseEvent<HTMLDivElement>) => void;
  labels?: Partial<DataGridLabels>;
  /** Accessible name of the grid. */
  /** Called when a toolbar export fails (e.g. `exceljs` is not installed). */
  onExportError?: (error: unknown) => void;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  className?: string;
  style?: CSSProperties;
  classNames?: Partial<Record<DataGridStylesNames, string>>;
  styles?: Partial<Record<DataGridStylesNames, CSSProperties>>;
  apiRef?: Ref<DataGridApi<TData> | null>;
  /** Escape hatch: extra TanStack table options (merged last, use with care). */
  tableOptions?: Partial<Omit<TableOptions<TData>, 'data' | 'columns' | 'state'>>;
}
