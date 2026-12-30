# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.3.0] - 2026-12-30

Everything under Added is opt-in. Read Removed before upgrading: row grouping is gone.

### Added

- New KVMB logo in the docs site header, browser tab and home screen icons, and the README.
- Cell range selection: `enableCellSelection` (drag, Shift, Ctrl/⌘, Shift+arrows), Ctrl/⌘+C to copy, `onCellSelectionChange`, and `getSelectedCells()`, `clearCellSelection()`, `copySelectedCells()` on the API.
- Right-click menu: `enableContextMenu`, customised with `contextMenuItems`.
- Filter row below the header: `enableFilterRow`, `meta.filterPlaceholder`. `showFilterChips` hides the toolbar chips.
- Relative date filters (today, yesterday, last 7 / 30 days, this / last month, this / last quarter, year to date) and a `percent` filter variant and editor for columns that hold ratios.
- Full screen: `enableFullscreen`, `onFullscreenChange`, `setFullscreen()`, `FullscreenButton`.
- Loading while scrolling: `onLoadMore`, `hasMore`, `loadingMore`, `loadMoreThreshold`.
- Open row: `activeRowId`, `onActiveRowChange` and row-by-row keyboard movement with `enableRowNavigation`.
- `rowActions`: a "⋯" menu for each row.
- Column groups: `meta.collapsible`, `meta.defaultCollapsed`, `meta.visibleWhen`, `collapsedColumnGroups` (+ `default*`, `on*Change`, persisted), and `setColumnGroupCollapsed()` / `setAllColumnGroupsCollapsed()`.
- `columnManager`: show the column list as a docked panel, with search. Column groups get their own checkbox and can be moved as a whole.
- `meta.pinned` for the initial pinning of a column.
- Selection: `selectAllScope`, `showSelectAll`, `showSelectionColumn`, and Shift+click to select a range of rows.
- `createLinkColumn` and `LinkCell`.
- `locale` prop, and `formatNumber`, `formatCurrency`, `formatPercent`, `formatDate`, `createDefaultLabels`.
- `textarea` editor, and `moveDownOnEnter` to continue in the cell below.
- Export: `groupHeaders` (CSV, clipboard, Excel), Excel `title` lines, `meta.excel` (width, alignment, wrapping, header colors, footer formulas), and `exportOptions` for exports started from the toolbar or context menu.
- `filterRow` styles name and `--dg-cell-selected-bg`, `--dg-active-row-bg`, `--dg-active-row-color` variables.
- `variant` prop on `DataGrid`: `"grid"` (the default, unchanged), `"list"`, `"simple"` and `"report"` for flat tables with a short column format, and `"rollup"` for summary tables. New types `DataGridStandardProps`, `DataGridTableVariantProps`, `DataGridRollupProps`.
- `AppTable`: a ready-made table with shorthand columns (`accessor`, `filter`, `format`, `cell`), query state, empty states, stats and mobile cards.
- `RollupTable`: a grouped summary table with drill-down rows, heat-tinted count cells, late badges, filter chips, totals, mobile cards and CSV export. Helpers: `buildGroupedRollup`, `buildRollupRoute`, `rollupToCsv`, `exportRollupCsv`, `useExpansion`, `filterRollupChildren`, and `RollupRowToggle`, `RollupCountCell`, `RollupLateBadge`, `RollupFilterChips`.
- Mobile card view: `renderCard`, `viewMode` (`'auto' | 'table' | 'card'`) and `cardBreakpoint`; new `cardList` and `card` styles names.
- Documentation: a step-by-step guide from the first table to a complete one. Every concept has its own page with an explanation, controls that change a live table, and the matching code.

### Changed

- Shift+click on a row checkbox selects the rows in between.
- The date filter menu lists the relative date conditions, and the column manager shows column groups as a tree.

### Removed

- Row grouping: `enableGrouping`, `grouping`, `defaultGrouping`, `onGroupingChange`, `manualGrouping`, `renderGroupHeader`, `GroupingBar`, the `GroupHeaderContext` type and the `groupRow` styles name. Saved grid state no longer stores grouping. Use `RollupTable` (or `<DataGrid variant="rollup">`) for grouped summaries, or `getSubRows` for tree data.
- Aggregation: `aggregationFns`, `meta.footerAggregation` and `meta.formatAggregate`. Render totals with a column `footer` instead.

### Fixed

- The package's repository, issues and CI badge links point to the right GitHub repository.
- Opening a text or number column filter no longer scrolls the page to the top, and the cursor starts in the value field.

## [0.2.0] - 2026-11-05

### Added

