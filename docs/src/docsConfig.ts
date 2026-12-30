import type { ComponentType } from 'react';
import { GettingStartedPage } from './pages/GettingStarted';
import { HomePage } from './pages/HomePage';
import { VideoPage } from './pages/VideoPage';
import {
  AccessibilityPage,
  ColumnManagementPage,
  ColumnsPage,
  DragDropPage,
  EditingPage,
  ExportPage,
  ExternalToolbarPage,
  FilteringPage,
  PaginationPage,
  PersistencePage,
  SelectionPage,
  ServerSidePage,
  SortingPage,
  SpreadsheetPage,
  ThemingPage,
  VirtualizationPage,
} from './pages/FeaturePages';
import { ApiPage, MigrationPage, TroubleshootingPage } from './pages/ReferencePages';
import { RecipesPage } from './pages/RecipesPage';
import { AppTablePage } from './pages/AppTablePage';
import { RollupTablePage } from './pages/RollupTablePage';
import { firstTable, howItWorks, rowHeight, rowIds, tableHeight, tableProperties, tableStates } from './pages/guide/basics';
import {
  cellStyles,
  columnGroups,
  columnOrdering,
  columnPinning,
  columnResizing,
  columnVisibility,
  customCells,
  defaultColumns,
  footerTotals,
  formatValues,
} from './pages/guide/columns';
import { customOperators, filterModel, search } from './pages/guide/data';
import { activeRow, expandingRows, nestedTables, rowActions, rowClicks, rowStyling, treeData } from './pages/guide/rows';
import { cellSelection, contextMenu, editors, validation } from './pages/guide/editing';
import { fullscreen, localization, statusBar, toolbar } from './pages/guide/tools';
import { asyncData, complexExample, controlledState, gridApi, infiniteScroll, mobileCards, stylesApi } from './pages/guide/advanced';

export interface PageEntry {
  slug: string;
  label: string;
  section: string;
  description: string;
  keywords?: string[];
  component: ComponentType;
}

export interface NavSection {
  label: string;
  pages: PageEntry[];
}

type Entry = Omit<PageEntry, 'section'>;

const section = (label: string, pages: Entry[]): NavSection => ({ label, pages: pages.map((page) => ({ ...page, section: label })) });

