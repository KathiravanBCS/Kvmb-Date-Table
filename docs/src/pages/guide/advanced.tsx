import { Badge, Button, Card, Group, Progress, Text } from '@mantine/core';
import type { RowSelectionState, SortingState } from '@tanstack/react-table';
import {
  DataGrid,
  formatPercent,
  toServerQuery,
  type BulkActionsContext,
  type CardViewContext,
  type DataGridApi,
  type DataGridQuery,
  type RollupResult,
} from '@kvmb/react-data-grid';
import { badgeCell, column, pick, usd } from '../../guide/columns';
import { raw, toCode, type Spec } from '../../guide/code';
import { manyPeople, people, type Person } from '../../guide/data';
import { guidePage } from '../../guide/Guide';
import { Playground, choice, slider, textInput, toggle } from '../../guide/Playground';

const noToolbar = { enableToolbar: false };
const allPeople = raw(manyPeople, 'manyPeople');
const saveSetup =
  'const [rows, setRows] = useState(manyPeople);\nconst save = (updated: Person) => setRows((rows) => rows.map((r) => (r.id === updated.id ? updated : r)));';

/* ---------- Data from a server ---------- */

interface LoadState {
  rows: Person[];
  loading: boolean;
  error?: string;
}

export const asyncData = guidePage({
  slug: 'async-data',
  label: 'Loading data from an API',
  description: 'Fetch rows from your server and show loading and error states on the way.',
  keywords: ['fetch', 'api', 'useEffect', 'async', 'loading', 'tanstack query', 'react query', 'retry'],
  what: [
    'The table does not fetch anything itself. You load the rows with the tool you like and pass three things: `data`, `loading` and `error`.',
    'This page loads **all** rows once. The table then sorts and filters them in the browser. That is the simplest setup and works well for a few thousand rows.',
  ],
  examples: [
    {
      title: 'Watch a request',
      steps: ['Press **Load people**.', 'Turn on the failure and load again. Then turn it off and press Retry in the table.'],
      play: (
        <Playground
          title="Loading rows"
          initialState={{ rows: [], loading: false } as LoadState}
          controls={{
            seconds: slider('Answer takes (seconds)', [0.5, 4, 0.5], 1.5, 'Imitates a slow connection.', { prop: null }),
            fail: toggle('Request fails', false, 'The next request ends with an error.', { prop: null }),
          }}
          columns={pick('name', 'role', 'city')}
          data={(_v, { state }) => raw(state.rows, 'rows')}
          setup={() => `const [rows, setRows] = useState<Person[]>([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState<string>();

const load = async () => {
  setLoading(true);
  setError(undefined);
  try {
    const response = await fetch('/api/people');
    if (!response.ok) throw new Error('The server did not answer');
    setRows(await response.json());
  } catch (problem) {
    setError((problem as Error).message);
  } finally {
    setLoading(false);
  }
};`}
          above={({ setState }, { seconds, fail }) => (
            <Button size="xs" variant="default" onClick={() => fakeLoad(setState, seconds, fail)}>
              Load people
            </Button>
          )}
          aboveCode={() => '<Button onClick={load}>Load people</Button>'}
          props={({ seconds, fail }, { state, setState }) => ({
            ...noToolbar,
            loading: raw(state.loading, 'loading'),
            error: raw(state.error, 'error'),
            onRetry: raw(() => fakeLoad(setState, seconds, fail), 'load'),
          })}
        />
      ),
    },
    {
      title: 'Load when the page opens',
      text: 'Start the request in `useEffect`. The `active` flag ignores an answer that arrives after the person has left the page.',
      code: `useEffect(() => {
  let active = true;
  fetchPeople().then((people) => {
    if (active) setRows(people);
  });
  return () => {
    active = false;
  };
}, []);`,
    },
    {
      title: 'With a query library',
      text: 'Libraries such as TanStack Query already track loading and errors. Pass their values on.',
      code: `const { data = EMPTY, isFetching, error, refetch } = useQuery({ queryKey: ['people'], queryFn: fetchPeople });

return <DataGrid data={data} columns={columns} loading={isFetching} error={error} onRetry={refetch} />;

// Outside the component, so that the empty list is always the same one:
const EMPTY: Person[] = [];`,
    },
  ],
  props: [
    ['data', 'TData[]', '', 'The rows. Start with an empty list.'],
    ['loading', 'boolean', 'false', 'True while the request runs.'],
    ['error', 'ReactNode | Error', '', 'Problem to show.'],
    ['onRetry', '() => void', '', 'Runs when Retry is pressed.'],
  ],
  tips: [
    'Dates arrive from an API as text. The table can sort and filter ISO text such as `2026-03-14`. To show it in another form, see [Formatting values](format-values).',
    'Too many rows to load at once? Continue with [Server-side data](server-side) or [Infinite scroll](infinite-scroll).',
  ],
  next: ['infinite-scroll', 'server-side', 'table-states'],
});

function fakeLoad(setState: (state: (prev: LoadState) => LoadState) => void, seconds: number, fail: boolean) {
  setState((prev) => ({ rows: prev.rows, loading: true }));
  setTimeout(
    () =>
      setState((prev) =>
        fail ? { rows: prev.rows, loading: false, error: 'The server did not answer' } : { rows: people, loading: false },
      ),
    seconds * 1000,
  );
}

