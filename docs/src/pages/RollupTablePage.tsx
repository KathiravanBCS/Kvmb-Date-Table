import { Code, Table, Text } from '@mantine/core';
import { CodeBlock, Demo, Page, Section } from '../components/Doc';
import { Guide } from '../guide/Guide';
import { guides } from './guide/overview';
import RollupTableDemo from '../../../examples/demos/RollupTableDemo';
import rollupDemoCode from '../../../examples/demos/RollupTableDemo.tsx?raw';

const quickUsageCode = `import { DataGrid } from '@kvmb/react-data-grid';

<DataGrid
  variant="rollup"
  data={rollupFromApi}              // { groups, rows, hiddenGroups, overlapping, footer }
  label="Orders rollup"
  entityLabel="Category"
  totalLabel="Orders"
  amountLabel="Value"
  noun="orders"
  formatAmount={(v) => \`₹\${v.toLocaleString('en-IN')}\`}
  heatTint
  exportCsv="orders-rollup.csv"
  cardsBelow={720}
  loading={isLoading}
  error={error}
  onRetry={refetch}
  getChildStatus={(o) => o.status}
  isChildLate={(o) => o.isLate}
  isChildOpen={(o) => o.status !== 'delivered'}
  childColumns={[
    { key: 'id', label: 'Order', render: (o) => o.id },
    { key: 'customer', label: 'Customer', render: (o) => o.customer },
    { key: 'status', label: 'Status', render: (o) => o.status },
  ]}
  renderChildDetail={(o) => <OrderLineItems items={o.items} />}
  onViewAll={(route) => navigate(route)}
/>`;

const keyProps = [
  ['variant', "'rollup'", 'Activates the grouped summary & drill-down view on DataGrid.'],
  ['data', 'RollupResult<TChild>', 'Server response with groups, rows, hiddenGroups, overlapping, and footer.'],
  ['entityLabel / totalLabel / lateLabel / amountLabel', 'ReactNode', 'Header labels for the summary columns.'],
  ['noun', 'string', 'Plural noun used in "Showing X of Y" and empty messages.'],
  ['formatAmount', '(value: number) => ReactNode', 'Formatter for the amount column and footer total.'],
  ['heatTint', 'boolean', 'Applies a value / max background tint to non-zero count cells (default true).'],
  ['exportCsv', 'boolean | string', 'Adds a one-click CSV export button (pass a filename or true).'],
  ['cardsBelow', 'number', 'Container width in px below which rows switch to cards (default 720).'],
  ['childColumns / renderChildren', 'array | fn', 'Columns or custom renderer for sample records inside an expanded panel.'],
  ['renderChildDetail', '(child) => ReactNode', 'Optional nested detail expander beneath each child row.'],
  ['getChildStatus / isChildLate / isChildOpen', 'fn', 'Enables filter chips (Open, Late, All, and per-status) inside panels.'],
  ['onViewAll', '(route, row, filter) => void', 'Handles the "View all" button with ?category=&status= pre-attached.'],
  ['loading / error / onRetry / empty', 'status props', 'Built-in skeleton rows, error retry panel, and empty state.'],
];

export function RollupTablePage() {
  return (
    <Page
      title="Grouped rollup"
      slug="rollup-table"
      intro="Pass variant='rollup' to DataGrid with your grouped server payload. Heat-tinted count cells, expansion state, filter chips, nested details, CSV export, keyboard navigation, and mobile cards work automatically."
    >
      <Guide {...guides.rollup}>
        <Section title="Quick usage">
          <Text size="sm" c="dimmed">
            Same single <Code>DataGrid</Code> component — just pass <Code>variant=&quot;rollup&quot;</Code> and props:
          </Text>
          <CodeBlock title="OrdersRollup.tsx" code={quickUsageCode} language="tsx" />
        </Section>

        <Section title="Interactive preview">
          <Text size="sm" c="dimmed">
            Click any count cell to expand that row pre-filtered to that status, expand an order to see line items, switch between{' '}
            <b>Auto</b>, <b>Table</b>, and <b>Cards</b>, or test <b>Loading</b>, <b>Error</b>, and <b>Empty</b> states.
          </Text>
          <Demo
            component={RollupTableDemo}
            code={rollupDemoCode}
            title="Orders rollup by category & status"
            description="Overlapping groups, deduplicated footer totals, per-chip counts, nested line items, ?category=&status= routes, and CSV export."
            fileName="RollupTableDemo.tsx"
          />
        </Section>

        <Section title="Key props">
          <Table.ScrollContainer minWidth={560}>
            <Table striped withTableBorder fz="xs">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Prop</Table.Th>
                  <Table.Th>Type</Table.Th>
                  <Table.Th>Description</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {keyProps.map(([prop, type, desc]) => (
                  <Table.Tr key={prop}>
                    <Table.Td>
                      <Code>{prop}</Code>
                    </Table.Td>
                    <Table.Td ff="monospace" c="dimmed">
                      {type}
                    </Table.Td>
                    <Table.Td>{desc}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Table.ScrollContainer>
        </Section>
      </Guide>
    </Page>
  );
}
