import { Button, Group, Text } from '@mantine/core';
import {
  clearPersistedState,
  ColumnManager,
  DataGridRoot,
  DataGridView,
  DensityMenu,
  FilterBuilderButton,
  FilterChips,
  GlobalSearch,
  type DataGridStatusBarContext,
} from '@kvmb/react-data-grid';
import { baseColumns, column, pick } from '../../guide/columns';
import { raw } from '../../guide/code';
import { manyPeople, type Person } from '../../guide/data';
import { guidePage } from '../../guide/Guide';
import { Playground, choice, slider, textInput, toggle } from '../../guide/Playground';

const allPeople = raw(manyPeople, 'manyPeople');
const minimal = { enableHiding: false, enableDensityToggle: false };

export const toolbar = guidePage({
  slug: 'toolbar',
  label: 'Toolbar',
  description: 'The bar above the table: choose its tools, add your own buttons, or replace it.',
  keywords: ['enableToolbar', 'toolbarActions', 'renderToolbar', 'density', 'columns button', 'title', 'buttons'],
  what: [
    'The toolbar holds the search box, the filter button, column and density menus, export and your own buttons. Each tool has its own switch, so you only show what people need.',
  ],
  examples: [
    {
      title: 'Choose the tools',
      steps: ['Switch the tools on and off.', 'Switch the whole toolbar off with the last control.'],
      play: (
        <Playground
          title="Toolbar tools"
          controls={{
            enableGlobalFilter: toggle('Search', true),
            enableFilterBuilder: toggle('Filters button', true),
            enableHiding: toggle('Columns menu', true),
            enableDensityToggle: toggle('Density menu', true),
            enableExport: toggle('Export menu', true),
            enableFullscreen: toggle('Full screen button', false),
            enableToolbar: toggle('Whole toolbar', true),
          }}
          props={(v) => ({ enableFiltering: true, ...v })}
        />
      ),
    },
    {
      title: 'Add your own button',
      text: '`toolbarActions` takes any content and shows it on the right side of the toolbar.',
      play: (
        <Playground
          title="Own toolbar button"
          controls={{
            label: textInput('Button text', 'Add person', undefined, { prop: 'toolbarActions' }),
            show: toggle('Show the button', true, undefined, { prop: null }),
          }}
          hint="Press the button in the toolbar."
          props={({ label, show }, { log }) => ({
            enableFiltering: true,
            ...minimal,
            toolbarActions: show
              ? raw(
                  <Button size="xs" onClick={() => log('Button pressed')}>
                    {label}
                  </Button>,
                  `<Button size="xs" onClick={openForm}>${label}</Button>`,
                )
              : undefined,
          })}
        />
      ),
    },
    {
      title: 'Replace the toolbar',
      text: '`renderToolbar` draws the bar yourself. It receives the table, so you can read its state.',
      play: (
        <Playground
          title="Own toolbar"
          controls={{ title: textInput('Title', 'Team', undefined, { prop: 'renderToolbar' }) }}
          props={({ title }) => ({
            renderToolbar: raw(
              (table: { getRowCount: () => number }) => (
                <Group justify="space-between" p="xs">
                  <Text fw={600}>{title}</Text>
                  <Text size="sm">{table.getRowCount()} people</Text>
                </Group>
              ),
              `(table) => (
  <Group justify="space-between" p="xs">
    <Text fw={600}>${title}</Text>
    <Text size="sm">{table.getRowCount()} people</Text>
  </Group>
)`,
            ),
          })}
        />
      ),
    },
  ],
  props: [
    ['enableToolbar', 'boolean', 'true', 'Shows or hides the whole bar.'],
    ['toolbarActions', 'ReactNode', '', 'Your buttons on the right.'],
    ['renderToolbar', '(table) => ReactNode', '', 'Your own bar in place of the standard one.'],
    ['enableDensityToggle / enableHiding', 'boolean', 'true', 'Density and Columns menus.'],
    ['enableExport / enableFullscreen', 'boolean', 'false', 'Export menu and full screen button.'],
  ],
  tips: ['Tools can also be placed elsewhere on the page. See [External toolbar & status bar](external-toolbar).'],
  next: ['status-bar', 'fullscreen', 'external-toolbar'],
});