export const infiniteScroll = guidePage({
  slug: 'infinite-scroll',
  label: 'Infinite scroll',
  description: 'Load the next rows automatically when someone scrolls to the end.',
  keywords: ['onLoadMore', 'hasMore', 'loadingMore', 'loadMoreThreshold', 'endless', 'cursor'],
  what: [
    'The table tells you when the end of the list comes near by calling `onLoadMore`. You fetch the next rows and add them to `data`.',
    'It needs a scroll area, so set `height` or `maxHeight`. It is an alternative to [pagination](pagination), so use one or the other.',
  ],
  examples: [
    {
      title: 'Scroll to the end',
      steps: ['Scroll down in the table and watch the counter below.'],
      play: (
        <Playground
          title="Infinite scroll"
          hint="20 of 200 rows are loaded. Scroll down."
          initialState={{ count: 20, loading: false }}
          controls={{
            seconds: slider('Answer takes (seconds)', [0, 3, 0.5], 1, undefined, { prop: null }),
            loadMoreThreshold: slider(
              'Start before the end (px)',
              [0, 600, 100],
              200,
              'A larger number loads earlier, so people wait less.',
            ),
          }}
          data={(_v, { state }) => raw(manyPeople.slice(0, state.count), 'rows')}
          setup={() => `const [rows, setRows] = useState<Person[]>([]);
const [loadingMore, setLoadingMore] = useState(false);
const [hasMore, setHasMore] = useState(true);

const loadMore = async () => {
  setLoadingMore(true);
  const response = await fetch(\`/api/people?skip=\${rows.length}&take=20\`);
  const next: Person[] = await response.json();
  setRows((rows) => [...rows, ...next]);
  setHasMore(next.length === 20);
  setLoadingMore(false);
};`}
          props={({ seconds, loadMoreThreshold }, { state, setState, log }) => ({
            ...noToolbar,
            height: 300,
            loadMoreThreshold,
            hasMore: raw(state.count < manyPeople.length, 'hasMore'),
            loadingMore: raw(state.loading, 'loadingMore'),
            onLoadMore: raw(() => {
              setState((s) => ({ ...s, loading: true }));
              setTimeout(() => {
                setState((s) => ({ count: Math.min(s.count + 20, manyPeople.length), loading: false }));
                log(`${Math.min(state.count + 20, manyPeople.length)} of ${manyPeople.length} rows are loaded.`);
              }, seconds * 1000);
            }, 'loadMore'),
          })}
        />
      ),
    },
  ],
  props: [
    ['onLoadMore', '() => void', '', 'Runs near the end of the list.'],
    ['hasMore', 'boolean', 'true', 'Set `false` at the last row, so the table stops asking.'],
    ['loadingMore', 'boolean', 'false', 'Shows a loader below the rows and prevents double requests.'],
    ['loadMoreThreshold', 'number', '200', 'Distance to the end in px.'],
  ],
  tips: [
    'Sorting and searching only know the rows loaded so far. To cover everything, let the server do it: [Server-side data](server-side).',
    'Combine it with [virtualization](virtualization) when people scroll through thousands of rows.',
  ],
  next: ['virtualization', 'server-side'],
});

interface ServerState {
  rows: Person[];
  total: number;
  loading: boolean;
}
let lastRequest = 0;

/** Stands in for a database query. */
function answer(query: DataGridQuery): { rows: Person[]; total: number } {
  const { offset, limit, sort, search } = toServerQuery(query);
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const found = manyPeople.filter((p) => words.every((w) => `${p.name} ${p.role} ${p.city}`.toLowerCase().includes(w)));
  const [first] = sort;
  if (first) {
    const key = first.field as keyof Person;
    found.sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0) * (first.direction === 'desc' ? -1 : 1));
  }
  return { rows: found.slice(offset, offset + limit), total: found.length };
}

export const serverPlayground = (
  <Playground
    title="The server does the work"
    hint="Sort, search or change the page. The request to the server appears here."
    initialState={{ rows: [], total: 0, loading: true } as ServerState}
    controls={{
      seconds: slider('Answer takes (seconds)', [0, 3, 0.5], 0.5, undefined, { prop: null }),
      globalFilterDebounce: slider('Wait after typing (ms)', [0, 1000, 50], 250, 'Fewer requests while someone types.'),
    }}
    columns={pick('name', 'role', 'city')}
    data={(_v, { state }) => raw(state.rows, 'result.rows')}
    gridImports={() => ['toSearchParams', 'type DataGridQuery']}
    setup={() => `const [result, setResult] = useState<{ rows: Person[]; total: number }>({ rows: [], total: 0 });
const [loading, setLoading] = useState(true);
const lastRequest = useRef(0);

const load = async (query: DataGridQuery) => {
  const id = ++lastRequest.current;
  setLoading(true);
  const response = await fetch(\`/api/people?\${toSearchParams(query)}\`);
  const next = await response.json(); // { rows, total }
  if (id !== lastRequest.current) return; // a newer request is running
  setResult(next);
  setLoading(false);
};`}
    props={({ seconds, globalFilterDebounce }, { state, setState, log }) => ({
      enableGlobalFilter: raw(true, 'true'),
      enableHiding: false,
      enableDensityToggle: false,
      enablePagination: true,
      defaultPagination: { pageSize: 5 },
      pageSizeOptions: [5, 10, 25],
      globalFilterDebounce,
      manualPagination: true,
      manualSorting: true,
      manualFiltering: true,
      rowCount: raw(state.total, 'result.total'),
      loading: raw(state.loading, 'loading'),
      onQueryChange: raw((query: DataGridQuery) => {
        const id = ++lastRequest;
        const { page, pageSize, sort, search } = toServerQuery(query);
        log(
          `GET /api/people?page=${page}&pageSize=${pageSize}${sort.length ? `&sort=${sort.map((s) => `${s.field}:${s.direction}`).join(',')}` : ''}${search ? `&search=${search}` : ''}`,
        );
        setState((s) => ({ ...s, loading: true }));
        setTimeout(() => {
          if (id === lastRequest) setState({ ...answer(query), loading: false });
        }, seconds * 1000);
      }, 'load'),
    })}
  />
);

