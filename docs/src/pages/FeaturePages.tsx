import { Code, List, Table, Text } from '@mantine/core';
import { Callout, CodeBlock, Demo, Kbd, Page, Section } from '../components/Doc';
import { Guide } from '../guide/Guide';
import { guides } from './guide/overview';

import ColumnsDemo from '../../../examples/demos/ColumnsDemo';
import columnsCode from '../../../examples/demos/ColumnsDemo.tsx?raw';
import SortingDemo from '../../../examples/demos/SortingDemo';
import sortingCode from '../../../examples/demos/SortingDemo.tsx?raw';
import FilteringDemo from '../../../examples/demos/FilteringDemo';
import filteringCode from '../../../examples/demos/FilteringDemo.tsx?raw';
import PaginationDemo from '../../../examples/demos/PaginationDemo';
import paginationCode from '../../../examples/demos/PaginationDemo.tsx?raw';
import EditingDemo from '../../../examples/demos/EditingDemo';
import editingCode from '../../../examples/demos/EditingDemo.tsx?raw';
import VirtualizationDemo from '../../../examples/demos/VirtualizationDemo';
import virtualizationCode from '../../../examples/demos/VirtualizationDemo.tsx?raw';
import SelectionDemo from '../../../examples/demos/SelectionDemo';
import selectionCode from '../../../examples/demos/SelectionDemo.tsx?raw';
import ColumnManagementDemo from '../../../examples/demos/ColumnManagementDemo';
import columnManagementCode from '../../../examples/demos/ColumnManagementDemo.tsx?raw';
import DragDropDemo from '../../../examples/demos/DragDropDemo';
import dragDropCode from '../../../examples/demos/DragDropDemo.tsx?raw';
import ExportDemo from '../../../examples/demos/ExportDemo';
import exportCode from '../../../examples/demos/ExportDemo.tsx?raw';
import ServerSideDemo from '../../../examples/demos/ServerSideDemo';
import serverCode from '../../../examples/demos/ServerSideDemo.tsx?raw';
import serviceCode from '../../../examples/server/employees.service.ts?raw';
import controllerCode from '../../../examples/server/nest-controller.example.ts.txt?raw';
import ThemeDemo from '../../../examples/demos/ThemeDemo';
import themeCode from '../../../examples/demos/ThemeDemo.tsx?raw';
import ExternalToolbarDemo from '../../../examples/demos/ExternalToolbarDemo';
import externalToolbarCode from '../../../examples/demos/ExternalToolbarDemo.tsx?raw';
import SpreadsheetDemo from '../../../examples/demos/SpreadsheetDemo';
import spreadsheetCode from '../../../examples/demos/SpreadsheetDemo.tsx?raw';
import InfiniteScrollDemo from '../../../examples/demos/InfiniteScrollDemo';
import infiniteScrollCode from '../../../examples/demos/InfiniteScrollDemo.tsx?raw';
import PersistenceDemo from '../../../examples/demos/PersistenceDemo';
import persistenceCode from '../../../examples/demos/PersistenceDemo.tsx?raw';
import columnsSharedCode from '../../../examples/columns.tsx?raw';
import dataSharedCode from '../../../examples/data.ts?raw';

const sharedDataTabs = (name: string, code: string) => [
  { name, code },
  { name: 'columns.tsx', code: columnsSharedCode },
  { name: 'data.ts', code: dataSharedCode },
];