/** From the first table to complex use. The order is also the order of the previous/next links. */
export const docSections: NavSection[] = [
  section('Start here', [
    {
      slug: 'getting-started',
      label: 'Getting started',
      description: 'Install @kvmb/react-data-grid, import styles, and render your first interactive grid.',
      keywords: ['install', 'setup', 'npm', 'pnpm', 'yarn', 'bun', 'quickstart', 'requirements', 'css'],
      component: GettingStartedPage,
    },
    firstTable,
    howItWorks,
  ]),
  section('Basics', [tableProperties, rowHeight, tableHeight, rowIds, tableStates]),
  section('Columns', [
    {
      slug: 'columns',
      label: 'Columns',
      description: 'What a column is and which settings it has.',
      keywords: ['meta', 'accessorKey', 'format', 'align', 'collapsible', 'locked', 'footer'],
      component: ColumnsPage,
    },
    customCells,
    formatValues,
    defaultColumns,
    cellStyles,
    columnGroups,
    footerTotals,
    columnVisibility,
    columnResizing,
    columnOrdering,
    columnPinning,
    {
      slug: 'column-management',
      label: 'All column tools together',
      description: 'Hide, resize, move and fix columns in one table.',
      keywords: ['resize', 'pin', 'reorder', 'hide', 'visibility', 'layoutMode', 'ColumnManager'],
      component: ColumnManagementPage,
    },
  ]),
  section('Working with data', [
    {
      slug: 'sorting',
      label: 'Sorting',
      description: 'Single and multi-column sorting with shift-click, custom comparators, and server mode.',
      keywords: ['sort', 'multiSort', 'defaultSorting', 'sortingFn', 'manualSorting', 'aria-sort'],
      component: SortingPage,
    },
    search,
    {
      slug: 'filtering',
      label: 'Filtering',
      description: 'Filter row, header filters, and and/or rules, for text, numbers, dates and lists.',
      keywords: ['filterModel', 'filterRow', 'search', 'operators', 'percent', 'relative dates', 'presets'],
      component: FilteringPage,
    },
    filterModel,
    customOperators,
    {
      slug: 'pagination',
      label: 'Pagination',
      description: 'Client-side and server-side pagination with page sizes and row counts.',
      keywords: ['page', 'pageSize', 'manualPagination', 'rowCount', 'pager'],
      component: PaginationPage,
    },
  ]),
  section('Rows', [
    {
      slug: 'selection',
      label: 'Selecting rows',
      description: 'Tick one or many rows and act on them.',
      keywords: ['checkbox', 'radio', 'selectionMode', 'selectAllScope', 'renderBulkActions', 'getRowId'],
      component: SelectionPage,
    },
    rowClicks,
    activeRow,
    rowActions,
    rowStyling,
    expandingRows,
    nestedTables,
    treeData,
    {
      slug: 'drag-and-drop',
      label: 'Dragging rows',
      description: 'Let people move rows into a new order.',
      keywords: ['dnd-kit', 'onRowReorder', 'canDragRow', 'handle', 'keyboard drag'],
      component: DragDropPage,
    },
  ]),
  section('Editing and cells', [
    {
      slug: 'editing',
      label: 'Editing in the table',
      description: 'Let people change values cell by cell or row by row, and save the result.',
      keywords: ['editMode', 'editTrigger', 'onRowUpdate', 'validateRow', 'optimistic', 'textarea'],
      component: EditingPage,
    },
    validation,
    editors,
    cellSelection,
    contextMenu,
    {
      slug: 'spreadsheet',
      label: 'Spreadsheet tools',
      description: 'Cell range selection, context menu, fullscreen, docked column panel, and infinite scroll.',
      keywords: ['cell selection', 'context menu', 'fullscreen', 'rowActions', 'onLoadMore', 'locale'],
      component: SpreadsheetPage,
    },
  ]),
  section('Toolbar and tools', [
    toolbar,
    statusBar,
    fullscreen,
    {
      slug: 'external-toolbar',
      label: 'External toolbar & status bar',
      description: 'Compose DataGridRoot, DataGridView, and toolbar controls anywhere on your page.',
      keywords: ['DataGridRoot', 'DataGridView', 'GlobalSearch', 'FilterChips', 'statusBar', 'headless'],
      component: ExternalToolbarPage,
    },
    {
      slug: 'export',
      label: 'CSV & Excel export',
      description: 'Built-in CSV export and lazy-loaded ExcelJS workbooks with styling and formulas.',
      keywords: ['csv', 'excel', 'xlsx', 'exceljs', 'clipboard', 'exportOptions', 'multi-sheet'],
      component: ExportPage,
    },
    localization,
    {
      slug: 'persistence',
      label: 'State persistence',
      description: 'Persist sorting, sizing, pinning, density, and filter presets in storage.',
      keywords: ['localStorage', 'sessionStorage', 'persistState', 'version', 'restore'],
      component: PersistencePage,
    },
  ]),
  section('Large and server data', [
    asyncData,
    infiniteScroll,
    {
      slug: 'virtualization',
      label: 'Virtualization',
      description: 'Show thousands of rows without slowing the browser down.',
      keywords: ['virtual', 'overscan', 'rowHeight', 'dynamicRowHeight', 'performance', 'scrollToRow'],
      component: VirtualizationPage,
    },
    {
      slug: 'server-side',
      label: 'Server-side data',
      description: 'Connect REST, GraphQL, or NestJS APIs using manual modes and query serialization.',
      keywords: ['api', 'rest', 'graphql', 'nestjs', 'onQueryChange', 'toServerQuery', 'AbortController'],
      component: ServerSidePage,
    },
  ]),
  section('Look and feel', [
    {
      slug: 'theming',
      label: 'Mantine themes',
      description: 'Dynamic light/dark color schemes, Styles API selectors, density, and CSS variables.',
      keywords: ['theme', 'dark mode', 'css variables', 'classNames', 'styles', 'density'],
      component: ThemingPage,
    },
    stylesApi,
    mobileCards,
    {
      slug: 'accessibility',
      label: 'Accessibility',
      description: 'WAI-ARIA grid/treegrid semantics, keyboard shortcuts, and screen reader announcements.',
      keywords: ['a11y', 'wcag', 'keyboard', 'shortcuts', 'aria', 'axe', 'reduced motion'],
      component: AccessibilityPage,
    },
  ]),
  section('Advanced', [
    controlledState,
    gridApi,
    {
      slug: 'app-table',
      label: 'Presets',
      description: 'Ready-made list, simple and report tables with less code.',
      keywords: ['variant', 'list', 'simple', 'report', 'renderCard', 'cardView', 'mobile', 'multi-term', 'tableKey'],
      component: AppTablePage,
    },
    {
      slug: 'rollup-table',
      label: 'Grouped rollup',
      description: 'Summed-up numbers first, the records behind them on request.',
      keywords: ['variant', 'rollup', 'useExpansion', 'buildGroupedRollup', 'heat tint', 'cardsBelow', 'late'],
      component: RollupTablePage,
    },
    {
      slug: 'recipes',
      label: 'Table recipes',
      description: 'Master/detail panels, invoice aging, partner trees, and monthly status summaries.',
      keywords: ['master detail', 'renderDetailPanel', 'expand', 'nested grid', 'clipboard', 'report'],
      component: RecipesPage,
    },
    complexExample,
  ]),
  section('Reference', [
    {
      slug: 'api',
      label: 'API reference',
      description: 'Searchable props reference, imperative DataGridApi methods, and package exports.',
      keywords: ['props', 'apiRef', 'exports', 'hooks', 'DataGridProps', 'types'],
      component: ApiPage,
    },
    {
      slug: 'migration',
      label: 'Migration guides',
      description: 'Upgrade smoothly from TanStack Table + Mantine Table or mantine-react-table.',
      keywords: ['upgrade', 'mantine-react-table', 'tanstack', 'changelog', 'semver'],
      component: MigrationPage,
    },
    {
      slug: 'troubleshooting',
      label: 'Troubleshooting',
      description: 'Quick fixes for styles, virtualization height, editing, ExcelJS, and Next.js SSR.',
      keywords: ['error', 'bug', 'fix', 'nextjs', 'exceljs', 'styles missing', 'row id'],
      component: TroubleshootingPage,
    },
  ]),
];

