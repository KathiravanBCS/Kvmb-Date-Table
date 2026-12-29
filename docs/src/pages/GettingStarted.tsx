import { Fragment } from 'react';
import { Button, Code, Group, List, Stack, Table, Text, Title } from '@mantine/core';
import {
  IconAccessible,
  IconArrowRight,
  IconColumns3,
  IconDatabase,
  IconEdit,
  IconFileSpreadsheet,
  IconFilter,
  IconGripVertical,
  IconLayoutRows,
  IconPalette,
  IconTableOptions,
  IconBolt,
} from '@tabler/icons-react';
import { Callout, CodeBlock, Demo, PackageInstallBlock, Page, Section } from '../components/Doc';
import { docSections } from '../docsConfig';
import { pagePath } from '../site';
import BasicDemo from '../../../examples/demos/BasicDemo';
import basicCode from '../../../examples/demos/BasicDemo.tsx?raw';

const featureCards = [
  {
    slug: 'filtering',
    title: 'Advanced filtering',
    description: 'Search box, inline filter row, nested AND/OR builder, chips, and saved presets.',
    icon: IconFilter,
  },
  {
    slug: 'editing',
    title: 'Inline editing',
    description: 'Cell or row editing with Mantine inputs, async validation, and optimistic rollback.',
    icon: IconEdit,
  },
  {
    slug: 'virtualization',
    title: 'Row virtualization',
    description: 'Keep the DOM fast with 100,000+ rows via TanStack Virtual and dynamic heights.',
    icon: IconBolt,
  },
  {
    slug: 'recipes',
    title: 'Table recipes',
    description: 'Master/detail panels, invoice aging reports, partner trees, and column groups.',
    icon: IconLayoutRows,
  },
  {
    slug: 'spreadsheet',
    title: 'Spreadsheet tools',
    description: 'Cell range selection, copy, context menu, fullscreen, and docked column panel.',
    icon: IconTableOptions,
  },
  {
    slug: 'column-management',
    title: 'Column management',
    description: 'Hide, resize, reorder, pin left/right, lock, and save column layouts.',
    icon: IconColumns3,
  },
  {
    slug: 'drag-and-drop',
    title: 'Drag & drop',
    description: 'Smooth pointer and keyboard row reordering powered by dnd-kit.',
    icon: IconGripVertical,
  },
  {
    slug: 'export',
    title: 'CSV & Excel export',
    description: 'Built-in CSV exporter and lazy-loaded ExcelJS workbooks with formulas.',
    icon: IconFileSpreadsheet,
  },
  {
    slug: 'server-side',
    title: 'Server-side data',
    description: 'Manual sorting, filtering, and pagination helpers for REST, GraphQL, or NestJS.',
    icon: IconDatabase,
  },
  {
    slug: 'theming',
    title: 'Mantine themes',
    description: 'Inherits color scheme, primary color, radius, and spacing automatically.',
    icon: IconPalette,
  },
  {
    slug: 'accessibility',
    title: 'Accessibility',
    description: 'WAI-ARIA grid/treegrid semantics, roving tabindex, and live announcements.',
    icon: IconAccessible,
  },
];