- `DataGridRoot` + `DataGridView`: split the grid so toolbar controls can live anywhere on the page. `DataGridRoot` owns the state (it takes every `DataGrid` prop); `DataGridView` renders only the table (header, rows, footer, status bar, pagination) and never a toolbar. `GlobalSearch`, `FilterBuilderButton`, `FilterChips`, `ColumnManager`, `DensityMenu`, `ExportMenu`, `SelectionBar` and `useDataGridContext()` work anywhere under the root, including portals and Mantine popovers. `<DataGrid>` is now `DataGridRoot` + the default toolbar + `DataGridView` and behaves as before.
- `FilterChips` shows a removable chip for the active global search text (`includeSearch`, default `true`); "Clear all filters" resets the search and every condition. It renders nothing when nothing is active.
- `statusBar` prop on `DataGrid`, `DataGridRoot` and `DataGridView`: a slim bar below the rows, inside the card (`true`, `{ left, right }` or a render function receiving `{ totalRows, filteredRows, visibleRows, isVirtualized }`). Off by default. New `statusBar` styles name, and `labels.statusScrollHint` / `labels.statusRows`.
- Exported types: `DataGridRootProps`, `DataGridViewProps`, `FilterChipsProps`, `DataGridStatusBar`, `DataGridStatusBarContext`.
- Height-constrained grids always show their scrollbar (`--dg-scrollbar-thumb` / `--dg-scrollbar-track` to restyle).
- Docs: "External toolbar & status bar" page with a File Manager layout over 10,000 virtualized rows.
- Master/detail rows: `renderDetailPanel` renders a full-width panel below an expanded row (with an expand column), `getRowCanExpand` decides which rows expand. Panels are measured for virtualization, and nested grids keep their own keyboard navigation.
- Tree data (`getSubRows`) shows expanders and indentation in the first data column (`treeColumnId` to choose another), toggled with the mouse or `Enter`.
- Grouped column headers are laid out on a CSS grid: group headers are centred over their columns and ungrouped columns span every header row (`aria-rowspan`).
- `meta.footerAggregation: 'roots'` totals top-level rows only (tree data whose parents carry their children's totals); `'leaves'` is the same as `true`.
- `meta.headerStyle`, `meta.footerClassName` and `meta.footerStyle`.
- Copy to clipboard as tab-separated text: `copyToClipboard` / `toClipboardText`, `api.copyToClipboard()` and a "Copy to clipboard" item in the export menu.
- `api.expandAll()` and `api.collapseAll()`; the toolbar shows expand/collapse all for tree data too.
- `Expander` component for custom cells.
- Docs: a "Table recipes" page (resource workload, invoice aging, partner financial summary, status by month).

### Changed

- `useDataGridContext` now re-renders with the grid wherever it is used under a `DataGridRoot`. Memoised rows and cells keep using a non-subscribing internal hook, so row memoization is unchanged.
- Aggregated cells in group rows use `meta.formatAggregate`, then `meta.format`, when the column has no `aggregatedCell`.
- Tree parent rows render their own values with the column's `cell` renderer (not `aggregatedCell`).
- CSV/Excel/clipboard exports of tree data include every level, parents before children (previously only top-level rows).
- Header filter and menu buttons no longer reserve space while hidden, so narrow columns show their full label.

## [0.1.0] - 2026-10-22

### Added

- `DataGrid` component (generic over the row type) built on TanStack Table v8, TanStack Virtual and dnd-kit, styled entirely with Mantine CSS variables.
- Sorting: multi-column, custom sorting functions, controlled/uncontrolled, server-side.
- Filtering: debounced global search, per-column quick filters, visual AND/OR filter builder with nested groups, filter chips, saved presets, custom operators, a serializable `FilterGroup` model, `applyFilterModel` for Node.js.
- Pagination: client/server, page-size selector, row totals.
- Row selection: single/multiple, per-row rules, select page / all filtered, bulk actions.
- Column management: visibility, resizing (mouse and keyboard), reordering, pinning, locking, saved layouts.
- Inline editing: cell and row modes, seven built-in editors, custom editors, sync/async validation, optimistic updates with rollback.
- Grouping and aggregation with aggregate footers and custom group headers.
- Row and column drag and drop (pointer and keyboard).
- Row virtualization with memoized rows.
- CSV export in the core; Excel export (`@kvmb/react-data-grid/export`) loading ExcelJS on demand.
- State persistence, imperative `DataGridApi`, Mantine Styles API support, three densities.
- WAI-ARIA grid/treegrid semantics, keyboard navigation and live announcements.
- Documentation site with live examples, unit/integration/type/e2e/accessibility tests, package verification and benchmarks.