/* ---------- Look ---------- */

const cssVariables = (variables: Spec) =>
  raw(Object.fromEntries(Object.entries(variables).filter(([, value]) => value)), `${toCode(variables)} as CSSProperties`);

export const stylesApi = guidePage({
  slug: 'styles-api',
  label: 'Styling parts of the table',
  description: 'Change colours, spacing and fonts of single parts, such as the header or the cells.',
  keywords: ['classNames', 'styles', 'css variables', '--dg', 'header color', 'custom css', 'className'],
  what: [
    'The table is built from named parts: `header`, `headerCell`, `row`, `cell` and so on. `styles` sets inline styles for a part, `classNames` adds your own CSS class to it.',
    'Colours and spacing also come from CSS variables that start with `--dg-`. Changing one variable on the `root` part updates every place that uses it.',
  ],
  examples: [
    {
      title: 'Change variables',
      steps: ['Choose colours and move the slider.', 'Hover a row to see the hover colour.'],
      play: (
        <Playground
          title="CSS variables"
          imports={() => ["import type { CSSProperties } from 'react';"]}
          controls={{
            header: choice(
              'Header',
              { none: 'standard', 'var(--mantine-color-blue-light)': 'blue', 'var(--mantine-color-teal-light)': 'teal' },
              'var(--mantine-color-blue-light)',
              undefined,
              { prop: '--dg-header-bg' },
            ),
            hover: choice(
              'Row under the mouse',
              { none: 'standard', 'var(--mantine-color-yellow-light)': 'yellow', 'var(--mantine-color-teal-light)': 'teal' },
              'none',
              undefined,
              { prop: '--dg-hover-bg' },
            ),
            radius: slider('Corners (px)', [0, 24, 2], 8, undefined, { prop: '--dg-radius' }),
            space: slider('Space beside the text (px)', [4, 32, 2], 12, undefined, { prop: '--dg-cell-px' }),
          }}
          props={({ header, hover, radius, space }) => ({
            ...noToolbar,
            styles: {
              root: cssVariables({
                '--dg-header-bg': header === 'none' ? undefined : header,
                '--dg-hover-bg': hover === 'none' ? undefined : hover,
                '--dg-radius': `${radius}px`,
                '--dg-cell-px': `${space}px`,
              }),
            },
          })}
        />
      ),
      note: 'TypeScript does not know these variables, so the object needs `as CSSProperties`. Mantine’s `-light` colours adapt to dark mode by themselves.',
    },
    {
      title: 'Style one part',
      play: (
        <Playground
          title="Style a part"
          controls={{
            part: choice('Part', ['headerCell', 'row', 'cell', 'toolbar', 'root'], 'headerCell', undefined, { prop: 'styles' }),
            fontStyle: choice('Text', ['normal', 'italic'], 'italic', undefined, { prop: 'fontStyle' }),
            transform: toggle('Capital letters', true, undefined, { prop: 'textTransform' }),
          }}
          props={({ part, fontStyle, transform }) => ({
            enableFiltering: true,
            styles: { [part]: { fontStyle, textTransform: transform ? 'uppercase' : undefined } },
          })}
        />
      ),
    },
    {
      title: 'With your own CSS file',
      code: `/* team.module.css */
.header {
  background: var(--mantine-color-blue-light);
}

/* Team.tsx */
import classes from './team.module.css';

<DataGrid classNames={{ headerCell: classes.header }} data={people} columns={columns} />`,
    },
  ],
  props: [
    ['classNames', 'Record<part, string>', '', 'Your CSS class for a part.'],
    ['styles', 'Record<part, CSSProperties>', '', 'Inline styles for a part.'],
    ['className / style', '', '', 'For the outermost element.'],
    [
      'Parts',
      '',
      '',
      '`root`, `toolbar`, `statusBar`, `scrollArea`, `table`, `header`, `headerRow`, `headerCell`, `filterRow`, `body`, `row`, `cell`, `footer`, `footerCell`, `pagination`, `cardList`, `card`, `emptyState`, `errorState`',
    ],
  ],
  tips: [
    'For styles that depend on the data, use [row styling](row-styling) or [cell styles](cell-styles).',
    'The [Mantine themes](theming) page lists all variables.',
  ],
  next: ['theming', 'row-styling', 'cell-styles'],
});