/** The landing page. It sits above the sections in the menu. */
export const homePage: PageEntry = {
  slug: 'home',
  label: 'Home',
  section: 'Home',
  description: 'Watch the tour, see the problems the table solves, and find every feature.',
  keywords: ['home', 'video', 'tour', 'overview', 'features', 'introduction'],
  component: HomePage,
};

/** The watch page for the promo video. Linked from Home, not listed in the menu. */
export const videoPage: PageEntry = {
  slug: 'video',
  label: 'Video tour',
  section: 'Home',
  description: 'Watch the 73-second tour of KVMB Data Table and read the transcript.',
  keywords: ['video', 'tour', 'demo', 'transcript', 'watch'],
  component: VideoPage,
};

export const allPages: PageEntry[] = [homePage, videoPage, ...docSections.flatMap((s) => s.pages)];

export function getPageBySlug(slug: string): PageEntry {
  return allPages.find((p) => p.slug === slug) ?? allPages[0];
}

export function getAdjacentPages(slug: string): { prev: PageEntry | null; next: PageEntry | null } {
  const index = allPages.findIndex((p) => p.slug === slug);
  if (index === -1) return { prev: null, next: allPages[1] ?? null };
  return {
    prev: index > 0 ? allPages[index - 1] : null,
    next: index < allPages.length - 1 ? allPages[index + 1] : null,
  };
}

export interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  group: string;
  slug: string;
  keywords: string[];
}

export const searchEntries: SearchEntry[] = [
  ...allPages.map((p) => ({
    id: `page:${p.slug}`,
    title: p.label,
    subtitle: p.description,
    group: p.section,
    slug: p.slug,
    keywords: p.keywords ?? [],
  })),
  {
    id: 'api:enableVirtualization',
    title: 'enableVirtualization',
    subtitle: 'Virtualize large row sets with TanStack Virtual (requires height or maxHeight)',
    group: 'API & Props',
    slug: 'virtualization',
    keywords: ['prop', 'performance', '100k', 'overscan'],
  },
  {
    id: 'api:filterModel',
    title: 'filterModel',
    subtitle: 'Serializable JSON tree for AND/OR conditions, ranges, and relative dates',
    group: 'API & Props',
    slug: 'filter-model',
    keywords: ['prop', 'FilterGroup', 'applyFilterModel'],
  },
  {
    id: 'api:enableFilterRow',
    title: 'enableFilterRow',
    subtitle: 'Show per-column inline filter inputs directly under the table header',
    group: 'API & Props',
    slug: 'filtering',
    keywords: ['prop', 'quick filter', 'column filter'],
  },
  {
    id: 'api:renderDetailPanel',
    title: 'renderDetailPanel',
    subtitle: 'Render expandable full-width master/detail content beneath rows',
    group: 'API & Props',
    slug: 'expanding-rows',
    keywords: ['prop', 'master detail', 'nested grid', 'expand'],
  },
  {
    id: 'api:onQueryChange',
    title: 'onQueryChange',
    subtitle: 'Unified server-side callback for pagination, sorting, filtering, and search',
    group: 'API & Props',
    slug: 'server-side',
    keywords: ['prop', 'toServerQuery', 'toSearchParams', 'backend'],
  },
  {
    id: 'api:exportToExcel',
    title: 'exportToExcel()',
    subtitle: 'Export formatted multi-sheet .xlsx workbooks from @kvmb/react-data-grid/export',
    group: 'API & Props',
    slug: 'export',
    keywords: ['excel', 'xlsx', 'exceljs', 'download'],
  },
  {
    id: 'api:persistState',
    title: 'persistState',
    subtitle: 'Automatically persist layout, sorting, pinning, density, and filter presets',
    group: 'API & Props',
    slug: 'persistence',
    keywords: ['prop', 'localStorage', 'sessionStorage'],
  },
  {
    id: 'api:renderCard',
    title: 'renderCard',
    subtitle: 'Switch to a responsive mobile card list below cardBreakpoint with selection and row actions',
    group: 'API & Props',
    slug: 'mobile-cards',
    keywords: ['prop', 'mobile', 'cardView', 'viewMode', 'cardBreakpoint'],
  },
  {
    id: 'api:DataGridRoot',
    title: 'DataGridRoot & DataGridView',
    subtitle: 'Split composition to place search, chips, and menus anywhere in your layout',
    group: 'API & Props',
    slug: 'external-toolbar',
    keywords: ['component', 'headless', 'toolbar', 'statusBar'],
  },
  {
    id: 'api:RollupTable',
    title: 'DataGrid variant="rollup"',
    subtitle: 'Grouped summary & drill-down view with heat-tinted count cells, filter chips, and mobile cards',
    group: 'API & Props',
    slug: 'rollup-table',
    keywords: ['variant', 'rollup', 'cardsBelow', 'buildGroupedRollup', 'filterRollupChildren'],
  },
];