export const statusBar = guidePage({
  slug: 'status-bar',
  label: 'Status bar',
  description: 'A slim line below the rows, for example with the number of rows.',
  keywords: ['statusBar', 'row count', 'footer', 'totalRows', 'filteredRows'],
  what: ['The status bar is off by default. `statusBar` shows the row count, and you can put your own text on the left and right.'],
  examples: [
    {
      title: 'Choose the content',
      steps: ['Compare the four versions.', 'Search for something and watch the numbers.'],
      play: (
        <Playground
          title="Status bar"
          controls={{
            kind: choice('Content', { off: 'off', standard: 'standard', sides: 'own text', full: 'function' }, 'standard', undefined, {
              prop: 'statusBar',
            }),
          }}
          data={allPeople}
          props={({ kind }) => ({
            enableFiltering: true,
            ...minimal,
            height: 260,
            statusBar: {
              off: undefined,
              standard: true,
              sides: { left: 'Updated today', right: 'Source: HR system' },
              full: raw(
                ({ filteredRows, totalRows }: DataGridStatusBarContext) => (
                  <Text size="xs">
                    {filteredRows} of {totalRows} people
                  </Text>
                ),
                '({ filteredRows, totalRows }) => (\n  <Text size="xs">\n    {filteredRows} of {totalRows} people\n  </Text>\n)',
              ),
            }[kind],
          })}
        />
      ),
    },
  ],
  props: [
    ['statusBar', 'boolean | { left, right } | (info) => ReactNode', 'false', 'Content of the bar. `null` hides one side.'],
    ['info.totalRows', 'number', '', 'All rows.'],
    ['info.filteredRows', 'number', '', 'Rows after search and filters.'],
    ['info.visibleRows', 'number', '', 'Rows on the current page.'],
    ['info.isVirtualized', 'boolean', '', 'Whether only the visible rows are drawn.'],
  ],
  tips: ['For sums and averages per column use a [footer row](footer-totals) instead.'],
  next: ['footer-totals', 'toolbar'],
});

export const fullscreen = guidePage({
  slug: 'fullscreen',
  label: 'Full screen',
  description: 'Let people enlarge the table to the whole browser window.',
  keywords: ['enableFullscreen', 'onFullscreenChange', 'setFullscreen', 'maximize', 'expand'],
  what: [
    '`enableFullscreen` adds a button to the toolbar. It makes the table fill the browser window. The same button, or Escape, brings it back.',
  ],
  examples: [
    {
      title: 'Button in the toolbar, or your own',
      steps: ['Press the full screen icon in the toolbar.', 'Press Escape to return.'],
      play: (
        <Playground
          title="Full screen"
          hint="Not in full screen yet."
          controls={{ enableFullscreen: toggle('Toolbar button', true) }}
          data={allPeople}
          gridImports={() => ['type DataGridApi']}
          setup={() => 'const apiRef = useRef<DataGridApi<Person>>(null);'}
          above={({ api }) => (
            <Button size="xs" variant="default" onClick={() => api.current?.setFullscreen(true)}>
              Open from my own button
            </Button>
          )}
          aboveCode={() => '<Button onClick={() => apiRef.current?.setFullscreen(true)}>Open from my own button</Button>'}
          props={({ enableFullscreen }, { api, log }) => ({
            apiRef: raw(api, 'apiRef'),
            enableFullscreen,
            height: 260,
            onFullscreenChange: raw(
              (open: boolean) => log(open ? 'Full screen is open' : 'Full screen is closed'),
              '(open) => console.log(open)',
            ),
          })}
        />
      ),
    },
  ],
  props: [
    ['enableFullscreen', 'boolean', 'false', 'Shows the button.'],
    ['onFullscreenChange', '(open) => void', '', 'Runs when it opens or closes.'],
    ['apiRef.setFullscreen(open)', 'void', '', 'Opens or closes it from code.'],
  ],
  next: ['toolbar', 'grid-api'],
});

