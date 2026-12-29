import { Code, List, Text } from '@mantine/core';
import { CodeBlock, Demo, Page, Section } from '../components/Doc';

import ResourceWorkloadDemo from '../../../examples/demos/ResourceWorkloadDemo';
import resourceWorkloadCode from '../../../examples/demos/ResourceWorkloadDemo.tsx?raw';
import InvoiceAgingDemo from '../../../examples/demos/InvoiceAgingDemo';
import invoiceAgingCode from '../../../examples/demos/InvoiceAgingDemo.tsx?raw';
import PartnerSummaryDemo from '../../../examples/demos/PartnerSummaryDemo';
import partnerSummaryCode from '../../../examples/demos/PartnerSummaryDemo.tsx?raw';
import StatusByMonthDemo from '../../../examples/demos/StatusByMonthDemo';
import statusByMonthCode from '../../../examples/demos/StatusByMonthDemo.tsx?raw';
import recipesDataCode from '../../../examples/recipes.ts?raw';

export function RecipesPage() {
  return (
    <Page
      title="Table recipes"
      section="Features"
      slug="recipes"
      intro="Four reporting layouts built purely from the public API: master/detail rows, invoice aging with totals, hierarchical financial summaries, and grouped column headers."
    >
      <Section title="Master / detail: resource workload">
        <Text size="sm" c="dimmed">
          <Code>renderDetailPanel</Code> adds an expand column and renders any content in a full-width panel below the row. Here each
          panel holds an engagement card with a nested task grid. Over-allocated people are highlighted with{' '}
          <Code>meta.cellStyle</Code>.
        </Text>
        <Demo
          component={ResourceWorkloadDemo}
          code={resourceWorkloadCode}
          files={[
            { name: 'ResourceWorkloadDemo.tsx', code: resourceWorkloadCode },
            { name: 'recipes.ts', code: recipesDataCode },
          ]}
          title="Resource workload"
          description="Expand rows to inspect nested service items and engagement allocations."
        />
        <List size="sm" spacing={6}>
          <List.Item>
            Control which rows can expand with <Code>getRowCanExpand</Code>, and which are open with <Code>expanded</Code> /{' '}
            <Code>defaultExpanded</Code>.
          </List.Item>
          <List.Item>
            Panels are measured automatically so they work with virtualization. Keyboard: <Code>Enter</Code> on the expand cell toggles the
            panel, and nested grids preserve their own keyboard navigation.
          </List.Item>
        </List>
      </Section>

      <Section title="Aging report: invoice aging">
        <Text size="sm" c="dimmed">
          Invoices sorted by aging bucket with a custom <Code>sortingFn</Code> to preserve bucket order, color-coded badges, and a totals
          footer computed from filtered rows. The toolbar provides CSV/Excel export and <b>Copy to clipboard</b> (tab-separated, ready to
          paste into Excel).
        </Text>
        <Demo
          component={InvoiceAgingDemo}
          code={invoiceAgingCode}
          files={[
            { name: 'InvoiceAgingDemo.tsx', code: invoiceAgingCode },
            { name: 'recipes.ts', code: recipesDataCode },
          ]}
          title="Invoice aging report"
          description="Sort invoices by aging bucket with custom badges, footer totals, and clipboard export."
        />
      </Section>

      <Section title="Hierarchy with grouped headers: partner summary">
        <Text size="sm" c="dimmed">
          Server-shaped tree data (partner → customer → proposal) via <Code>getSubRows</Code>. The first column renders tree expanders and
          indentation (customize with <Code>treeColumnId</Code>). A column group spans currency columns while ungrouped columns span both
          header rows.
        </Text>
        <Demo
          component={PartnerSummaryDemo}
          code={partnerSummaryCode}
          files={[
            { name: 'PartnerSummaryDemo.tsx', code: partnerSummaryCode },
            { name: 'recipes.ts', code: recipesDataCode },
          ]}
          title="Partner summary tree"
          description="Multi-level hierarchy with root-only footer totals and column groups."
        />
        <List size="sm" spacing={6}>
          <List.Item>
            Parent rows already carry their children&apos;s totals, so each column&apos;s <Code>footer</Code> sums top-level (
            <Code>depth === 0</Code>) rows only.
          </List.Item>
          <List.Item>
            Highlight a column with <Code>meta.cellStyle</Code>, <Code>meta.headerStyle</Code>, and <Code>meta.footerStyle</Code> (or the
            matching class name options).
          </List.Item>
          <List.Item>Exports and clipboard copy include every level of the tree, parents before their children.</List.Item>
        </List>
      </Section>

      <Section title="Grouped columns: status by month">
        <Text size="sm" c="dimmed">
          Two column groups (<i>Status count</i>, <i>Status amount</i>) with color-coded values and a totals footer computed from filtered
          rows.
        </Text>
        <Demo
          component={StatusByMonthDemo}
          code={statusByMonthCode}
          files={[
            { name: 'StatusByMonthDemo.tsx', code: statusByMonthCode },
            { name: 'recipes.ts', code: recipesDataCode },
          ]}
          title="Status by month"
          description="Multi-row grouped headers with totals footer cells."
        />
      </Section>

      <Section title="Expanding from your own buttons">
        <CodeBlock
          title="ExternalActions.tsx"
          code={`const apiRef = useRef<DataGridApi<Row>>(null);

<Button onClick={() => apiRef.current?.expandAll()}>Expand all</Button>
<Button onClick={() => apiRef.current?.collapseAll()}>Collapse all</Button>
<Button onClick={() => apiRef.current?.copyToClipboard({ rows: 'filtered' })}>Copy table</Button>

<DataGrid apiRef={apiRef} … />`}
        />
      </Section>
    </Page>
  );
}