export const mobileCards = guidePage({
  slug: 'mobile-cards',
  label: 'Cards on small screens',
  description: 'Show each row as a card on phones, where a wide table is hard to read.',
  keywords: ['renderCard', 'cardBreakpoint', 'viewMode', 'mobile', 'responsive', 'phone', 'card'],
  what: [
    'You describe one card with `renderCard`. Below the width in `cardBreakpoint` the table shows a list of these cards. Search, filters, sorting and selection work the same way.',
  ],
  examples: [
    {
      title: 'Compare table and cards',
      steps: ['Switch the view.', 'Choose **auto** and make the browser window narrow.'],
      play: (
        <Playground
          title="Cards"
          controls={{
            viewMode: choice('View', ['auto', 'table', 'card'], 'card', 'auto decides by the width of the window.'),
            cardBreakpoint: choice('Cards below', ['xs', 'sm', 'md', 'lg'], 'sm', 'Used by auto.'),
            enableRowSelection: toggle('Selection', true, 'The checkbox in the card uses selected and toggleSelected.'),
          }}
          columns={pick('name', 'role', 'city', 'salary')}
          props={({ viewMode, cardBreakpoint, enableRowSelection }) => ({
            ...noToolbar,
            viewMode,
            cardBreakpoint,
            enableRowSelection,
            maxHeight: 420,
            renderCard: raw(
              ({ row }: CardViewContext<Person>) => (
                <Card withBorder padding="sm">
                  <Group justify="space-between">
                    <Text fw={600}>{row.original.name}</Text>
                    <Badge variant="default">{row.original.role}</Badge>
                  </Group>
                  <Text size="sm">{row.original.city}</Text>
                </Card>
              ),
              `({ row }) => (
  <Card withBorder padding="sm">
    <Group justify="space-between">
      <Text fw={600}>{row.original.name}</Text>
      <Badge variant="default">{row.original.role}</Badge>
    </Group>
    <Text size="sm">{row.original.city}</Text>
  </Card>
)`,
            ),
          })}
        />
      ),
    },
  ],
  props: [
    ['renderCard', '({ row, index, selected, toggleSelected, actions }) => ReactNode', '', 'Draws one card.'],
    ['cardBreakpoint', "'xs' … 'xl' | number", "'sm'", 'Width below which cards appear.'],
    ['viewMode', "'auto' | 'table' | 'card'", "'auto'", 'Forces one view, for example from a switch.'],
  ],
  tips: ['Show the two or three values people look for first. Everything else belongs on the detail page.'],
  next: ['app-table', 'accessibility'],
});

export const themingPlayground = (
  <Playground
    title="Ready-made looks"
    controls={{
      density: choice('Row spacing', ['compact', 'standard', 'comfortable'], 'standard'),
      striped: toggle('Striped rows', true),
      highlightOnHover: toggle('Highlight on hover', true),
      withBorder: toggle('Outer border', true),
      withColumnBorders: toggle('Column lines', false),
      withRowBorders: toggle('Row lines', true),
    }}
    props={(v) => ({ ...noToolbar, ...v })}
  />
);

export const accessibilityPlayground = (
  <Playground
    title="Use the table without a mouse"
    hint="Click a cell once, then use the arrow keys, Home, End and Enter."
    controls={{
      enableKeyboardNavigation: toggle('Keyboard navigation', true),
      nav: choice(
        'The arrow keys move',
        { cell: 'cell by cell', row: 'row by row' },
        'cell',
        'Row by row suits lists in which people open a record.',
        { prop: 'enableRowNavigation' },
      ),
      label: textInput('Name for screen readers', 'Team members', 'Read aloud when someone enters the table.', { prop: 'aria-label' }),
    }}
    props={({ enableKeyboardNavigation, nav, label }) => ({
      ...noToolbar,
      'aria-label': label,
      enableKeyboardNavigation,
      enableRowNavigation: nav === 'row',
    })}
  />
);

/* ---------- Advanced ---------- */

