import { Code, List, Stack, Text } from '@mantine/core';
import { Callout, CodeBlock, Page, PropsTable, Section, type PropRow } from '../components/Doc';
import { pagePath } from '../site';

const coreProps: PropRow[] = [
  { name: 'data', type: 'TData[]', category: 'Data', description: 'Rows to display (for server-side mode, the current page).' },
  { name: 'columns', type: 'ColumnDef<TData>[]', category: 'Data', description: 'TanStack column definitions, with grid options in meta.' },
  {
    name: 'getRowId',
    type: '(row, index, parent?) => string',
    default: 'row.id ?? index',
    category: 'Data',
    description: 'Stable row id. Strongly recommended.',
  },
  { name: 'getSubRows', type: '(row, index) => TData[] | undefined', category: 'Data', description: 'Hierarchical tree data.' },
  {
    name: 'treeColumnId',
    type: 'string',
    category: 'Data',
    description: 'Column showing the tree expanders and indentation. Default: first data column.',
  },
  {
    name: 'renderDetailPanel',
    type: '({ row, table }) => ReactNode',
    category: 'Layout',
    description: 'Full-width panel below an expanded row (master/detail). Adds an expand column.',
  },
  {
    name: 'getRowCanExpand',
    type: '(row) => boolean',
    category: 'Layout',
    description: 'Which rows can expand. Default: every row with renderDetailPanel, else rows with sub rows.',
  },
  {
    name: 'height / maxHeight',
    type: 'number | string',
    category: 'Layout',
    description: 'Size of the scroll area. Needed for virtualization and sticky headers.',
  },
  {
    name: 'density',
    type: "'compact' | 'standard' | 'comfortable'",
    default: "'standard'",
    category: 'Layout',
    description: 'Row density (controlled). Use defaultDensity / onDensityChange.',
  },
  { name: 'rowHeight', type: 'number', default: '32 / 42 / 54', category: 'Layout', description: 'Fixed row height in px.' },
  { name: 'dynamicRowHeight', type: 'boolean', default: 'false', category: 'Layout', description: 'Measure each row (variable content).' },
  { name: 'wrapText', type: 'boolean', default: 'false', category: 'Layout', description: 'Wrap cell text instead of truncating it.' },
  {
    name: 'layoutMode',
    type: "'fill' | 'fixed'",
    default: "'fill'",
    category: 'Layout',
    description: 'Stretch unpinned columns, or use exact sizes.',
  },
  {
    name: 'striped / withColumnBorders / withRowBorders / withBorder / highlightOnHover',
    type: 'boolean',
    category: 'Appearance',
    description: 'Visual options.',
  },
  { name: 'stickyHeader', type: 'boolean', default: 'true', category: 'Layout', description: 'Keep the header visible while scrolling.' },
  {
    name: 'showFooter',
    type: 'boolean',
    default: 'auto',
    category: 'Layout',
    description: 'Show the footer row (on automatically when columns define footer).',
  },
  {
    name: 'loading',
    type: 'boolean',
    category: 'States',
    description: 'Shows skeleton rows (no data) or an overlay, and sets aria-busy.',
  },
  {
    name: 'error / onRetry / renderError',
    type: 'ReactNode | Error',
    category: 'States',
    description: 'Error state with an optional retry button.',
  },
  { name: 'renderEmpty', type: '({ filtered }) => ReactNode', category: 'States', description: 'Custom empty state.' },
  { name: 'labels', type: 'Partial<DataGridLabels>', category: 'Appearance', description: 'Translatable UI strings.' },
  { name: 'apiRef', type: 'Ref<DataGridApi<TData>>', category: 'Data', description: 'Imperative API (see below).' },
  {
    name: 'classNames / styles / className / style',
    type: 'Styles API',
    category: 'Appearance',
    description: 'Mantine Styles API selectors.',
  },
  {
    name: 'tableOptions',
    type: 'Partial<TableOptions<TData>>',
    category: 'Data',
    description: 'Escape hatch for extra TanStack options.',
  },
];