export function ColumnsPage() {
  return (
    <Page
      title="Columns"
      intro="Columns are standard TanStack Table column definitions. Grid-specific behaviour is configured through the typed meta object."
    >
      <Guide {...guides.columns}>
        <Section title="Complete example">
          <Demo
            component={ColumnsDemo}
            code={columnsCode}
            title="Column definitions"
            description="Typed accessors, formatting, alignment, pinning, and nested keys."
            files={[
              { name: 'ColumnsDemo.tsx', code: columnsCode },
              { name: 'data.ts', code: dataSharedCode },
            ]}
          />
        </Section>
        <Section title="Column meta reference">
          <div className="docs-table-wrap">
            <Table.ScrollContainer minWidth={680}>
              <Table striped highlightOnHover verticalSpacing={8} horizontalSpacing="md" fz="sm">
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th w={220}>Property</Table.Th>
                    <Table.Th w={260}>Type</Table.Th>
                    <Table.Th>Description</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {[
                    ['align', "'left' | 'center' | 'right'", 'Header/cell alignment (number filters default to right).'],
                    [
                      'filterVariant',
                      "'text' | 'number' | 'percent' | 'date' | 'boolean' | 'select' | 'multiSelect'",
                      'Chooses filter operators and inputs, the default editor and Excel date handling.',
                    ],
                    [
                      'filterOptions / editorOptions',
                      '{ value, label }[]',
                      'Options for select-like filters and editors. Derived from the data when omitted.',
                    ],
                    ['filterPlaceholder', 'string', "Placeholder of the column's filter input."],
                    ['format', '(value, row) => ReactNode', 'Formats values when no cell renderer is given.'],
                    ['cellClassName / cellStyle', 'string | (cell) => …', 'Conditional cell styling.'],
                    [
                      'headerClassName / headerStyle / footerClassName / footerStyle',
                      'string / CSSProperties',
                      'Header and footer cell styling.',
                    ],
                    ['wrap', 'boolean', 'Wrap text in this column (combine with dynamicRowHeight).'],
                    ['editable / editor / validate / setValue / parseValue', '…', 'See Inline editing.'],
                    ['locked', 'boolean', 'The column cannot be hidden or reordered.'],
                    ['pinned', "'left' | 'right'", 'Initial pinning side. defaultColumnPinning and saved state win over it.'],
                    ['collapsible / defaultCollapsed', 'boolean', 'On a column group: adds a collapse button to the group header.'],
                    [
                      'visibleWhen',
                      "'expanded' | 'collapsed' | 'always'",
                      "On a column in a collapsible group: when it is shown. Default 'expanded'; use 'collapsed' for a summary column.",
                    ],
                    ['exportValue / exportHeader / exportable / excelNumberFormat / excel', '…', 'See Export.'],
                  ].map(([k, t, d]) => (
                    <Table.Tr key={k}>
                      <Table.Td>
                        <code>{k}</code>
                      </Table.Td>
                      <Table.Td>
                        <code>{t}</code>
                      </Table.Td>
                      <Table.Td>{d}</Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>
          </div>
          <Text size="sm">
            Standard TanStack options work as usual, including <code>size</code>, <code>minSize</code>, <code>maxSize</code>,{' '}
            <code>enableSorting</code>, <code>enableHiding</code>, <code>enableResizing</code>, <code>enablePinning</code>,{' '}
            <code>enableColumnFilter</code>, <code>enableGlobalFilter</code>, <code>sortingFn</code>, <code>footer</code> and column groups
            (<code>columns: [...]</code>).
          </Text>
          <Text size="sm">
            Nested <code>accessorKey</code>s such as <code>'location.city'</code> are supported. The column id becomes{' '}
            <code>location_city</code>.
          </Text>
        </Section>
      </Guide>
    </Page>
  );
}

export function SortingPage() {
  return (
    <Page title="Sorting" intro="Single and multi-column sorting, controlled or uncontrolled, client- or server-side.">
      <Guide {...guides.sorting}>
        <Section title="Complete example">
          <Demo
            component={SortingDemo}
            code={sortingCode}
            title="Single & multi-column sorting"
            description="Click a header to sort, Shift+click to add a secondary sort."
            files={sharedDataTabs('SortingDemo.tsx', sortingCode)}
          />
        </Section>
        <List size="sm">
          <List.Item>
            Click a header to cycle ascending → descending → unsorted. <Kbd>Shift</Kbd>+click (or <Kbd>Shift</Kbd>+<Kbd>Enter</Kbd>) adds a
            secondary sort.
          </List.Item>
          <List.Item>
            Use <code>defaultSorting</code> for an initial sort, or <code>sorting</code> + <code>onSortingChange</code> to control it.
          </List.Item>
          <List.Item>
            Custom comparators: set <code>sortingFn</code> on a column (a function or a TanStack built-in name).
          </List.Item>
          <List.Item>
            <code>manualSorting</code> turns off local sorting. The state is reported through <code>onSortingChange</code> /{' '}
            <code>onQueryChange</code>.
          </List.Item>
          <List.Item>
            Sort changes are announced to screen readers, and headers expose <code>aria-sort</code>.
          </List.Item>
          <List.Item>
            Reset sorting with <code>apiRef.current.resetSorting()</code>.
          </List.Item>
        </List>
      </Guide>
    </Page>
  );
}

export function FilteringPage() {
  return (
    <Page
      title="Filtering"
      intro="Global search, per-column quick filters, a visual AND/OR filter builder with nested groups, filter chips and saved presets, all driven by one serializable filter model."
    >
      <Guide {...guides.filtering}>
        <Section title="Complete example">
          <Demo
            component={FilteringDemo}
            code={filteringCode}
            title="Advanced filtering & presets"
            description="Search globally, filter inline per column, or open the AND/OR filter builder."
            files={sharedDataTabs('FilteringDemo.tsx', filteringCode)}
          />
        </Section>
        <Section title="The filter model">
          <CodeBlock
            code={`type FilterNode = FilterCondition | FilterGroup;

interface FilterGroup { type: 'group'; id: string; logic: 'and' | 'or'; children: FilterNode[] }
interface FilterCondition {
  type: 'condition';
  id: string;
  field: string;          // column id
  operator: FilterOperator;
  value?: string | number | boolean | null | Array<string | number | boolean | null>;
}`}
          />
          <Text size="sm">
            The model is plain JSON. Dates are stored as <code>YYYY-MM-DD</code> strings and ranges as <code>[min, max]</code> tuples, so
            you can send it to an API or put it in a URL unchanged. Conditions without a usable value are ignored, so half-finished rows in
            the builder never hide data.
          </Text>
        </Section>
        <Section title="Operators">
          <div className="docs-table-wrap">
            <Table striped highlightOnHover verticalSpacing={8} horizontalSpacing="md" fz="sm">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th w={200}>Variant</Table.Th>
                  <Table.Th>Operators</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                <Table.Tr>
                  <Table.Td>text</Table.Td>
                  <Table.Td>contains, notContains, equals, notEquals, startsWith, endsWith</Table.Td>
                </Table.Tr>
                <Table.Tr>
                  <Table.Td>number / percent</Table.Td>
                  <Table.Td>eq, neq, gt, gte, lt, lte, between</Table.Td>
                </Table.Tr>
                <Table.Tr>
                  <Table.Td>date</Table.Td>
                  <Table.Td>on, notOn, before, after, onOrBefore, onOrAfter, dateBetween</Table.Td>
                </Table.Tr>
                <Table.Tr>
                  <Table.Td>date, relative to today</Table.Td>
                  <Table.Td>
                    today, yesterday, last7Days, last30Days, thisMonth, lastMonth, thisQuarter, lastQuarter, yearToDate (no value needed)
                  </Table.Td>
                </Table.Tr>
                <Table.Tr>
                  <Table.Td>boolean</Table.Td>
                  <Table.Td>isTrue, isFalse</Table.Td>
                </Table.Tr>
                <Table.Tr>
                  <Table.Td>select / multiSelect</Table.Td>
                  <Table.Td>in, notIn</Table.Td>
                </Table.Tr>
                <Table.Tr>
                  <Table.Td>all</Table.Td>
                  <Table.Td>isEmpty, isNotEmpty</Table.Td>
                </Table.Tr>
              </Table.Tbody>
            </Table>
          </div>
          <Text size="sm">
            Add custom operators with the <code>filterOperators</code> prop. Each one is a <code>FilterOperatorDefinition</code> with an id,
            a label, the variants it applies to, its input kind and a predicate. Predicates are ordinary functions: no <code>eval</code> or
            dynamic code execution is used anywhere.
          </Text>
        </Section>
        <Section title="Filter row & percent columns">
          <List size="sm">
            <List.Item>
              <code>enableFilterRow</code> (with <code>enableFiltering</code>) shows an input for each column below the header. It edits the
              same condition as the header filter. Set the hint with <code>meta.filterPlaceholder</code>.
            </List.Item>
            <List.Item>
              <code>filterVariant: 'percent'</code> is for columns that hold ratios: <code>0.068</code> is shown as 6.8%, and people filter
              and edit it as 6.8. Conditions in the filter model use percent units as well.
            </List.Item>
            <List.Item>
              <code>showFilterChips={'{false}'}</code> removes the chips from the toolbar.
            </List.Item>
          </List>
        </Section>
        <Section title="Helpers">
          <CodeBlock
            code={`import { applyFilterModel, createOperatorRegistry, createFilterGroup, createFilterCondition } from '@kvmb/react-data-grid';

// Works in Node.js too, e.g. for a simple in-memory API:
const rows = applyFilterModel(data, model, createOperatorRegistry(), (row, field) => row[field]);`}
          />
        </Section>
      </Guide>
    </Page>
  );
}

export function PaginationPage() {
  return (
    <Page title="Pagination" intro="Client-side or server-side pagination with page navigation, a page-size selector and row counts.">
      <Guide {...guides.pagination}>
        <Section title="Complete example">
          <Demo
            component={PaginationDemo}
            code={paginationCode}
            title="Pagination"
            description="Switch pages, change page sizes, and inspect filtered row counts."
            files={sharedDataTabs('PaginationDemo.tsx', paginationCode)}
          />
        </Section>
        <List size="sm">
          <List.Item>
            <code>enablePagination</code> shows the pager. Control it with <code>pagination</code> / <code>onPaginationChange</code>, or set
            initial values with <code>defaultPagination</code>.
          </List.Item>
          <List.Item>
            Server-side: combine <code>manualPagination</code> and <code>rowCount</code> (the server total). Pass only the current page's
            rows as <code>data</code>.
          </List.Item>
          <List.Item>Sorting, filtering and search reset to the first page. If the data shrinks, the page index is clamped.</List.Item>
          <List.Item>
            Pass <code>loading</code> while a page request is in flight. The pager shows a loader and is disabled in manual mode.
          </List.Item>
        </List>
      </Guide>
    </Page>
  );
}

export function EditingPage() {
  return (
    <Page
      title="Editing in the table"
      intro="Cell or full-row editing with built-in Mantine editors, sync and async validation, dirty tracking and optimistic updates with rollback."
    >
      <Guide {...guides.editing}>
        <Section title="Complete example">
          <Demo
            component={EditingDemo}
            code={editingCode}
            title="Inline editing"
            description="Double-click a cell to edit with validation and optimistic rollback."
            files={sharedDataTabs('EditingDemo.tsx', editingCode)}
          />
        </Section>
        <Section title="API">
          <CodeBlock
            code={`<DataGrid
  data={data}
  columns={columns}
  enableEditing
  editMode="cell"                 // or "row" (adds Save / Cancel actions)
  editTrigger="doubleClick"       // "click" | "manual"
  isRowEditable={(row) => !row.archived}
  validateRow={async (row) => (await api.isUnique(row.email) ? null : { email: 'Already taken' })}
  onRowUpdate={async (updatedRow, { rowId, originalRow, changes }) => {
    const saved = await api.update(updatedRow); // throw to roll back
    return saved;                               // optional: canonical server row
  }}
  onEditError={(error, row) => notifications.show({ message: String(error) })}
/>`}
          />
          <div className="docs-table-wrap">
            <Table striped highlightOnHover verticalSpacing={8} horizontalSpacing="md" fz="sm">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th w={180}>Area</Table.Th>
                  <Table.Th>Details</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                <Table.Tr>
                  <Table.Td>Built-in editors</Table.Td>
                  <Table.Td>
                    <code>text</code>, <code>number</code>, <code>select</code>, <code>multiSelect</code>, <code>checkbox</code>,{' '}
                    <code>date</code>, <code>datetime</code>. The default is derived from <code>filterVariant</code>.
                  </Table.Td>
                </Table.Tr>
                <Table.Tr>
                  <Table.Td>Custom editors</Table.Td>
                  <Table.Td>
                    <code>meta.editor: MyEditor</code> receives <code>CellEditorProps</code> (<code>value</code>, <code>onChange</code>,{' '}
                    <code>onCommit</code>, <code>onCancel</code>, <code>error</code>, <code>pending</code>, …).
                  </Table.Td>
                </Table.Tr>
                <Table.Tr>
                  <Table.Td>Validation</Table.Td>
                  <Table.Td>
                    <code>meta.validate(value, row)</code> (sync or async, returns a message or null) and the grid-level{' '}
                    <code>validateRow</code>.
                  </Table.Td>
                </Table.Tr>
                <Table.Tr>
                  <Table.Td>Writing values</Table.Td>
                  <Table.Td>
                    <code>accessorKey</code> columns, including nested paths, are written immutably. <code>accessorFn</code> columns need{' '}
                    <code>meta.setValue</code>, otherwise they are read-only.
                  </Table.Td>
                </Table.Tr>
                <Table.Tr>
                  <Table.Td>Keyboard</Table.Td>
                  <Table.Td>
                    <Kbd>Enter</Kbd>/<Kbd>F2</Kbd> or typing starts editing; <Kbd>Enter</Kbd> commits; <Kbd>Esc</Kbd> cancels;{' '}
                    <Kbd>Tab</Kbd>/<Kbd>Shift+Tab</Kbd> commit and move (cell mode). Clicking outside commits.
                  </Table.Td>
                </Table.Tr>
                <Table.Tr>
                  <Table.Td>Programmatic</Table.Td>
                  <Table.Td>
                    <code>apiRef.current.startEditing(rowId, columnId?)</code>, <code>commitEditing()</code>, <code>cancelEditing()</code>.
                  </Table.Td>
                </Table.Tr>
              </Table.Tbody>
            </Table>
          </div>
        </Section>
        <Section title="Saving, failures and stale data">
          <List size="sm">
            <List.Item>
              <b>Optimistic (default):</b> the edited value shows immediately and the cell displays a saving indicator. If{' '}
              <code>onRowUpdate</code> rejects, the row rolls back and shows an error icon with the message.
            </List.Item>
            <List.Item>
              <b>Pessimistic</b> (<code>optimisticUpdates=&#123;false&#125;</code>): the editor stays open and disabled until the promise
              resolves. On failure the error is shown and the draft is kept, so the user can retry or cancel.
            </List.Item>
            <List.Item>
              The <code>data</code> prop is always the source of truth. Optimistic overrides are dropped as soon as new data arrives, so
              update your state with the saved row (as in the demo).
            </List.Item>
            <List.Item>
              If the data changes while a row is being edited, the draft is kept and applied to the latest version of the row when it is
              committed. If the row disappears, the edit is discarded.
            </List.Item>
            <List.Item>
              Optimistic overrides apply to top-level rows. For tree data (<code>getSubRows</code>), update <code>data</code> in{' '}
              <code>onRowUpdate</code>.
            </List.Item>
          </List>
        </Section>
      </Guide>
    </Page>
  );
}

export function VirtualizationPage() {
  return (
    <Page title="Virtualization" intro="Row virtualization with TanStack Virtual keeps the DOM small, even with 100,000 rows.">
      <Guide {...guides.virtualization}>
        <Section title="Complete example">
          <Demo
            component={VirtualizationDemo}
            code={virtualizationCode}
            title="Virtualized 100k rows"
            description="Scroll smoothly while keeping only visible rows in the DOM."
            files={sharedDataTabs('VirtualizationDemo.tsx', virtualizationCode)}
          />
        </Section>
        <List size="sm">
          <List.Item>
            Set <code>enableVirtualization</code> and a <code>height</code> or <code>maxHeight</code>. Only visible rows plus{' '}
            <code>overscan</code> (default 8) are rendered.
          </List.Item>
          <List.Item>
            Rows have a fixed height (<code>rowHeight</code>, which defaults to the density). Use <code>dynamicRowHeight</code> or{' '}
            <code>wrapText</code> to measure each row instead.
          </List.Item>
          <List.Item>
            Selection, editing, keyboard navigation (rows scroll into view), sticky headers and pinned columns all work with virtualization.
          </List.Item>
          <List.Item>
            Rows are memoized, so a row re-renders only when its data, selection, focus, edit state or the column layout changes.
          </List.Item>
          <List.Item>
            Restore a scroll position with <code>apiRef.current.scrollToRow(index)</code>.
          </List.Item>
        </List>
        <Text size="sm" c="dimmed">
          See the README for measured benchmark numbers (<code>npm run bench</code>).
        </Text>
      </Guide>
    </Page>
  );
}

export function ExternalToolbarPage() {
  return (
    <Page
      title="External toolbar & status bar"
      intro="Render the search box, filter chips and the other toolbar controls anywhere on the page, and keep the table card clean."
    >
      <Guide {...guides.externalToolbar}>
        <Section title="Complete example">
          <Demo
            component={ExternalToolbarDemo}
            code={externalToolbarCode}
            title="Composed external toolbar"
            description="Place search, filter chips, and controls anywhere using DataGridRoot + DataGridView."
            fileName="ExternalToolbarDemo.tsx"
          />
        </Section>
        <Section title="How it works">
          <List size="sm">
            <List.Item>
              <code>DataGridRoot</code> owns the grid state and takes every <code>DataGrid</code> prop. <code>DataGridView</code> renders
              only the table: header, rows, footer, status bar and pagination, never a toolbar.
            </List.Item>
            <List.Item>
              <code>GlobalSearch</code>, <code>FilterBuilderButton</code>, <code>FilterChips</code>, <code>ColumnManager</code>,{' '}
              <code>DensityMenu</code>, <code>ExportMenu</code> and <code>SelectionBar</code> work anywhere under the root: next to the page
              title, in a portal or inside a Mantine Popover. So does <code>useDataGridContext()</code> in your own controls.
            </List.Item>
            <List.Item>
              <code>{'<DataGrid>'}</code> is unchanged: it is <code>DataGridRoot</code> + the built-in toolbar + <code>DataGridView</code>.
            </List.Item>
            <List.Item>
              <code>{'<FilterChips includeSearch />'}</code> adds a removable chip for the search text. "Clear all filters" clears the
              search and every condition, and the component renders nothing while nothing is active.
            </List.Item>
          </List>
          <CodeBlock
            code={`<DataGridRoot data={rows} columns={columns} enableFiltering enableVirtualization height={420}>
  <PageHeader>
    <GlobalSearch />
  </PageHeader>
  <Toolbar>
    <FilterChips includeSearch />
    <FilterBuilderButton />
  </Toolbar>
  <DataGridView statusBar />
</DataGridRoot>`}
          />
        </Section>
        <Section title="Status bar">
          <List size="sm">
            <List.Item>
              <code>statusBar</code> is off by default and exists on <code>DataGrid</code>, <code>DataGridRoot</code> and{' '}
              <code>DataGridView</code> (the view prop wins).
            </List.Item>
            <List.Item>
              <code>true</code> shows the default texts: <code>labels.statusScrollHint</code> ("Scroll for more rows", only when
              virtualized) on the left and <code>labels.statusRows(n)</code> ("Showing 10,000 rows") on the right.
            </List.Item>
            <List.Item>
              <code>{'{ left, right }'}</code> overrides either side (<code>null</code> hides it); a function{' '}
              <code>{'({ totalRows, filteredRows, visibleRows, isVirtualized }) => node'}</code> renders the whole bar.
            </List.Item>
            <List.Item>
              The bar sits below the scroll area inside the card, so it never changes the virtualized height. Style it with the{' '}
              <code>statusBar</code> styles name or the <code>--dg-*</code> variables.
            </List.Item>
          </List>
        </Section>
      </Guide>
    </Page>
  );
}

export function SelectionPage() {
  return (
    <Page title="Selecting rows" intro="Checkbox or radio selection with bulk actions, per-row rules and stable row ids.">
      <Guide {...guides.selection}>
        <Section title="Complete example">
          <Demo
            component={SelectionDemo}
            code={selectionCode}
            title="Row selection & bulk actions"
            description="Use Shift+click for ranges and toggle bulk toolbar actions."
            files={sharedDataTabs('SelectionDemo.tsx', selectionCode)}
          />
        </Section>
        <List size="sm">
          <List.Item>
            <code>enableRowSelection</code> takes <code>true</code> or <code>(row) =&gt; boolean</code> to disable individual rows. Use{' '}
            <code>selectionMode="single"</code> for radios.
          </List.Item>
          <List.Item>
            The header checkbox selects every row on the current page (or every filtered row when pagination is off). A "Select all N rows"
            link then extends the selection to all filtered rows.
          </List.Item>
          <List.Item>
            <code>selectOnRowClick</code> toggles a row when it is clicked; <Kbd>Space</Kbd> toggles the focused row and <Kbd>Ctrl/⌘+A</Kbd>{' '}
            selects all.
          </List.Item>
          <List.Item>
            <code>renderBulkActions</code> renders actions in the toolbar while rows are selected.
          </List.Item>
          <List.Item>
            <Kbd>Shift</Kbd>+click a second checkbox to select every row in between.
          </List.Item>
          <List.Item>
            <code>selectAllScope</code> decides what the header checkbox selects: <code>'page'</code>, <code>'filtered'</code> or{' '}
            <code>'all'</code>. <code>showSelectAll={'{false}'}</code> removes that checkbox and{' '}
            <code>showSelectionColumn={'{false}'}</code> the whole column.
          </List.Item>
        </List>
        <Callout title="Selection with paginated or server data" tone="info">
          Selection is stored as <Code>{'{ [rowId]: true }'}</Code>, so it survives sorting, filtering, and page changes as long as row ids
          are stable (use <Code>getRowId</Code>). In server mode, ids of rows on other pages stay selected, but{' '}
          <Code>getSelectedRows()</Code> can only return rows that are currently loaded. Keep your own id-to-row map if you need the full
          objects. &ldquo;Select all filtered&rdquo; only covers loaded rows; use your API to act on all rows matching a query.
        </Callout>
      </Guide>
    </Page>
  );
}

export function ColumnManagementPage() {
  return (
    <Page title="All column tools together" intro="Visibility, resizing, reordering, pinning, locking and saved layouts.">
      <Guide {...guides.columnManagement}>
        <Section title="Complete example">
          <Demo
            component={ColumnManagementDemo}
            code={columnManagementCode}
            title="Column management"
            description="Resize, reorder, pin left/right, lock, and hide columns."
            files={sharedDataTabs('ColumnManagementDemo.tsx', columnManagementCode)}
          />
        </Section>
        <List size="sm">
          <List.Item>
            <b>Visibility:</b> the toolbar "Columns" panel (show/hide all, reset) and the column menu's "Hide column".
          </List.Item>
          <List.Item>
            <b>Resizing</b> (<code>enableColumnResizing</code>): drag the header edge, double-click it to reset, or press <Kbd>Alt</Kbd>+
            <Kbd>←</Kbd>/<Kbd>→</Kbd> on a focused header. <code>minSize</code>/<code>maxSize</code> are respected.
          </List.Item>
          <List.Item>
            <b>Reordering</b> (<code>enableColumnOrdering</code>): drag header handles or reorder in the Columns panel. Both work with
            pointer and keyboard.
          </List.Item>
          <List.Item>
            <b>Pinning</b> (<code>enableColumnPinning</code>): pin left or right from the column menu. Pinned columns are sticky while
            scrolling horizontally.
          </List.Item>
          <List.Item>
            <b>Locking:</b> <code>meta.locked</code> columns cannot be hidden or moved.
          </List.Item>
          <List.Item>
            <b>Layouts:</b> <code>getColumnLayout()</code>, <code>setColumnLayout()</code> and <code>resetColumnLayout()</code> on the API,
            or automatic persistence with <code>persistState</code>.
          </List.Item>
          <List.Item>
            <code>layoutMode="fill"</code> (default) stretches unpinned columns to fill the width; <code>"fixed"</code> uses exact sizes.
          </List.Item>
        </List>
      </Guide>
    </Page>
  );
}

export function SpreadsheetPage() {
  return (
    <Page
      title="Spreadsheet tools"
      intro="Cell ranges with copy, a right-click menu, a filter row, full screen, a docked column panel, collapsible column groups, row menus and links. Each one is off until you turn it on."
    >
      <Guide {...guides.spreadsheet}>
        <Section title="Complete example">
          <Demo
            component={SpreadsheetDemo}
            code={spreadsheetCode}
            title="Spreadsheet tools"
            description="Drag cell ranges, right-click for the context menu, or toggle fullscreen."
            fileName="SpreadsheetDemo.tsx"
          />
        </Section>
        <List size="sm">
          <List.Item>
            <b>Cell ranges</b> (<code>enableCellSelection</code>): drag over cells, <Kbd>Shift</Kbd>+click or <Kbd>Shift</Kbd>+arrows to
            extend, <Kbd>Ctrl/⌘</Kbd>+click to add a range, <Kbd>Ctrl/⌘+C</Kbd> to copy, <Kbd>Esc</Kbd> to clear. Read them with{' '}
            <code>onCellSelectionChange</code> or <code>getSelectedCells()</code>.
          </List.Item>
          <List.Item>
            <b>Context menu</b> (<code>enableContextMenu</code>): filter by value, copy, clear filters, reset columns and export.{' '}
            <code>contextMenuItems</code> replaces the entries and receives <code>builtIn</code> and <code>defaultItems</code> to build on.
          </List.Item>
          <List.Item>
            <b>Full screen</b> (<code>enableFullscreen</code>): a toolbar button, <code>setFullscreen()</code> on the API and{' '}
            <code>onFullscreenChange</code>. <Kbd>Esc</Kbd> leaves it.
          </List.Item>
          <List.Item>
            <b>Column panel:</b> <code>columnManager=&#123;&#123; variant: 'panel', position: 'right' &#125;&#125;</code> docks the column
            list beside the rows, with a search box and a checkbox for each column group.
          </List.Item>
          <List.Item>
            <b>Collapsible groups:</b> set <code>meta.collapsible</code> on a column group and <code>meta.visibleWhen</code> on its columns.
            Control the state with <code>collapsedColumnGroups</code> or the API.
          </List.Item>
          <List.Item>
            <b>Row menu:</b> <code>rowActions</code> adds a "⋯" menu to each row. <code>isHidden</code> and <code>isDisabled</code> decide
            per row.
          </List.Item>
          <List.Item>
            <b>Links:</b> <code>createLinkColumn()</code> builds a link column; <code>LinkCell</code> is the cell on its own.
          </List.Item>
          <List.Item>
            <b>Editing:</b> <code>editor: 'textarea'</code> (<Kbd>Shift+Enter</Kbd> for a new line) and <code>moveDownOnEnter</code>.
          </List.Item>
        </List>
        <Section title="Custom context menu">
          <CodeBlock
            code={`<DataGrid
  enableContextMenu
  contextMenuItems={({ row, builtIn, defaultItems }) => [
    { label: 'Open order', onClick: () => open(row.original.id) },
    'divider',
    ...defaultItems,           // or pick some: builtIn.copyCells, builtIn.exportExcel, …
  ]}
/>`}
          />
        </Section>
        <Section title="Numbers and dates by locale">
          <CodeBlock
            code={`import { formatCurrency, formatDate, formatNumber, formatPercent } from '@kvmb/react-data-grid';

formatNumber(1234567, 'en-IN');            // 12,34,567
formatCurrency(1500, 'INR', 'en-IN');      // ₹1,500.00
formatPercent(0.068, 'en-US');             // 6.8%
formatDate('2024-03-05', 'en-GB');         // 05/03/2024

// Or set it once for cells, footers and labels:
<DataGrid locale="en-IN" … />`}
          />
        </Section>
        <Section title="Load more while scrolling, with an open row">
          <Demo
            component={InfiniteScrollDemo}
            code={infiniteScrollCode}
            title="Infinite scroll & active row"
            description="Load pages as you scroll with arrow-key row navigation."
            files={sharedDataTabs('InfiniteScrollDemo.tsx', infiniteScrollCode)}
          />
          <List size="sm">
            <List.Item>
              <code>onLoadMore</code> is called once per page when the end comes within <code>loadMoreThreshold</code> px. Set{' '}
              <code>hasMore</code> and <code>loadingMore</code>, give the grid a <code>height</code> or <code>maxHeight</code>, and leave
              pagination off.
            </List.Item>
            <List.Item>
              <code>activeRowId</code> highlights the open row and scrolls to it. With <code>enableRowNavigation</code> the arrow keys move
              by row, and <code>onActiveRowChange</code> fires while a row is open. It turns cell ranges off.
            </List.Item>
          </List>
        </Section>
      </Guide>
    </Page>
  );
}

export function DragDropPage() {
  return (
    <Page title="Dragging rows" intro="Row and column reordering with dnd-kit, including keyboard drag and drop.">
      <Guide {...guides.dragDrop}>
        <Section title="Complete example">
          <Demo
            component={DragDropDemo}
            code={dragDropCode}
            title="Row drag & drop"
            description="Drag row handles with mouse or keyboard (Space, Arrows, Space)."
            files={sharedDataTabs('DragDropDemo.tsx', dragDropCode)}
          />
        </Section>
        <List size="sm">
          <List.Item>
            Rows: set <code>enableRowDragging</code> and handle{' '}
            <code>onRowReorder(&#123; rowId, fromIndex, toIndex, reorderedData &#125;)</code>. The grid never changes your data itself.
          </List.Item>
          <List.Item>
            Use <code>canDragRow</code> to restrict which rows can be dragged. Dragging is turned off while the grid is sorted or editing,
            because the visual order then differs from the data order.
          </List.Item>
          <List.Item>Drags only start from the handle, so clicks used for selection or editing never start a drag.</List.Item>
          <List.Item>
            Keyboard: focus a handle, press <Kbd>Space</Kbd> to pick it up, move it with the arrow keys, press <Kbd>Space</Kbd> to drop or{' '}
            <Kbd>Esc</Kbd> to cancel. Screen readers hear the dnd-kit announcements.
          </List.Item>
          <List.Item>
            The list auto-scrolls while you drag. With virtualization, rows can only be dropped onto rows that are currently rendered.
          </List.Item>
        </List>
      </Guide>
    </Page>
  );
}

export function ExportPage() {
  return (
    <Page
      title="CSV & Excel export"
      intro="Lightweight CSV export in the core, and an Excel (.xlsx) exporter in a separate entry point that loads ExcelJS on demand."
    >
      <Guide {...guides.export}>
        <Section title="Complete example">
          <Demo
            component={ExportDemo}
            code={exportCode}
            title="CSV & Excel export"
            description="Download filtered, selected, or all rows as CSV or styled .xlsx."
            files={sharedDataTabs('ExportDemo.tsx', exportCode)}
          />
        </Section>
        <Section title="CSV">
          <CodeBlock
            code={`import { exportToCsv } from '@kvmb/react-data-grid'; // or apiRef.current.exportCsv(options)

exportToCsv(api.table, {
  rows: 'filtered',      // 'all' | 'filtered' | 'selected' | 'page'
  columns: 'visible',    // 'visible' | 'all' | ['name', 'salary']
  filename: 'people.csv',
  delimiter: ',',
  bom: true,             // UTF-8 BOM so Excel detects the encoding
  escapeFormulas: true,  // neutralises =, +, -, @ formula injection
  getHeader: (column) => column.id.toUpperCase(),
});`}
          />
        </Section>
        <Section title="Excel">
          <CodeBlock
            code={`import { exportToExcel } from '@kvmb/react-data-grid/export';

await exportToExcel(api.table, {
  filename: 'report.xlsx',
  sheetName: 'People',
  headerStyle: { bold: true, fillColor: '#228BE6', fontColor: '#FFFFFF' },
  columnWidths: 'grid',   // from the grid's column sizes; or 'auto' / { [columnId]: width }
  dateFormat: 'yyyy-mm-dd',
  autoFilter: true,
  onProgress: ({ phase, progress }) => setProgress(progress),
});`}
          />
          <List size="sm">
            <List.Item>
              <code>exceljs</code> is an optional peer dependency, loaded with a dynamic <code>import()</code> the first time you export. It
              is not part of the core bundle.
            </List.Item>
            <List.Item>
              Per-column options: <code>meta.excelNumberFormat</code>, <code>meta.exportValue</code>, <code>meta.exportHeader</code>,{' '}
              <code>meta.exportable: false</code>. Date-variant columns become real Excel dates.
            </List.Item>
            <List.Item>
              Multiple sheets: pass <code>sheets</code> with grid sheets (<code>&#123; name, rows, columns &#125;</code>) and raw sheets (
              <code>&#123; name, columns, data &#125;</code>).
            </List.Item>
            <List.Item>
              <code>title</code> adds lines above the header and <code>groupHeaders: true</code> writes column groups as merged header cells
              (CSV: <code>Group / Column</code>).
            </List.Item>
            <List.Item>
              <code>meta.excel</code> styles a column: <code>width</code>, <code>align</code>, <code>wrapText</code>,{' '}
              <code>headerFillColor</code>, <code>headerFontColor</code>, and <code>footer</code> formulas such as{' '}
              <code>[&#123; label: 'Total', formula: 'sum' &#125;]</code>.
            </List.Item>
            <List.Item>
              <code>exportOptions</code> on the grid sets the file name and options for exports from the toolbar and context menu.
            </List.Item>
          </List>
        </Section>
        <Callout title="Server-side data" tone="warning">
          Exports only include rows that are loaded in the grid. To export a full server-side dataset, fetch it first or use a dedicated
          export endpoint on your server.
        </Callout>
      </Guide>
    </Page>
  );
}

export function ServerSidePage() {
  return (
    <Page
      title="Server-side data"
      intro="Manual pagination, sorting and filtering for REST, GraphQL or NestJS backends, with no fetch library required."
    >
      <Guide {...guides.serverSide}>
        <Section title="Complete example">
          <Demo
            component={ServerSideDemo}
            code={serverCode}
            title="Server-side query demo"
            description="Simulated API with debounced search, pagination, sorting, and cancellation."
            files={sharedDataTabs('ServerSideDemo.tsx', serverCode)}
          />
        </Section>
        <List size="sm">
          <List.Item>
            Turn on <code>manualPagination</code>, <code>manualSorting</code> and <code>manualFiltering</code>, pass <code>rowCount</code>,
            and fetch in <code>onQueryChange</code>. It fires on mount and on every change; search is debounced with{' '}
            <code>globalFilterDebounce</code>.
          </List.Item>
          <List.Item>
            <code>toServerQuery(query)</code> and <code>toSearchParams(query)</code> turn the query into{' '}
            <code>page/pageSize/offset/limit/sort/filter/search</code>.
          </List.Item>
          <List.Item>
            Request cancellation is up to your app. The demo uses an <code>AbortController</code> so only the latest response is applied.
          </List.Item>
          <List.Item>
            Show <code>loading</code> and <code>error</code> (with <code>onRetry</code>) while requests run.
          </List.Item>
        </List>
        <Section title="NestJS-style service (used by the demo)">
          <CodeBlock code={serviceCode} />
        </Section>
        <Section title="NestJS controller">
          <CodeBlock code={controllerCode} />
        </Section>
        <Section title="GraphQL">
          <CodeBlock
            code={`onQueryChange={(q) => {
  const { page, pageSize, sort, filter, search } = toServerQuery(q);
  client.query({ query: EMPLOYEES, variables: { page, pageSize, sort, filter, search } });
}}`}
          />
        </Section>
      </Guide>
    </Page>
  );
}

export function ThemingPage() {
  return (
    <Page
      title="Mantine themes"
      intro="The grid uses only Mantine CSS variables, so color scheme, primary color, fonts, radius and spacing come from your theme and update live."
    >
      <Guide {...guides.theming}>
        <Section title="Complete example">
          <Demo
            component={ThemeDemo}
            code={themeCode}
            title="Dynamic Mantine theme playground"
            description="Switch primary colors, font family, radius, and density live."
            files={sharedDataTabs('ThemeDemo.tsx', themeCode)}
          />
        </Section>
        <Section title="Customisation layers">
          <List size="sm">
            <List.Item>
              <b>Theme:</b> wrap your app in <code>MantineProvider</code>. Light and dark modes, primary color, radius, font family and
              spacing all apply automatically.
            </List.Item>
            <List.Item>
              <b>Theme defaults:</b> <code>theme.components.DataGrid = &#123; defaultProps, classNames, styles &#125;</code>.
            </List.Item>
            <List.Item>
              <b>Styles API:</b> the <code>classNames</code> and <code>styles</code> props target{' '}
              <code>
                root, toolbar, scrollArea, table, header, headerRow, headerCell, filterRow, body, row, cell, footer, footerCell, pagination,
                emptyState, errorState
              </code>
              . Static classes such as <code>mantine-DataGrid-cell</code> are added too.
            </List.Item>
            <List.Item>
              <b>Density:</b> <code>density="compact" | "standard" | "comfortable"</code> (users can switch it from the toolbar).
            </List.Item>
            <List.Item>
              <b>CSS variables:</b> override any of the variables below on <code>.mdg-root</code> or through <code>styles.root</code>.
            </List.Item>
          </List>
          <CodeBlock
            language="css"
            code={`.my-grid {
  --dg-header-bg: var(--mantine-color-indigo-light);
  --dg-border-color: var(--mantine-color-gray-3);
  --dg-hover-bg: var(--mantine-color-yellow-light);
  --dg-selected-bg: var(--mantine-color-teal-light);
  --dg-cell-selected-bg: var(--mantine-color-blue-light);
  --dg-active-row-bg: var(--mantine-color-blue-light);
  --dg-active-row-color: var(--mantine-color-blue-filled);
  --dg-striped-bg: rgba(0, 0, 0, 0.03);
  --dg-focus-ring: var(--mantine-color-orange-filled);
  --dg-editing-ring: var(--mantine-color-violet-filled);
  --dg-dirty-color: var(--mantine-color-yellow-filled);
  --dg-error-color: var(--mantine-color-red-filled);
  --dg-radius: var(--mantine-radius-lg);
  --dg-font-size: var(--mantine-font-size-sm);
  --dg-cell-px: var(--mantine-spacing-md);
}`}
          />
        </Section>
      </Guide>
    </Page>
  );
}

export function PersistencePage() {
  return (
    <Page title="State persistence" intro="Save and restore grid state in localStorage, sessionStorage or your own storage.">
      <Guide {...guides.persistence}>
        <Section title="Complete example">
          <Demo
            component={PersistenceDemo}
            code={persistenceCode}
            title="State persistence"
            description="Changes to sorting, columns, and density persist across reloads."
            files={sharedDataTabs('PersistenceDemo.tsx', persistenceCode)}
          />
        </Section>
        <CodeBlock
          code={`persistState={{
  key: 'orders-grid',                 // unique per grid
  storage: 'local',                   // 'session' | { getItem, setItem, removeItem }
  include: ['sorting', 'columnVisibility', 'columnOrder', 'columnSizing', 'columnPinning', 'density', 'filterPresets'],
  version: 2,                         // bump to discard incompatible saved state
}}`}
        />
        <Text size="sm">
          Persisted values take precedence over <code>default*</code> props. Controlled props always win. Storage errors (quota exceeded,
          private mode) are ignored, because persistence is best-effort.
        </Text>
      </Guide>
    </Page>
  );
}

export function AccessibilityPage() {
  return (
    <Page title="Accessibility" intro="The grid follows the WAI-ARIA grid and treegrid patterns.">
      <Guide {...guides.accessibility}>
        <Section title="Keyboard">
          <div className="docs-table-wrap">
            <Table striped highlightOnHover verticalSpacing={8} horizontalSpacing="md" fz="sm">
              <Table.Thead>
                <Table.Tr>
                  <Table.Th w={260}>Shortcut</Table.Th>
                  <Table.Th>Action</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {[
                  ['Tab', 'Moves focus into the grid (one tab stop, roving tabindex)'],
                  ['← → ↑ ↓', 'Move between cells, including the header row'],
                  ['Home / End', 'First / last cell in the row'],
                  ['Ctrl+Home / Ctrl+End', 'First / last cell in the grid'],
                  ['Page Up / Page Down', 'Move by one viewport of rows'],
                  ['Enter / Space on header', 'Sort (Shift adds to a multi-sort)'],
                  ['Alt+↓ on header', 'Open the column menu'],
                  ['Alt+← / Alt+→ on header', 'Resize the column'],
                  ['Enter / F2 / typing', 'Edit the cell'],
                  ['Esc', 'Cancel editing'],
                  ['Space', 'Toggle row selection; on tree rows, expand/collapse'],
                  ['Ctrl/⌘+A', 'Select all rows, or all cells with enableCellSelection'],
                  ['Shift+arrows', 'Extend the cell range (enableCellSelection)'],
                  ['Ctrl/⌘+C', 'Copy the selected cells, or the row with enableRowNavigation'],
                  ['Menu key / Shift+F10', 'Open the cell menu (enableContextMenu)'],
                  ['Enter on a row', 'Open the row (enableRowNavigation with onActiveRowChange)'],
                  ['Esc in full screen', 'Leave full screen'],
                  ['Space, arrows, Space on drag handle', 'Keyboard drag and drop'],
                ].map(([k, d]) => (
                  <Table.Tr key={k}>
                    <Table.Td>
                      <Kbd>{k}</Kbd>
                    </Table.Td>
                    <Table.Td>{d}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </div>
        </Section>
        <Section title="Semantics">
          <List size="sm">
            <List.Item>
              The grid uses <code>role="grid"</code> (<code>treegrid</code> for tree data) with <code>aria-rowcount</code>,{' '}
              <code>aria-colcount</code>, <code>aria-rowindex</code> and <code>aria-colindex</code>. Indices stay correct under pagination
              and virtualization.
            </List.Item>
            <List.Item>
              Headers expose <code>aria-sort</code>, rows expose <code>aria-selected</code>, and tree rows expose <code>aria-expanded</code>{' '}
              and <code>aria-level</code>. The grid sets <code>aria-busy</code> while loading.
            </List.Item>
            <List.Item>Sort changes and filtered row counts are announced in a polite live region.</List.Item>
            <List.Item>
              Every control (checkboxes, menus, filter chips, drag handles, resizers) has an accessible name. Focus indicators use{' '}
              <code>--dg-focus-ring</code>.
            </List.Item>
            <List.Item>
              Transitions are turned off under <code>prefers-reduced-motion</code>.
            </List.Item>
            <List.Item>
              Pass an <code>aria-label</code> or <code>aria-labelledby</code> to name each grid.
            </List.Item>
          </List>
          <Text size="sm">
            Automated axe-core checks run in unit tests (jsdom) and in Chromium end-to-end tests in light and dark mode.
          </Text>
        </Section>
      </Guide>
    </Page>
  );
}