export const controlledState = guidePage({
  slug: 'controlled-state',
  label: 'Controlled state',
  description: 'Keep sorting, filters, selection or the page in your own React state.',
  keywords: ['controlled', 'uncontrolled', 'state', 'default', 'onChange', 'url', 'sync', 'react state'],
  what: [
    'The table remembers sorting, filters, the page and so on by itself. This is called **uncontrolled**. Often a start value such as `defaultSorting` is all you add.',
    'When another part of your page must read or change that value, you hold it in your own state. This is called **controlled** and always needs a pair: the value (`sorting`) and the function that stores a new one (`onSortingChange`).',
  ],
  when: [
    'a button outside the table changes the sorting or the filter',
    'the state belongs in the URL, so that a link opens the same view',
    'two tables share one filter',
  ],
  examples: [
    {
      title: 'Hold the sorting yourself',
      steps: [
        'Press a button. The table follows your state.',
        'Click a header. Your state follows the table.',
        'Turn off the update function and click a header again: nothing happens, because nobody stores the new value.',
      ],
      play: (
        <Playground
          title="Controlled sorting"
          initialState={[{ id: 'name', desc: false }] as SortingState}
          controls={{ connected: toggle('Store changes', true, undefined, { prop: 'onSortingChange' }) }}
          setup={() => "const [sorting, setSorting] = useState<SortingState>([{ id: 'name', desc: false }]);"}
          above={({ state, setState }) => (
            <>
              <Button size="xs" variant="default" onClick={() => setState([{ id: 'salary', desc: true }])}>
                Highest salary first
              </Button>
              <Text size="xs">State: {JSON.stringify(state)}</Text>
            </>
          )}
          aboveCode={() => `<Button onClick={() => setSorting([{ id: 'salary', desc: true }])}>Highest salary first</Button>
<Text size="xs">State: {JSON.stringify(sorting)}</Text>`}
          props={({ connected }, { state, setState }) => ({
            ...noToolbar,
            sorting: raw(state, 'sorting'),
            onSortingChange: connected ? raw(setState, 'setSorting') : undefined,
          })}
        />
      ),
    },
    {
      title: 'Hold the selection yourself',
      text: 'The same pattern with selected rows. The state is an object with the row IDs as keys.',
      play: (
        <Playground
          title="Controlled selection"
          initialState={{ p1: true } as RowSelectionState}
          controls={{ selectionMode: choice('People can select', { multiple: 'several', single: 'one' }, 'multiple') }}
          setup={() => 'const [selection, setSelection] = useState<RowSelectionState>({ p1: true });'}
          above={({ state, setState }) => (
            <>
              <Button size="xs" variant="default" onClick={() => setState({})}>
                Clear
              </Button>
              <Text size="xs">Selected IDs: {Object.keys(state).join(', ') || 'none'}</Text>
            </>
          )}
          aboveCode={() => `<Button onClick={() => setSelection({})}>Clear</Button>
<Text size="xs">Selected IDs: {Object.keys(selection).join(', ') || 'none'}</Text>`}
          props={({ selectionMode }, { state, setState }) => ({
            ...noToolbar,
            enableRowSelection: true,
            selectionMode,
            rowSelection: raw(state, 'selection'),
            onRowSelectionChange: raw(setState, 'setSelection'),
          })}
        />
      ),
    },
  ],
  props: [
    ['sorting', 'SortingState', '', 'with `onSortingChange`, start value `defaultSorting`'],
    ['filterModel', 'FilterGroup', '', 'with `onFilterModelChange`, start value `defaultFilterModel`'],
    ['globalFilter', 'string', '', 'with `onGlobalFilterChange`, start value `defaultGlobalFilter`'],
    ['pagination', 'PaginationState', '', 'with `onPaginationChange`, start value `defaultPagination`'],
    ['rowSelection', 'RowSelectionState', '', 'with `onRowSelectionChange`, start value `defaultRowSelection`'],
    ['expanded', 'ExpandedState', '', 'with `onExpandedChange`, start value `defaultExpanded`'],
    ['columnVisibility', 'VisibilityState', '', 'with `onColumnVisibilityChange`, start value `defaultColumnVisibility`'],
    ['columnOrder', 'string[]', '', 'with `onColumnOrderChange`, start value `defaultColumnOrder`'],
    ['columnSizing', 'ColumnSizingState', '', 'with `onColumnSizingChange`, start value `defaultColumnSizing`'],
    ['columnPinning', 'ColumnPinningState', '', 'with `onColumnPinningChange`, start value `defaultColumnPinning`'],
    ['density', "'compact' | 'standard' | 'comfortable'", '', 'with `onDensityChange`, start value `defaultDensity`'],
  ],
  tips: [
    'A value without its change function freezes the table. If clicking has no effect, check this first.',
    'Control only what you need. Everything else keeps working by itself.',
    'A `default…` value is read once, when the table appears. Later changes to it have no effect.',
  ],
  next: ['grid-api', 'persistence'],
});