const featureProps: PropRow[] = [
  { name: 'enableSorting / enableMultiSort', type: 'boolean', default: 'true', category: 'Filtering', description: 'Sorting.' },
  {
    name: 'sorting / defaultSorting / onSortingChange / manualSorting',
    type: 'SortingState',
    category: 'Filtering',
    description: 'Sorting state.',
  },
  {
    name: 'enableFiltering',
    type: 'boolean',
    default: 'false',
    category: 'Filtering',
    description: 'Column filters, search box and filter builder.',
  },
  {
    name: 'enableGlobalFilter / enableFilterBuilder',
    type: 'boolean',
    default: 'enableFiltering',
    category: 'Filtering',
    description: 'Turn each filtering UI on or off.',
  },
  {
    name: 'filterModel / defaultFilterModel / onFilterModelChange',
    type: 'FilterGroup',
    category: 'Filtering',
    description: 'Advanced filter model.',
  },
  {
    name: 'globalFilter / defaultGlobalFilter / onGlobalFilterChange / globalFilterDebounce',
    type: 'string / number',
    default: '250ms',
    category: 'Filtering',
    description: 'Global search.',
  },
  { name: 'filterOperators', type: 'FilterOperatorDefinition[]', category: 'Filtering', description: 'Custom operators.' },
  {
    name: 'filterPresets / defaultFilterPresets / onFilterPresetsChange',
    type: 'FilterPreset[]',
    category: 'Filtering',
    description: 'Saved filter presets.',
  },
  { name: 'manualFiltering', type: 'boolean', category: 'Filtering', description: 'Server-side filtering.' },
  { name: 'enablePagination', type: 'boolean', default: 'false', category: 'Data', description: 'Pager.' },
  {
    name: 'pagination / defaultPagination / onPaginationChange / pageSizeOptions',
    type: 'PaginationState',
    default: '[10,25,50,100]',
    category: 'Data',
    description: 'Pagination state.',
  },
  { name: 'manualPagination / rowCount', type: 'boolean / number', category: 'Data', description: 'Server-side pagination.' },
  { name: 'enableRowSelection', type: 'boolean | (row) => boolean', category: 'Selection', description: 'Selection checkboxes.' },
  {
    name: 'selectionMode',
    type: "'single' | 'multiple'",
    default: "'multiple'",
    category: 'Selection',
    description: 'Radio or checkbox selection.',
  },
  {
    name: 'rowSelection / defaultRowSelection / onRowSelectionChange',
    type: 'RowSelectionState',
    category: 'Selection',
    description: 'Selection state, keyed by row id.',
  },
  {
    name: 'selectOnRowClick / renderBulkActions',
    type: 'boolean / (ctx) => ReactNode',
    category: 'Selection',
    description: 'Row-click selection and bulk actions.',
  },
  {
    name: 'showSelectionColumn / showSelectAll / selectAllScope',
    type: "boolean / boolean / 'page' | 'filtered' | 'all'",
    default: 'true / true / page or filtered',
    category: 'Selection',
    description: 'Checkbox column and what its header checkbox selects.',
  },
  {
    name: 'enableHiding / enableColumnResizing / enableColumnOrdering / enableColumnPinning',
    type: 'boolean',
    category: 'Columns',
    description: 'Column management.',
  },
  {
    name: 'columnVisibility / columnOrder / columnSizing / columnPinning (+ default*, on*Change)',
    type: 'TanStack states',
    category: 'Columns',
    description: 'Controlled column states.',
  },
  { name: 'defaultColumn', type: 'Partial<ColumnDef>', category: 'Columns', description: 'Defaults merged into every column.' },
  {
    name: 'columnManager',
    type: '{ variant?, position?, searchable?, title?, width?, defaultOpened? }',
    category: 'Columns',
    description: "The Columns control as a 'popover' (default) or a docked 'panel'.",
  },
  {
    name: 'collapsedColumnGroups / defaultCollapsedColumnGroups / onCollapsedColumnGroupsChange',
    type: 'Record<string, boolean>',
    category: 'Columns',
    description: 'State of column groups with meta.collapsible, by group id.',
  },
  {
    name: 'expanded / defaultExpanded / onExpandedChange',
    type: 'ExpandedState',
    category: 'Data',
    description: 'Row expansion state for tree data and detail panels.',
  },
  {
    name: 'enableEditing / editMode / editTrigger',
    type: "boolean / 'cell' | 'row' / 'doubleClick' | 'click' | 'manual'",
    category: 'Editing',
    description: 'Inline editing.',
  },
  {
    name: 'onRowUpdate / validateRow / isRowEditable / optimisticUpdates / onEditError',
    type: '…',
    category: 'Editing',
    description: 'Persistence and validation of edits.',
  },
  {
    name: 'moveDownOnEnter',
    type: 'boolean',
    default: 'false',
    category: 'Editing',
    description: 'After Enter saves a cell, move to the cell below.',
  },
  { name: 'enableRowDragging / onRowReorder / canDragRow', type: '…', category: 'Data', description: 'Row drag and drop.' },
  { name: 'enableVirtualization / overscan', type: 'boolean / number', default: '8', category: 'Data', description: 'Row virtualization.' },
  { name: 'enableExport / onExportError', type: 'boolean', category: 'Tools', description: 'Export menu in the toolbar.' },
  {
    name: 'exportOptions',
    type: '{ filename?, csv?, excel? }',
    category: 'Tools',
    description: 'Defaults for toolbar and context menu exports.',
  },
  {
    name: 'enableToolbar / enableDensityToggle / renderToolbar / toolbarActions',
    type: '…',
    category: 'Tools',
    description: 'Toolbar customisation.',
  },
  {
    name: 'statusBar',
    type: 'boolean | { left?, right? } | (ctx) => ReactNode',
    default: 'false',
    category: 'Tools',
    description: 'Slim bar below the rows. `true` uses labels.statusScrollHint / labels.statusRows. Also a prop of DataGridView.',
  },
  { name: 'enableKeyboardNavigation', type: 'boolean', default: 'true', category: 'Tools', description: 'Arrow-key cell navigation.' },
  {
    name: 'enableCellSelection / onCellSelectionChange',
    type: 'boolean / (ranges: CellRange[]) => void',
    category: 'Selection',
    description: 'Cell ranges with the mouse or keyboard, copied with Ctrl/⌘+C.',
  },
  {
    name: 'enableContextMenu / contextMenuItems',
    type: 'boolean / (ctx) => ContextMenuItem[]',
    category: 'Tools',
    description: 'Right-click menu on cells.',
  },
  {
    name: 'enableFilterRow / showFilterChips',
    type: 'boolean',
    default: 'false / true',
    category: 'Filtering',
    description: 'Filter inputs below the header; chips.',
  },
  {
    name: 'enableFullscreen / onFullscreenChange',
    type: 'boolean / (fullscreen) => void',
    category: 'Tools',
    description: 'Fill the browser window.',
  },
  {
    name: 'onLoadMore / hasMore / loadingMore / loadMoreThreshold',
    type: '() => void / boolean / boolean / number',
    default: '– / true / false / 200',
    category: 'Data',
    description: 'Load rows while scrolling. Needs height or maxHeight; ignored with pagination.',
  },
  {
    name: 'enableRowNavigation / activeRowId / onActiveRowChange',
    type: 'boolean / string | null / (rowId, row) => void',
    category: 'Selection',
    description: 'Move by row with the keyboard and highlight the open row.',
  },
  { name: 'rowActions', type: 'RowAction[]', category: 'Tools', description: 'Entries of the "⋯" menu at the end of each row.' },
  {
    name: 'locale',
    type: 'string',
    default: 'browser',
    category: 'Tools',
    description: "BCP 47 tag for numbers, dates and labels, e.g. 'en-IN'.",
  },
  {
    name: 'onQueryChange',
    type: '(query: DataGridQuery) => void',
    category: 'Data',
    description: 'Server-relevant state changes (fires on mount and on every change).',
  },
  { name: 'persistState', type: 'PersistStateOptions', category: 'Tools', description: 'Persist state in storage.' },
  {
    name: 'getRowClassName / getRowStyle / onRowClick / onRowDoubleClick',
    type: '(row) => …',
    category: 'Tools',
    description: 'Row customisation and events.',
  },
];