const GERMAN = {
  searchPlaceholder: 'Suchen…',
  filters: 'Filter',
  columns: 'Spalten',
  density: 'Abstand',
  rowsPerPage: 'Zeilen pro Seite',
  noResults: 'Keine Treffer',
};
const TAMIL = {
  searchPlaceholder: 'தேடு…',
  filters: 'வடிகட்டி',
  columns: 'நெடுவரிசைகள்',
  density: 'இடைவெளி',
  rowsPerPage: 'ஒரு பக்கத்திற்கு வரிசைகள்',
  noResults: 'பொருத்தம் இல்லை',
};

export const localization = guidePage({
  slug: 'localization',
  label: 'Language and number format',
  description: 'Translate every text in the table and show numbers and dates the local way.',
  keywords: ['labels', 'locale', 'translation', 'i18n', 'language', 'en-IN', 'currency', 'date format'],
  what: [
    'Two properties work together. `labels` replaces the texts of the table, such as “Search…”. `locale` decides how numbers and dates look: `52,000` in the USA, `52.000` in Germany.',
    'You only list the texts you want to change. The others stay in English.',
  ],
  examples: [
    {
      title: 'Change language and format',
      steps: ['Choose a language for the texts.', 'Choose a number format and compare salary and date.'],
      play: (
        <Playground
          title="Language and format"
          remount
          inlineColumns
          controls={{
            language: choice('Texts', { en: 'English', de: 'Deutsch', ta: 'தமிழ்' }, 'de', undefined, { prop: 'labels' }),
            locale: choice('Numbers and dates', ['en-US', 'en-IN', 'de-DE'], 'de-DE'),
          }}
          columns={[
            column.name,
            column.city,
            { accessorKey: 'salary', header: 'Salary', meta: { filterVariant: 'number' } },
            {
              id: 'startDate',
              header: 'Start date',
              accessorFn: raw((row: Person) => new Date(`${row.startDate}T00:00`), '(row) => new Date(`${row.startDate}T00:00`)'),
              meta: { filterVariant: 'date' },
            },
          ]}
          data={raw(
            manyPeople.map((p) => ({ ...p, salary: p.salary * 10 })),
            'manyPeople',
          )}
          props={({ language, locale }) => ({
            enableFiltering: true,
            enablePagination: true,
            defaultPagination: { pageSize: 5 },
            pageSizeOptions: [5, 10, 25],
            locale,
            labels: { en: undefined, de: GERMAN, ta: TAMIL }[language],
          })}
        />
      ),
      note: '`locale` formats numbers and `Date` values. A date stored as text, such as `2026-03-14`, is shown as it is, so the example turns it into a `Date` first. Column headers are yours to translate where you define the columns.',
    },
    {
      title: 'Texts that contain numbers',
      text: 'Some labels are functions, because the text depends on a number.',
      code: `labels={{
  selectedCount: (count) => \`\${count} ausgewählt\`,
  pageInfo: (from, to, total) => \`\${from}–\${to} von \${total}\`,
}}`,
    },
  ],
  props: [
    ['labels', 'Partial<DataGridLabels>', 'English', 'Texts of the table. Your editor suggests all names.'],
    ['locale', 'string', 'browser', 'Language tag such as `en-IN` or `de-DE`.'],
  ],
  tips: ['Set labels for all tables of the app once, in `theme.components.DataGrid.defaultProps`. See [Mantine themes](theming).'],
  next: ['format-values', 'theming'],
});