export const gridApi = guidePage({
  slug: 'grid-api',
  label: 'Control the table from code',
  description: 'Scroll, search, select, edit or export from your own buttons.',
  keywords: ['apiRef', 'DataGridApi', 'ref', 'imperative', 'scrollToRow', 'getSelectedRows', 'setGlobalFilter'],
  what: [
    'Create a ref with `useRef` and pass it as `apiRef`. After the first render, `apiRef.current` holds functions that act on the table.',
    'Use it for single actions, such as “scroll to row 100”. For a value you want to read and change all the time, [controlled state](controlled-state) fits better.',
  ],
  examples: [
    {
      title: 'Try the functions',
      steps: ['Choose an action and press **Run**.'],
      play: (
        <Playground
          title="Table functions"
          hint="Choose an action and press Run."
          controls={{
            action: choice(
              'Action',
              {
                scrollToRow: 'Scroll to a row',
                setGlobalFilter: 'Search for “berlin”',
                clearFilters: 'Clear search and filters',
                selectAllFiltered: 'Select all found rows',
                getSelectedRows: 'Read the selected rows',
                clearSelection: 'Clear the selection',
                focusCell: 'Put the cursor in a cell',
              },
              'scrollToRow',
              undefined,
              { prop: 'apiRef.current' },
            ),
            row: slider('Row', [1, 200, 1], 100, 'For scrolling and the cursor.', { prop: 'index' }),
          }}
          data={allPeople}
          gridImports={() => ['type DataGridApi']}
          setup={({ action, row }) => `const apiRef = useRef<DataGridApi<Person>>(null);

const run = () => {
  ${apiCode(action, row)}
};`}
          above={({ api, log }, { action, row }) => (
            <Button size="xs" onClick={() => api.current && log(runApi(api.current, action, row))}>
              Run
            </Button>
          )}
          aboveCode={() => '<Button onClick={run}>Run</Button>'}
          props={(_v, { api }) => ({
            apiRef: raw(api, 'apiRef'),
            enableFiltering: true,
            enableRowSelection: true,
            enableVirtualization: true,
            height: 280,
          })}
        />
      ),
      note: 'Row numbers start at 0 in code, so row 100 is `scrollToRow(99)`. The position counts in the current order, after sorting and filtering.',
    },
  ],
  props: [
    ['getSelectedRows() / clearSelection() / selectAllFiltered()', '', '', 'Selection.'],
    ['setGlobalFilter(text) / setFilterModel(model) / clearFilters()', '', '', 'Search and filters.'],
    ['resetSorting()', '', '', 'Back to the start order.'],
    ['scrollToRow(index) / focusCell(rowIndex, columnId)', '', '', 'Position.'],
    ['startEditing(rowId, columnId) / commitEditing() / cancelEditing()', '', '', 'Editing.'],
    ['exportCsv() / exportExcel() / copyToClipboard()', '', '', 'Export.'],
    ['getColumnLayout() / setColumnLayout(layout) / resetColumnLayout()', '', '', 'Columns.'],
    ['expandAll() / collapseAll() / setFullscreen(open)', '', '', 'View.'],
    ['table', 'Table', '', 'The TanStack table inside, for everything else.'],
  ],
  tips: [
    '`apiRef.current` is empty during the first render. Use it in event handlers or in `useEffect`.',
    'All functions with their types are in the [API reference](api).',
  ],
  next: ['controlled-state', 'api'],
});

function apiCode(action: string, row: number) {
  const calls: Record<string, string> = {
    scrollToRow: `apiRef.current?.scrollToRow(${row - 1});`,
    setGlobalFilter: "apiRef.current?.setGlobalFilter('berlin');",
    clearFilters: "apiRef.current?.clearFilters();\n  apiRef.current?.setGlobalFilter('');",
    selectAllFiltered: 'apiRef.current?.selectAllFiltered();',
    getSelectedRows: 'const rows = apiRef.current?.getSelectedRows() ?? [];\n  console.log(rows.map((row) => row.original.name));',
    clearSelection: 'apiRef.current?.clearSelection();',
    focusCell: `apiRef.current?.focusCell(${row - 1}, 'name');`,
  };
  return calls[action];
}

function runApi(api: DataGridApi<Person>, action: string, row: number): string {
  switch (action) {
    case 'scrollToRow':
      api.scrollToRow(row - 1);
      return `Scrolled to row ${row}`;
    case 'setGlobalFilter':
      api.setGlobalFilter('berlin');
      return 'Searched for “berlin”';
    case 'clearFilters':
      api.clearFilters();
      api.setGlobalFilter('');
      return 'Search and filters are empty';
    case 'selectAllFiltered':
      api.selectAllFiltered();
      return 'Selected all found rows';
    case 'clearSelection':
      api.clearSelection();
      return 'Selection is empty';
    case 'focusCell':
      api.focusCell(row - 1, 'name');
      return `The cursor is in row ${row}`;
    default: {
      const rows = api.getSelectedRows();
      return rows.length
        ? `${rows.length} selected: ${rows
            .slice(0, 3)
            .map((r) => r.original.name)
            .join(', ')}${rows.length > 3 ? ' …' : ''}`
        : 'No row is selected';
    }
  }
}

const bonusCell = raw(
  ({ getValue }: { getValue: () => unknown }) => <Progress value={Number(getValue()) * 800} aria-label={formatPercent(getValue())} />,
  '({ getValue }) => <Progress value={getValue<number>() * 800} aria-label={formatPercent(getValue())} />',
);