export function ApiPage() {
  return (
    <Page
      title="API reference"
      section="Reference"
      slug="api"
      intro="Searchable reference for every prop, imperative method, hook, and helper exported from @kvmb/react-data-grid and @kvmb/react-data-grid/export."
    >
      <Section title="<DataGrid> – core props">
        <PropsTable rows={coreProps} searchable />
      </Section>
      <Section title="<DataGrid> – feature props">
        <PropsTable rows={featureProps} searchable />
      </Section>
      <Section title="DataGridApi (apiRef)">
        <CodeBlock
          title="DataGridApi<TData>"
          code={`interface DataGridApi<TData> {
  table: Table<TData>;                      // TanStack table instance
  getSelectedRows(): Row<TData>[];
  clearSelection(): void;
  selectAllFiltered(): void;
  getFilterModel(): FilterGroup;
  setFilterModel(model: FilterGroup): void;
  clearFilters(): void;
  setGlobalFilter(value: string): void;
  resetSorting(): void;
  getColumnLayout(): ColumnLayout;
  setColumnLayout(layout: Partial<ColumnLayout>): void;
  resetColumnLayout(): void;
  startEditing(rowId: string, columnId?: string): void;
  commitEditing(): Promise<boolean>;
  cancelEditing(): void;
  scrollToRow(index: number): void;
  focusCell(rowIndex: number, columnId: string): void;
  exportCsv(options?: CsvExportOptions<TData>): CsvExportResult;
  exportExcel(options?: ExcelExportOptions<TData>): Promise<ExcelExportResult>;
  copyToClipboard(options?: ClipboardCopyOptions<TData>): Promise<ClipboardCopyResult>;
  getSelectedCells(): CellRange[];
  clearCellSelection(): void;
  copySelectedCells(): Promise<number>;
  setColumnGroupCollapsed(groupId: string, collapsed: boolean): void;
  setAllColumnGroupsCollapsed(collapsed: boolean): void;
  setFullscreen(fullscreen: boolean): void;
  expandAll(): void;
  collapseAll(): void;
}`}
        />
      </Section>
      <Section title="Other exports">
        <List size="sm" spacing={8}>
          <List.Item>
            <b>Split grid:</b> <Code>DataGridRoot</Code> (state, takes every <Code>DataGrid</Code> prop) and <Code>DataGridView</Code> (the
            table only, plus <Code>statusBar</Code>). Toolbar controls work anywhere under the root. See{' '}
            <a href={pagePath('external-toolbar')}>External toolbar &amp; status bar</a>.
          </List.Item>
          <List.Item>
            <b>Hooks / context:</b> <Code>useDataGrid</Code>, <Code>useDataGridContext</Code> (inside custom cells or toolbars),{' '}
            <Code>DataGridProvider</Code>.
          </List.Item>
          <List.Item>
            <b>Toolbar building blocks:</b> <Code>DataGridToolbar</Code>, <Code>GlobalSearch</Code>, <Code>FilterBuilderButton</Code>,{' '}
            <Code>FilterChips</Code>, <Code>ColumnManager</Code>, <Code>DensityMenu</Code>, <Code>ExportMenu</Code>,{' '}
            <Code>SelectionBar</Code>, <Code>GridPagination</Code>, <Code>DragHandle</Code>, <Code>FullscreenButton</Code>,{' '}
            <Code>FilterBuilder</Code>.
          </List.Item>
          <List.Item>
            <b>Filtering:</b> <Code>createFilterGroup</Code>, <Code>createFilterCondition</Code>, <Code>addFilterNode</Code>,{' '}
            <Code>updateFilterNode</Code>, <Code>removeFilterNode</Code>, <Code>pruneFilterModel</Code>, <Code>flattenConditions</Code>,{' '}
            <Code>getActiveConditions</Code>, <Code>isConditionActive</Code>, <Code>evaluateFilterNode</Code>, <Code>applyFilterModel</Code>
            , <Code>createOperatorRegistry</Code>, <Code>builtInFilterOperators</Code>, <Code>getOperatorsForVariant</Code>,{' '}
            <Code>defaultOperatorByVariant</Code>, <Code>EMPTY_FILTER_MODEL</Code>.
          </List.Item>
          <List.Item>
            <b>Editors:</b> <Code>TextEditor</Code>, <Code>NumberEditor</Code>, <Code>SelectEditor</Code>, <Code>MultiSelectEditor</Code>,{' '}
            <Code>TextareaEditor</Code>, <Code>PercentEditor</Code>, <Code>CheckboxEditor</Code>, <Code>DateEditor</Code>,{' '}
            <Code>DateTimeEditor</Code>.
          </List.Item>
          <List.Item>
            <b>Server &amp; persistence:</b> <Code>toServerQuery</Code>, <Code>toSearchParams</Code>, <Code>loadPersistedState</Code>,{' '}
            <Code>savePersistedState</Code>, <Code>clearPersistedState</Code>.
          </List.Item>
          <List.Item>
            <b>Export:</b> <Code>exportToCsv</Code>, <Code>toCsv</Code>, <Code>copyToClipboard</Code>, <Code>toClipboardText</Code> (core);{' '}
            <Code>exportToExcel</Code>, <Code>sanitizeSheetName</Code>, <Code>escapeCsvCell</Code>, <Code>formatCsvValue</Code>,{' '}
            <Code>resolveExportRows</Code>, <Code>resolveExportColumns</Code>, <Code>downloadBlob</Code> (<Code>/export</Code>).
          </List.Item>
          <List.Item>
            <b>Cells &amp; formatting:</b> <Code>createLinkColumn</Code>, <Code>LinkCell</Code>, <Code>formatNumber</Code>,{' '}
            <Code>formatCurrency</Code>, <Code>formatPercent</Code>, <Code>formatDate</Code>, <Code>getRelativeDateRange</Code>,{' '}
            <Code>createDefaultLabels</Code>.
          </List.Item>
          <List.Item>
            <b>Misc:</b> <Code>defaultLabels</Code>, and all public types (<Code>DataGridProps</Code>, <Code>DataGridColumnMeta</Code>,{' '}
            <Code>FilterGroup</Code>, <Code>CellEditorProps</Code>, <Code>RowUpdateHandler</Code>, …).
          </List.Item>
        </List>
      </Section>
    </Page>
  );
}