export function GettingStartedPage() {
  const scrollToInstall = () => {
    const el = document.getElementById('installation');
    if (el) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: reduce ? 'auto' : 'smooth' });
    }
  };

  return (
    <Page title="Getting started" slug="getting-started" hideHeader>
      <div className="docs-hero">
        <Stack gap="lg">
          <div className="docs-hero-meta">
            <span>@kvmb/react-data-grid</span>
            <span aria-hidden="true">·</span>
            <span>Mantine 8</span>
            <span aria-hidden="true">·</span>
            <span>React 19</span>
            <span aria-hidden="true">·</span>
            <span>MIT License</span>
          </div>

          <Title order={1} className="docs-hero-title">
            Enterprise React data grid <span className="docs-hero-accent">built for Mantine</span>
          </Title>

          <Text className="docs-hero-subtitle">
            Sorting, advanced AND/OR filtering, inline editing, virtualization, drag &amp; drop, and CSV/Excel export — powered by TanStack
            Table and styled natively with your MantineProvider theme.
          </Text>

          <Group gap="sm" wrap="wrap">
            <Button size="md" onClick={scrollToInstall} rightSection={<IconArrowRight size={16} />}>
              Install package
            </Button>
            <Button size="md" variant="default" component="a" href={pagePath('recipes')}>
              Browse recipes
            </Button>
            <Button size="md" variant="subtle" color="gray" component="a" href={pagePath('api')}>
              API reference
            </Button>
          </Group>
        </Stack>
      </div>

      <Section title="Quick start" id="quick-start">
        <Text size="sm" c="dimmed">
          Columns are standard TanStack <Code>ColumnDef</Code> definitions. Grid-specific options live inside the typed <Code>meta</Code>{' '}
          object and respond instantly to light and dark Mantine themes.
        </Text>
        <Demo
          component={BasicDemo}
          code={basicCode}
          title="Basic employee directory"
          description="Sort columns, inspect rows, and toggle the light/dark scheme in the top bar."
          fileName="BasicDemo.tsx"
        />
      </Section>

      <Section title="New to this table?" id="learning-path">
        <Text size="sm">
          Read the menu from top to bottom. It starts with <a href={pagePath('first-table')}>your first table</a> and ends with a{' '}
          <a href={pagePath('complex-example')}>complete admin table</a>. Every page explains one idea in plain words and has a live
          example:
        </Text>
        <List size="sm" spacing={6} type="ordered">
          <List.Item>Change a control. The label beside it names the property it sets.</List.Item>
          <List.Item>Look at the table: the change is visible at once.</List.Item>
          <List.Item>Read the code below. It always matches the table, so you can copy it as it is.</List.Item>
        </List>
        <List size="sm" spacing={6}>
          {docSections
            .filter((section) => section.label !== 'Start here')
            .map((section) => (
              <List.Item key={section.label}>
                <b>{section.label}:</b>{' '}
                {section.pages.map((page, index) => (
                  <Fragment key={page.slug}>
                    {index > 0 && ', '}
                    <a href={pagePath(page.slug)}>{page.label}</a>
                  </Fragment>
                ))}
              </List.Item>
            ))}
        </List>
      </Section>

      <Section title="Installation" id="installation">
        <Text size="sm" c="dimmed">
          Install the package along with its peer dependencies:
        </Text>
        <PackageInstallBlock
          packages="@kvmb/react-data-grid @mantine/core @mantine/hooks @mantine/dates dayjs"
          optionalPackages="exceljs"
        />

        <Text size="sm" c="dimmed" mt="xs">
          Import the stylesheets once in your app entry. Mantine styles must come before the data grid stylesheet:
        </Text>
        <CodeBlock
          title="src/main.tsx"
          code={`import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import '@kvmb/react-data-grid/styles.css';`}
        />

        <Callout title="Bundled runtime dependencies" tone="info">
          <Code>@tanstack/react-table</Code>, <Code>@tanstack/react-virtual</Code>, <Code>@dnd-kit/*</Code>,{' '}
          <Code>@tabler/icons-react</Code>, and <Code>clsx</Code> are installed automatically. React, Mantine, and dayjs remain peer
          dependencies so your app keeps a single copy of each.
        </Callout>
      </Section>

      <Section title="Requirements" id="requirements">
        <div className="docs-table-wrap">
          <Table striped highlightOnHover verticalSpacing={8} horizontalSpacing="md" fz="sm">
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Package</Table.Th>
                <Table.Th w={220}>Version</Table.Th>
                <Table.Th>Notes</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              <Table.Tr>
                <Table.Td>
                  <Code>react</Code> / <Code>react-dom</Code>
                </Table.Td>
                <Table.Td>19.x</Table.Td>
                <Table.Td>Peer dependency</Table.Td>
              </Table.Tr>
              <Table.Tr>
                <Table.Td>
                  <Code>@mantine/core</Code>, <Code>@mantine/hooks</Code>, <Code>@mantine/dates</Code>
                </Table.Td>
                <Table.Td>8.3.x</Table.Td>
                <Table.Td>Peer dependency</Table.Td>
              </Table.Tr>
              <Table.Tr>
                <Table.Td>
                  <Code>dayjs</Code>
                </Table.Td>
                <Table.Td>1.11+</Table.Td>
                <Table.Td>Used by date filters and editors</Table.Td>
              </Table.Tr>
              <Table.Tr>
                <Table.Td>
                  <Code>exceljs</Code>
                </Table.Td>
                <Table.Td>4.4+</Table.Td>
                <Table.Td>Optional, lazy-loaded for Excel export only</Table.Td>
              </Table.Tr>
              <Table.Tr>
                <Table.Td>
                  <Code>typescript</Code>
                </Table.Td>
                <Table.Td>5.0+ (built with 6.0)</Table.Td>
                <Table.Td>Optional, ships full declaration files</Table.Td>
              </Table.Tr>
            </Table.Tbody>
          </Table>
        </div>
      </Section>

      <Section title="Explore features" id="explore-features">
        <Text size="sm" c="dimmed">
          Jump straight into interactive guides and copy-pasteable examples for every capability:
        </Text>
        <div className="docs-feature-grid">
          {featureCards.map((card) => {
            const Icon = card.icon;
            return (
              <a key={card.slug} href={pagePath(card.slug)} className="docs-card-link">
                <div className="docs-card-icon" aria-hidden="true">
                  <Icon size={17} stroke={1.8} />
                </div>
                <Text size="sm" fw={700}>
                  {card.title}
                </Text>
                <Text size="xs" c="dimmed" style={{ lineHeight: 1.55 }}>
                  {card.description}
                </Text>
              </a>
            );
          })}
        </div>
      </Section>

      <Section title="Feature flags" id="feature-flags">
        <Text size="sm" c="dimmed">
          Every major feature is opt-in with a boolean prop so the default grid stays minimal and predictable:
        </Text>
        <CodeBlock
          title="Example.tsx"
          code={`<DataGrid<Employee>
  data={employees}
  columns={columns}
  getRowId={(row) => row.id}
  enableSorting          // default: true
  enableFiltering        // column filters, search box, filter builder
  enablePagination
  enableRowSelection
  enableColumnResizing
  enableColumnOrdering
  enableColumnPinning
  enableEditing
  enableRowDragging
  enableVirtualization
  enableExport
  height={600}
/>`}
        />
        <List size="sm" spacing={6}>
          <List.Item>
            Always pass <Code>getRowId</Code> when your rows have an id. Selection, editing, and drag-and-drop rely on stable row ids across
            data refreshes.
          </List.Item>
          <List.Item>
            <Code>height</Code> (or <Code>maxHeight</Code>) gives the grid its own scroll area. Sticky headers and row virtualization both
            require it.
          </List.Item>
        </List>
      </Section>
    </Page>
  );
}