export const complexExample = guidePage({
  slug: 'complex-example',
  label: 'Everything together',
  description: 'A complete admin table that combines the features from this guide. Switch each one off to see what it adds.',
  keywords: ['complete', 'full example', 'advanced', 'admin', 'dashboard', 'all features', 'crud'],
  what: [
    'Real pages combine features. This table has search and filters, selection with a bulk action, editing, a row menu, fixed columns, a footer and paging. Each one is only a property.',
    'Copy the code as a starting point and remove what you do not need.',
  ],
  examples: [
    {
      title: 'Team administration',
      steps: [
        'Tick a few rows and use the button that appears.',
        'Double-click a cell to edit it.',
        'Open the menu at the end of a row.',
        'Switch features off and compare the code.',
      ],
      play: (
        <Playground
          title="Team administration"
          hint="What you do in the table appears here."
          initialState={manyPeople}
          controls={{
            enableFiltering: toggle('Search and filters', true),
            enableFilterRow: toggle('Filter row', false),
            enableRowSelection: toggle('Selection', true, 'With a bulk action.'),
            enableEditing: toggle('Editing', true),
            actions: toggle('Row menu', true, undefined, { prop: 'rowActions' }),
            pinned: toggle('Fixed name column', true, undefined, { prop: 'meta.pinned' }),
            showFooter: toggle('Average salary', true),
            paging: choice('Long lists', { pages: 'pages', scroll: 'scrolling' }, 'pages', undefined, { prop: 'enablePagination' }),
            enableExport: toggle('Export', true),
            density: choice('Row spacing', ['compact', 'standard', 'comfortable'], 'standard'),
          }}
          inlineColumns
          setup={({ enableEditing, enableRowSelection, actions }) =>
            enableEditing ? saveSetup : `const [rows${enableRowSelection || actions ? ', setRows' : ''}] = useState(manyPeople);`
          }
          data={(_v, { state }) => raw(state, 'rows')}
          columns={({ pinned }) => [
            { ...column.name, meta: pinned ? { pinned: 'left' } : undefined },
            { ...column.role, cell: badgeCell, meta: { filterVariant: 'select', editor: 'select' } },
            column.department,
            column.city,
            {
              ...column.salary,
              footer: raw(
                ({ table }: { table: { getFilteredRowModel: () => { rows: { original: Person }[] } } }) => {
                  const rows = table.getFilteredRowModel().rows;
                  const average = rows.reduce((sum, row) => sum + row.original.salary, 0) / (rows.length || 1);
                  return `Average ${(usd.value as (v: number) => string)(average)}`;
                },
                `({ table }) => {
  const rows = table.getFilteredRowModel().rows;
  const average = rows.reduce((sum, row) => sum + row.original.salary, 0) / (rows.length || 1);
  return \`Average \${formatCurrency(average, 'USD', 'en-US', { maximumFractionDigits: 0 })}\`;
}`,
              ),
              size: 170,
            },
            { ...column.bonus, cell: bonusCell },
            column.startDate,
            column.active,
          ]}
          props={(
            {
              actions,
              paging,
              enableFiltering,
              enableFilterRow,
              enableRowSelection,
              enableEditing,
              showFooter,
              enableExport,
              density,
              pinned: _pinned,
            },
            { setState, log },
          ) => ({
            enableFiltering,
            enableFilterRow: enableFiltering && enableFilterRow,
            enableRowSelection,
            enableEditing,
            enableExport,
            showFooter,
            enableColumnResizing: true,
            density,
            ...(paging === 'pages'
              ? { enablePagination: true, defaultPagination: { pageSize: 10 } }
              : { enableVirtualization: true, height: 420 }),
            renderBulkActions: enableRowSelection
              ? raw(
                  ({ selectedRows, clearSelection }: BulkActionsContext<Person>) => (
                    <Button
                      size="xs"
                      onClick={() => {
                        const ids = new Set(selectedRows.map((row) => row.id));
                        setState((rows) => rows.map((r) => (ids.has(r.id) ? { ...r, active: false } : r)));
                        log(`Deactivated ${ids.size} people`);
                        clearSelection();
                      }}
                    >
                      Deactivate
                    </Button>
                  ),
                  `({ selectedRows, clearSelection }) => (
  <Button
    size="xs"
    onClick={() => {
      const ids = new Set(selectedRows.map((row) => row.id));
      setRows((rows) => rows.map((r) => (ids.has(r.id) ? { ...r, active: false } : r)));
      clearSelection();
    }}
  >
    Deactivate
  </Button>
)`,
                )
              : undefined,
            onRowUpdate: enableEditing
              ? raw((updated: Person) => {
                  setState((rows) => rows.map((r) => (r.id === updated.id ? updated : r)));
                  log(`Saved ${updated.name}`);
                }, '(updated) => save(updated)')
              : undefined,
            rowActions: actions
              ? [
                  { label: 'Open', onClick: raw((row: Person) => log(`Open ${row.name}`), '(row) => console.log(row.name)') },
                  {
                    label: 'Delete',
                    color: 'red',
                    onClick: raw((row: Person) => {
                      setState((rows) => rows.filter((r) => r.id !== row.id));
                      log(`Deleted ${row.name}`);
                    }, '(row) => setRows((rows) => rows.filter((r) => r.id !== row.id))'),
                  },
                ]
              : undefined,
          })}
        />
      ),
    },
  ],
  tips: [
    'Start small. Add one feature, look at the result, then add the next.',
    'With more than a few thousand rows, move sorting, filtering and paging to the [server](server-side).',
  ],
  next: ['recipes', 'app-table', 'server-side'],
});

/* ---------- Presets ---------- */

const total = raw(
  (rows: Person[]) => (usd.value as (v: number) => string)(rows.reduce((sum, p) => sum + p.salary, 0)),
  "(rows) => formatCurrency(rows.reduce((sum, p) => sum + p.salary, 0), 'USD', 'en-US', { maximumFractionDigits: 0 })",
);

const text = raw((_row: Person, value: unknown) => String(value), '(_row, value) => String(value)');
const money = raw(
  (_row: Person, value: unknown) => (usd.value as (v: unknown) => string)(value),
  `(_row, value) => formatCurrency(value, 'USD', 'en-US', { maximumFractionDigits: 0 })`,
);