export function TroubleshootingPage() {
  const issues = [
    {
      title: 'The grid has no styles',
      body: (
        <>
          Import <Code>@mantine/core/styles.css</Code>, <Code>@mantine/dates/styles.css</Code> and{' '}
          <Code>@kvmb/react-data-grid/styles.css</Code>, in that exact order.
        </>
      ),
    },
    {
      title: 'Virtualization renders every row',
      body: (
        <>
          Virtualization needs a scroll area: set <Code>height</Code> or <Code>maxHeight</Code>. Without one, the grid logs a warning and
          renders all rows.
        </>
      ),
    },
    {
      title: 'Selection or edits jump to other rows after refreshing data',
      body: (
        <>
          Provide <Code>getRowId</Code>. Index-based ids change whenever the data is re-ordered or re-fetched.
        </>
      ),
    },
    {
      title: 'An editable column stays read-only',
      body: (
        <>
          Columns that use <Code>accessorFn</Code> need <Code>meta.setValue</Code>. Also check <Code>meta.editable</Code>,{' '}
          <Code>isRowEditable</Code>, and <Code>enableEditing</Code>.
        </>
      ),
    },
    {
      title: 'Excel export fails with “requires the optional peer dependency exceljs”',
      body: (
        <>
          Run <Code>npm install exceljs</Code>. It is loaded dynamically only when you trigger an Excel export.
        </>
      ),
    },
    {
      title: 'Multiple copies of React or Mantine',
      body: (
        <>
          React, Mantine, and dayjs are peer dependencies. Ensure your app installs compatible versions (React 19, Mantine 8.3) and your
          bundler is not aliasing a second copy.
        </>
      ),
    },
    {
      title: 'Next.js App Router',
      body: (
        <>
          The package entry points include the <Code>&apos;use client&apos;</Code> directive, so you can import <Code>DataGrid</Code> from
          Server Components and it renders as a client component.
        </>
      ),
    },
  ];

  return (
    <Page
      title="Troubleshooting"
      section="Reference"
      slug="troubleshooting"
      intro="Common setup issues and quick fixes for styling, virtualization, editing, exports, and SSR."
    >
      <Stack gap="lg">
        {issues.map((issue) => (
          <Section key={issue.title} title={issue.title}>
            <Callout title="Solution" tone="neutral">
              {issue.body}
            </Callout>
          </Section>
        ))}
      </Stack>
    </Page>
  );
}