export const externalToolbarPlayground = (
  <Playground
    title="Tools outside the table"
    controls={{
      search: toggle('Search', true, undefined, { prop: 'GlobalSearch' }),
      filters: toggle('Filters button', true, undefined, { prop: 'FilterBuilderButton' }),
      chips: toggle('Filter chips', true, 'Search for something to see one.', { prop: 'FilterChips' }),
      columns: toggle('Columns menu', true, undefined, { prop: 'ColumnManager' }),
      density: toggle('Density menu', false, undefined, { prop: 'DensityMenu' }),
      place: choice('Place', { above: 'above', below: 'below' }, 'above', 'The tools work in any place inside DataGridRoot.', {
        prop: null,
      }),
    }}
    data={allPeople}
    gridImports={({ search, filters, chips, columns, density }) => [
      'DataGridRoot',
      'DataGridView',
      search && 'GlobalSearch',
      filters && 'FilterBuilderButton',
      chips && 'FilterChips',
      columns && 'ColumnManager',
      density && 'DensityMenu',
    ]}
    props={() => ({ enableFiltering: true, height: 260 })}
    custom={{
      render: (props, { search, filters, chips, columns, density, place }) => {
        const tools = (
          <Group gap="xs" my="xs">
            {search && <GlobalSearch />}
            {filters && <FilterBuilderButton />}
            {columns && <ColumnManager />}
            {density && <DensityMenu />}
            {chips && <FilterChips includeSearch />}
          </Group>
        );
        return (
          <DataGridRoot data={manyPeople} columns={[]} {...props}>
            {place === 'above' && tools}
            <DataGridView />
            {place === 'below' && tools}
          </DataGridRoot>
        );
      },
      code: ({ search, filters, chips, columns, density, place }) => {
        const tools = [
          '  <Group>',
          search && '    <GlobalSearch />',
          filters && '    <FilterBuilderButton />',
          columns && '    <ColumnManager />',
          density && '    <DensityMenu />',
          chips && '    <FilterChips includeSearch />',
          '  </Group>',
        ].filter(Boolean);
        const view = '  <DataGridView />';
        return [
          '<DataGridRoot data={manyPeople} columns={columns} enableFiltering height={260}>',
          ...(place === 'above' ? [...tools, view] : [view, ...tools]),
          '</DataGridRoot>',
        ].join('\n');
      },
    }}
  />
);

export const exportPlayground = (
  <Playground
    title="Export"
    controls={{
      enableExport: toggle('Export menu', true, 'Adds the button to the toolbar.'),
      filename: textInput('File name', 'team', 'Without the ending.', { prop: 'exportOptions.filename' }),
      delimiter: choice('CSV separator', { ',': 'comma', ';': 'semicolon' }, ',', 'Some countries need a semicolon in Excel.', {
        prop: 'exportOptions.csv.delimiter',
      }),
      hideSalary: toggle('Leave out Salary', false, undefined, { prop: 'meta.exportable' }),
      enableRowSelection: toggle('Row selection', true, 'Adds “selected rows” to the menu.'),
    }}
    columns={({ hideSalary }) => [
      ...pick('name', 'role', 'city'),
      { ...column.salary, meta: { ...column.salary.meta, exportable: hideSalary ? false : undefined } },
    ]}
    props={({ enableExport, filename, delimiter, enableRowSelection }) => ({
      ...minimal,
      enableExport,
      enableRowSelection,
      exportOptions: enableExport ? { filename, csv: delimiter === ',' ? undefined : { delimiter } } : undefined,
    })}
  />
);

const STORE = 'docs-persistence-example';
export const persistencePlayground = (
  <Playground
    title="Remember the layout"
    hint="Sort a column or change a width, then reload the page or press the reset icon. The table comes back as you left it."
    remount
    controls={{
      on: toggle('Remember changes', true, undefined, { prop: 'persistState' }),
      storage: choice('How long', { local: 'until deleted', session: 'until the tab closes' }, 'local', undefined, {
        prop: 'persistState.storage',
      }),
      what: choice('What to remember', { all: 'standard set', sorting: 'only sorting' }, 'all', undefined, {
        prop: 'persistState.include',
      }),
      version: slider('Version', [1, 3, 1], 1, 'A new number ignores what was stored before.', { prop: 'persistState.version' }),
    }}
    gridImports={() => ['clearPersistedState']}
    above={({ log }, { storage }) => (
      <Button
        size="xs"
        variant="default"
        onClick={() => {
          clearPersistedState({ key: STORE, storage });
          log('Forgotten. Press the reset icon to see the original table.');
        }}
      >
        Forget stored layout
      </Button>
    )}
    aboveCode={({ storage }) =>
      `<Button onClick={() => clearPersistedState({ key: 'team-table', storage: '${storage}' })}>Forget stored layout</Button>`
    }
    columns={baseColumns}
    props={({ on, storage, what, version }) => ({
      enableColumnResizing: true,
      enableColumnOrdering: true,
      persistState: on
        ? {
            key: raw(STORE, "'team-table'"),
            storage: storage === 'local' ? undefined : storage,
            include: what === 'all' ? undefined : ['sorting'],
            version: version === 1 ? undefined : version,
          }
        : undefined,
    })}
  />
);
