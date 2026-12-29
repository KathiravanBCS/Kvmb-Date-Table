import { Code, List, Text } from '@mantine/core';
import { CodeBlock, Demo, Page, PropsTable, Section, type PropRow } from '../components/Doc';
import { Guide } from '../guide/Guide';
import { guides } from './guide/overview';
import AppTableDemo from '../../../examples/demos/AppTableDemo';
import appTableDemoCode from '../../../examples/demos/AppTableDemo.tsx?raw';

const quickUsageCode = `import { DataGrid } from '@kvmb/react-data-grid';

<DataGrid
  variant="list"                      // 'grid' | 'list' | 'simple' | 'report' | 'rollup'
  tableKey="admin-orders"
  noun="orders"
  data={orders}
  query={{ isFetching, isError, error, refetch }}
  columns={[
    { id: 'orderNo', header: 'Order #', accessor: 'orderNo', filter: 'text' },
    { id: 'customer', header: 'Customer', accessor: 'customer', filter: 'text' },
    { id: 'status', header: 'Status', accessor: 'status', filter: 'set' },
    { id: 'amount', header: 'Amount', accessor: 'amount', filter: 'number', totals: sum },
  ]}
  export
  cardView={(order) => <OrderCard order={order} />}
  rowActions={[{ label: 'View', onClick: openOrder }]}
  onRowClick={openOrder}
/>`;

const appTableProps: PropRow[] = [
  {
    name: 'variant',
    type: "'grid' | 'list' | 'simple' | 'report' | 'rollup'",
    default: "'grid'",
    description: 'Selects the table preset on the single DataGrid component.',
  },
  { name: 'data', type: 'TData[]', description: 'Array of records to render (alias: rows).' },
  {
    name: 'columns',
    type: 'AppTableColumn<TData>[]',
    description: 'Flat column config with id, header, accessor, filter, align, cell, sortable, and totals.',
  },
  { name: 'tableKey', type: 'string', description: 'Saves filters, sort, widths, order, pinning, and hidden columns automatically.' },
  {
    name: 'query',
    type: '{ isFetching, isLoading, isError, error, refetch }',
    description: 'Wire TanStack Query state directly for loading, error, and retry UI.',
  },
  {
    name: 'noun',
    type: 'string',
    default: "'records'",
    description: 'Plural noun used for search placeholder, empty, no-match, and truncation messages.',
  },
  {
    name: 'mode',
    type: "'client' | { server }",
    default: "'client'",
    description: 'Use client-side filtering/paging or pass server pagination, sorting, and filtering.',
  },
  {
    name: 'export',
    type: 'boolean | DataGridExportOptions',
    default: 'false',
    description: 'Adds CSV and Excel export actions to the toolbar.',
  },
  {
    name: 'cardView',
    type: '(row, ctx) => ReactNode',
    description: 'Switches automatically to stacked mobile cards below cardBreakpoint.',
  },
  { name: 'cardBreakpoint', type: 'number | string', default: "'sm'", description: 'Viewport breakpoint where cardView activates.' },
  { name: 'viewMode', type: "'auto' | 'table' | 'card'", default: "'auto'", description: 'Forces table or card presentation on demand.' },
  {
    name: 'rowActions',
    type: 'AppTableRowAction[]',
    description: 'Adds per-row action menu items with hidden, disabled, and color options.',
  },
  { name: 'rowStyle', type: '(row) => CSSProperties', description: 'Dynamic status tints or highlights per row.' },
  {
    name: 'selection',
    type: 'AppTableSelectionConfig',
    description: 'Enables single/multi selection with an optional bulk actions toolbar.',
  },
  { name: 'stats', type: 'AppTableStat[]', description: 'Optional KPI strip rendered above report tables.' },
  { name: 'embedded', type: 'boolean', default: 'false', description: 'Compact borderless style for detail tabs and modals.' },
];

export function AppTablePage() {
  return (
    <Page
      title="Presets"
      slug="app-table"
      intro="One single component — DataGrid — covers admin lists, minimal read-only tables, report tables with totals, multi-term search, and responsive mobile cards via the variant prop."
    >
      <Guide {...guides.appTable}>
        <Section title="Quick usage">
          <CodeBlock title="OrdersPage.tsx" code={quickUsageCode} language="tsx" />
        </Section>

        <Section title="Interactive preview">
          <Text size="sm" c="dimmed">
            Try typing multi-term queries such as <Code>pending mumbai</Code> or <Code>paid silk</Code> in the search box, switch between{' '}
            <b>List</b>, <b>Simple</b>, and <b>Report</b> variants, or preview the responsive <b>Cards</b> view.
          </Text>
          <Demo
            component={AppTableDemo}
            code={appTableDemoCode}
            title="Ecommerce orders (DataGrid variants)"
            description="One component for list tables, simple detail tables, and report tables with totals."
            fileName="AppTableDemo.tsx"
          />
        </Section>

        <Section title="Highlights">
          <List size="sm" spacing={6}>
            <List.Item>
              <b>Multi-term search</b>: splits on whitespace and requires every term to match at least one searchable column across the row
              (e.g. <Code>pending mumbai</Code>).
            </List.Item>
            <List.Item>
              <b>Mobile card view</b>: pass <Code>cardView</Code> to <Code>&lt;AppTable&gt;</Code> (or <Code>renderCard</Code> to{' '}
              <Code>&lt;DataGrid&gt;</Code>) — selection checkboxes, row actions, status tints, loading skeletons, and empty/error states
              all stay wired automatically.
            </List.Item>
          </List>
        </Section>

        <Section title="Props reference">
          <PropsTable rows={appTableProps} />
        </Section>
      </Guide>
    </Page>
  );
}