export function MigrationPage() {
  return (
    <Page
      title="Migration guides"
      section="Reference"
      slug="migration"
      intro="Step-by-step mapping guides for moving existing tables to @kvmb/react-data-grid."
    >
      <Section title="From a plain TanStack Table + Mantine Table setup">
        <List size="sm" spacing={8}>
          <List.Item>
            Keep your <Code>ColumnDef</Code>s as they are. Move rendering-related options into <Code>meta</Code> (<Code>align</Code>,{' '}
            <Code>format</Code>, <Code>filterVariant</Code>).
          </List.Item>
          <List.Item>
            Replace the controlled state you passed to <Code>useReactTable</Code> with the matching grid props (<Code>sorting</Code>/
            <Code>onSortingChange</Code>, …). Their types match the TanStack types you already use.
          </List.Item>
          <List.Item>
            Column filters become the <Code>FilterGroup</Code> model. Convert existing <Code>columnFilters</Code> with{' '}
            <Code>createFilterCondition(id, operator, value)</Code>.
          </List.Item>
          <List.Item>
            Use <Code>apiRef.current.table</Code> to reach the underlying TanStack instance whenever you need low-level access.
          </List.Item>
        </List>
      </Section>

      <Section title="From mantine-react-table">
        <List size="sm" spacing={8}>
          <List.Item>
            <Code>MRT_ColumnDef</Code> → TanStack <Code>ColumnDef</Code>; <Code>Cell</Code> → <Code>cell</Code>;{' '}
            <Code>mantineTableBodyCellProps</Code> → <Code>meta.cellClassName</Code> / <Code>meta.cellStyle</Code>.
          </List.Item>
          <List.Item>
            <Code>enableRowVirtualization</Code> → <Code>enableVirtualization</Code>; <Code>enableEditing</Code> and{' '}
            <Code>editDisplayMode</Code> → <Code>enableEditing</Code> and <Code>editMode</Code>.
          </List.Item>
          <List.Item>
            <Code>renderTopToolbarCustomActions</Code> → <Code>toolbarActions</Code>; <Code>renderToolbarAlertBannerContent</Code> →{' '}
            <Code>renderBulkActions</Code>.
          </List.Item>
        </List>
      </Section>

      <Section title="Versioning">
        <Text size="sm" c="dimmed">
          The package follows semantic versioning. Breaking changes are listed in the CHANGELOG, together with migration notes.
        </Text>
      </Section>
    </Page>
  );
}