export const presetsPlayground = (
  <Playground
    title="Choose a preset"
    controls={{
      variant: choice(
        'Preset',
        { list: 'list', simple: 'simple', report: 'report' },
        'list',
        'list: full admin list. simple: plain read-only table. report: numbered rows, totals and key figures.',
      ),
      noun: textInput('What the rows are', 'people', 'Used in the search box and the empty message.'),
      totals: toggle('Total of Salary', true, undefined, { prop: 'totals' }),
      stats: toggle('Key figures', false, undefined, { prop: 'stats' }),
      exporting: toggle('Export', false, undefined, { prop: 'export' }),
    }}
    columnType="AppTableColumn"
    inlineColumns
    data={allPeople}
    remount
    columns={({ totals }) => [
      { id: 'name', header: 'Name', accessor: 'name', filter: 'text', cell: text },
      { id: 'role', header: 'Role', accessor: 'role', filter: 'set', cell: text },
      { id: 'city', header: 'City', accessor: 'city', filter: 'set', cell: text },
      { id: 'salary', header: 'Salary', accessor: 'salary', filter: 'number', cell: money, totals: totals ? total : undefined },
    ]}
    props={({ variant, noun, stats, exporting }) => ({
      variant,
      noun,
      stats: stats
        ? [
            { label: 'People', value: 200 },
            { label: 'Cities', value: 5, hint: 'in 5 countries' },
          ]
        : undefined,
      export: exporting,
      height: 320,
    })}
  />
);

interface Order {
  id: string;
  customer: string;
  status: string;
}
const rollup: RollupResult<Order> = {
  groups: [
    { key: 'open', label: 'Open' },
    { key: 'shipped', label: 'Shipped' },
  ],
  rows: [
    {
      id: 'books',
      label: 'Books',
      total: 3,
      byGroup: { open: 2, shipped: 1 },
      late: 1,
      amount: 180,
      moreCount: 0,
      route: '/orders?category=books',
      children: [
        { id: '1001', customer: 'Asha Raman', status: 'open' },
        { id: '1002', customer: 'Ben Carter', status: 'open' },
        { id: '1003', customer: 'Asha Raman', status: 'shipped' },
      ],
    },
    {
      id: 'games',
      label: 'Games',
      total: 1,
      byGroup: { open: 0, shipped: 1 },
      late: 0,
      amount: 60,
      moreCount: 0,
      route: '/orders?category=games',
      children: [{ id: '1004', customer: 'Ben Carter', status: 'shipped' }],
    },
  ],
  hiddenGroups: 0,
  footer: { total: 4, byGroup: { open: 2, shipped: 2 }, late: 1, amount: 240 },
};
const rollupCode = `const rollup: RollupResult<Order> = {
  groups: [
    { key: 'open', label: 'Open' },
    { key: 'shipped', label: 'Shipped' },
  ],
  rows: [
    {
      id: 'books',
      label: 'Books',
      total: 3,
      byGroup: { open: 2, shipped: 1 },
      late: 1,
      amount: 180,
      moreCount: 0,
      route: '/orders?category=books',
      children: [
        { id: '1001', customer: 'Asha Raman', status: 'open' },
        { id: '1002', customer: 'Ben Carter', status: 'open' },
        { id: '1003', customer: 'Asha Raman', status: 'shipped' },
      ],
    },
    // one entry per category
  ],
  hiddenGroups: 0,
  footer: { total: 4, byGroup: { open: 2, shipped: 2 }, late: 1, amount: 240 },
};`;

export const rollupPlayground = (
  <Playground
    title="A small rollup"
    hint="Click a number or the arrow of a row to see the orders behind it."
    controls={{
      heatTint: toggle('Colour by size', true, 'Larger numbers get a stronger colour.'),
      showFooter: toggle('Totals row', true),
      viewMode: choice('View', ['auto', 'table', 'card'], 'auto'),
      entityLabel: textInput('First header', 'Category'),
      exportCsv: toggle('CSV button', false),
    }}
    rowType="Order"
    inlineColumns
    columns={[]}
    gridImports={() => ['type RollupResult']}
    outside={() => `interface Order {\n  id: string;\n  customer: string;\n  status: string;\n}\n\n${rollupCode}`}
    props={() => ({})}
    custom={{
      render: (_props, v) => (
        <DataGrid<Order>
          variant="rollup"
          label="A small rollup"
          data={rollup}
          noun="orders"
          getChildStatus={(order) => order.status}
          isChildOpen={(order) => order.status === 'open'}
          childColumns={[
            { key: 'id', label: 'Order', render: (order) => order.id },
            { key: 'customer', label: 'Customer', render: (order) => order.customer },
          ]}
          {...v}
        />
      ),
      code: ({ heatTint, showFooter, viewMode, entityLabel, exportCsv }) =>
        [
          '<DataGrid',
          '  variant="rollup"',
          '  data={rollup}',
          '  label="Orders by category"',
          '  noun="orders"',
          `  entityLabel="${entityLabel}"`,
          `  heatTint={${heatTint}}`,
          `  showFooter={${showFooter}}`,
          viewMode !== 'auto' && `  viewMode="${viewMode}"`,
          exportCsv && '  exportCsv',
          '  getChildStatus={(order) => order.status}',
          "  isChildOpen={(order) => order.status === 'open'}",
          '  childColumns={[',
          "    { key: 'id', label: 'Order', render: (order) => order.id },",
          "    { key: 'customer', label: 'Customer', render: (order) => order.customer },",
          '  ]}',
          '/>',
        ]
          .filter(Boolean)
          .join('\n'),
    }}
  />
);
