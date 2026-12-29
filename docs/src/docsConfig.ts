import type { ComponentType } from 'react';
import { GettingStartedPage } from './pages/GettingStarted';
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

export const docSections: NavSection[] = [
  {
    label: 'Introduction',
    pages: [
      {
        slug: 'getting-started',
        label: 'Getting started',
        section: 'Introduction',
        description: 'Install @kvmb/react-data-grid, import styles, and render your first interactive grid.',
        keywords: ['install', 'setup', 'npm', 'pnpm', 'yarn', 'bun', 'quickstart', 'requirements', 'css'],
        component: GettingStartedPage,
      },
    ],
  },
  {
    label: 'Features',
    pages: [
      {
        slug: 'columns',
        label: 'Column definitions',
        section: 'Features',
        description: 'Configure typed TanStack columns, formatting, alignment, pinning, and group headers.',
        keywords: ['meta', 'accessorKey', 'format', 'align', 'collapsible', 'locked', 'footer'],
        component: ColumnsPage,
      },
      {
        slug: 'sorting',
        label: 'Sorting',
        section: 'Features',
        description: 'Single and multi-column sorting with shift-click, custom comparators, and server mode.',
        keywords: ['sort', 'multiSort', 'defaultSorting', 'sortingFn', 'manualSorting', 'aria-sort'],
        component: SortingPage,
      },
      {
        slug: 'filtering',
        label: 'Advanced filtering',
        section: 'Features',
        description: 'Global search, quick filters, filter row, nested AND/OR builder, chips, and presets.',
        keywords: ['filterModel', 'filterRow', 'search', 'operators', 'percent', 'relative dates', 'presets'],
        component: FilteringPage,
      },
      {
        slug: 'pagination',
        label: 'Pagination',
        section: 'Features',
        description: 'Client-side and server-side pagination with page sizes and row counts.',
        keywords: ['page', 'pageSize', 'manualPagination', 'rowCount', 'pager'],
        component: PaginationPage,
      },
      {
        slug: 'editing',
        label: 'Inline editing',
        section: 'Features',
        description: 'Cell or row editing with Mantine editors, async validation, and optimistic rollback.',
        keywords: ['editMode', 'editTrigger', 'onRowUpdate', 'validateRow', 'optimistic', 'textarea'],
        component: EditingPage,
      },
      {
        slug: 'recipes',
        label: 'Table recipes',
        section: 'Features',
        description: 'Master/detail panels, invoice aging, partner trees, and monthly status summaries.',
        keywords: ['master detail', 'renderDetailPanel', 'expand', 'nested grid', 'clipboard', 'report'],
        component: RecipesPage,
      },
      {
        slug: 'app-table',
        label: 'Presets & mobile cards',
        section: 'Features',
        description: 'Use DataGrid variant="list | simple | report" for multi-term search, mobile cards, server mode, and totals.',
        keywords: ['variant', 'list', 'simple', 'report', 'renderCard', 'cardView', 'mobile', 'multi-term', 'tableKey'],
        component: AppTablePage,
      },
      {
        slug: 'rollup-table',
        label: 'Grouped rollup variant',
        section: 'Features',
        description: 'Use DataGrid variant="rollup" for heat-tinted count cells, expandable panels, filter chips, and mobile cards.',
        keywords: ['variant', 'rollup', 'useExpansion', 'buildGroupedRollup', 'heat tint', 'cardsBelow', 'late'],
        component: RollupTablePage,
      },
      {
        slug: 'virtualization',
        label: 'Virtualization',
        section: 'Features',
        description: 'Render 100,000+ rows smoothly with TanStack Virtual and dynamic row measurement.',
        keywords: ['virtual', 'overscan', 'rowHeight', 'dynamicRowHeight', 'performance', 'scrollToRow'],
        component: VirtualizationPage,
      },
      {
        slug: 'external-toolbar',
        label: 'External toolbar & status bar',
        section: 'Features',
        description: 'Compose DataGridRoot, DataGridView, and toolbar controls anywhere on your page.',
        keywords: ['DataGridRoot', 'DataGridView', 'GlobalSearch', 'FilterChips', 'statusBar', 'headless'],
        component: ExternalToolbarPage,
      },
      {
        slug: 'selection',
        label: 'Row selection',
        section: 'Features',
        description: 'Checkbox and radio row selection with shift-range, bulk actions, and stable ids.',
        keywords: ['checkbox', 'radio', 'selectionMode', 'selectAllScope', 'renderBulkActions', 'getRowId'],
        component: SelectionPage,
      },
      {
        slug: 'column-management',
        label: 'Column management',
        section: 'Features',
        description: 'Hide, resize, reorder, pin, lock, and save column layouts across sessions.',
        keywords: ['resize', 'pin', 'reorder', 'hide', 'visibility', 'layoutMode', 'ColumnManager'],
        component: ColumnManagementPage,
      },
      {
        slug: 'spreadsheet',
        label: 'Spreadsheet tools',
        section: 'Features',
        description: 'Cell range selection, context menu, fullscreen, docked column panel, and infinite scroll.',
        keywords: ['cell selection', 'context menu', 'fullscreen', 'rowActions', 'onLoadMore', 'locale'],
        component: SpreadsheetPage,
      },
      {
        slug: 'drag-and-drop',
        label: 'Drag & drop',
        section: 'Features',
        description: 'Pointer and keyboard row reordering powered by dnd-kit with auto-scrolling.',
        keywords: ['dnd-kit', 'onRowReorder', 'canDragRow', 'handle', 'keyboard drag'],
        component: DragDropPage,
      },
      {
        slug: 'export',
        label: 'CSV & Excel export',
        section: 'Features',
        description: 'Built-in CSV export and lazy-loaded ExcelJS workbooks with styling and formulas.',
        keywords: ['csv', 'excel', 'xlsx', 'exceljs', 'clipboard', 'exportOptions', 'multi-sheet'],
        component: ExportPage,
      },
      {
        slug: 'server-side',
        label: 'Server-side data',
        section: 'Features',
        description: 'Connect REST, GraphQL, or NestJS APIs using manual modes and query serialization.',
        keywords: ['api', 'rest', 'graphql', 'nestjs', 'onQueryChange', 'toServerQuery', 'AbortController'],
        component: ServerSidePage,
      },
      {
        slug: 'theming',
        label: 'Mantine themes',
        section: 'Features',
        description: 'Dynamic light/dark color schemes, Styles API selectors, density, and CSS variables.',
        keywords: ['theme', 'dark mode', 'css variables', 'classNames', 'styles', 'density'],
        component: ThemingPage,
      },
      {
        slug: 'persistence',
        label: 'State persistence',
        section: 'Features',
        description: 'Persist sorting, sizing, pinning, density, and filter presets in storage.',
        keywords: ['localStorage', 'sessionStorage', 'persistState', 'version', 'restore'],
        component: PersistencePage,
      },
      {
        slug: 'accessibility',
        label: 'Accessibility',
        section: 'Features',
        description: 'WAI-ARIA grid/treegrid semantics, keyboard shortcuts, and screen reader announcements.',
        keywords: ['a11y', 'wcag', 'keyboard', 'shortcuts', 'aria', 'axe', 'reduced motion'],
        component: AccessibilityPage,
      },
    ],
  },
  {
    label: 'Reference',
    pages: [
      {
        slug: 'api',
        label: 'API reference',
        section: 'Reference',
        description: 'Searchable props reference, imperative DataGridApi methods, and package exports.',
        keywords: ['props', 'apiRef', 'exports', 'hooks', 'DataGridProps', 'types'],
        component: ApiPage,
      },
      {
        slug: 'migration',
        label: 'Migration guides',
        section: 'Reference',
        description: 'Upgrade smoothly from TanStack Table + Mantine Table or mantine-react-table.',
        keywords: ['upgrade', 'mantine-react-table', 'tanstack', 'changelog', 'semver'],
        component: MigrationPage,
      },
      {
        slug: 'troubleshooting',
        label: 'Troubleshooting',
        section: 'Reference',
        description: 'Quick fixes for styles, virtualization height, editing, ExcelJS, and Next.js SSR.',
        keywords: ['error', 'bug', 'fix', 'nextjs', 'exceljs', 'styles missing', 'row id'],
        component: TroubleshootingPage,
      },
    ],
  },
];

export const allPages: PageEntry[] = docSections.flatMap((s) => s.pages);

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
    slug: 'filtering',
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
    slug: 'recipes',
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
    slug: 'app-table',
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
