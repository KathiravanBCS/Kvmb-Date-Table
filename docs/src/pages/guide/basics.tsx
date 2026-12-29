import { Button } from '@mantine/core';
import { IconMoodEmpty } from '@tabler/icons-react';
import { pick } from '../../guide/columns';
import { raw } from '../../guide/code';
import { makePeople, manyPeople, people, type Person } from '../../guide/data';
import { guidePage } from '../../guide/Guide';
import { Playground, choice, slider, textInput, toggle } from '../../guide/Playground';

const twenty = makePeople(20);
const noToolbar = { enableToolbar: false };

export const firstTable = guidePage({
  slug: 'first-table',
  label: 'Your first table',
  description: 'Build a table in five small steps. Move the step control and watch the table and its code grow together.',
  keywords: ['tutorial', 'beginner', 'basic usage', 'start', 'data', 'columns'],
  what: [
    'A table needs two things: **rows** (your data) and **columns** (which part of each row to show, and how). Everything else on this site is an optional extra on top of those two.',
    'Rows are a plain array of objects. A column says which property to read with `accessorKey` and what to write in the header with `header`.',
  ],
  examples: [
    {
      title: 'Build it step by step',
      steps: [
        '**Step 1:** pass `data` and two columns. This is the smallest useful table.',
        '**Step 2:** add more columns. The order of the array is the order on screen.',
        '**Step 3:** format a value. The salary is still a number in your data; only its display changes.',
        '**Step 4:** set `getRowId` so the table can recognise a row after the data changes, and `height` so it scrolls inside its own box.',
        '**Step 5:** switch on features with `enable…` props. Search, paging and checkboxes each take one line.',
      ],
      play: (
        <Playground
          title="Five steps to a working table"
          controls={{
            step: choice('Step', ['1', '2', '3', '4', '5'], '1', 'Go from the smallest table to a complete one.', { prop: null }),
          }}
          inlineColumns
          data={({ step }) => (Number(step) >= 4 ? raw(manyPeople, 'manyPeople') : raw(people, 'people'))}
          columns={({ step }) => {
            const n = Number(step);
            if (n === 1) return pick('name', 'role');
            const [name, role, department, city, salary] = pick('name', 'role', 'department', 'city', 'salary');
            return [name, role, department, city, n >= 3 ? salary : { accessorKey: 'salary', header: 'Salary', size: 120 }];
          }}
          props={({ step }) => {
            const n = Number(step);
            return {
              enableToolbar: n >= 5,
              getRowId: n >= 4 ? raw((row: Person) => row.id, '(row) => row.id') : undefined,
              height: n >= 4 ? 320 : undefined,
              enableFiltering: n >= 5,
              enablePagination: n >= 5,
              enableRowSelection: n >= 5,
            };
          }}
        />
      ),
      note: 'The code below each example is complete. Copy `Demo.tsx` together with the files in the other tabs and it runs in your project.',
    },
  ],
  tips: [
    'Define `columns` outside your component, or wrap them in `useMemo`. A new array on every render makes the table redraw every row.',
    'The table shows a toolbar with density and column buttons by default. Most examples here hide it with `enableToolbar={false}` to keep the focus on one topic. See [Toolbar](toolbar).',
    'Nothing visible? Check that you import `@kvmb/react-data-grid/styles.css` after the Mantine styles. See [Getting started](getting-started).',
  ],
  next: ['how-it-works', 'table-properties', 'columns'],
});

export const howItWorks = guidePage({
  slug: 'how-it-works',
  label: 'How options are organised',
  description: 'Every option lives in one of three places: on the table, on a column, or in a column’s meta object.',
  keywords: ['props', 'meta', 'concept', 'mental model', 'controlled', 'default'],
  what: [
    'Knowing where an option belongs makes the rest of the documentation easy to read.',
    '**Table props** affect the whole table, such as `striped` or `enablePagination`. **Column options** come from TanStack Table and describe one column, such as `header` and `size`. **Column meta** holds the extras this grid adds to a column, such as `align` and `format`.',
  ],
  examples: [
    {
      title: 'One option in each place',
      text: 'Turn on one control at a time and look for the line that appears in the code.',
      play: (
        <Playground
          title="Table, column and meta"
          inlineColumns
          controls={{
            striped: toggle('Table prop', true, 'Shades every second row of the whole table.', { prop: 'striped' }),
            size: slider('Column option', [100, 320, 20], 180, 'Changes the width of the Name column.', { prop: 'size' }),
            align: choice('Column meta', ['left', 'center', 'right'], 'left', 'Moves the text of the Role column.', { prop: 'meta.align' }),
          }}
          columns={({ size, align }) => [
            { accessorKey: 'name', header: 'Name', size },
            { accessorKey: 'role', header: 'Role', meta: { align } },
            { accessorKey: 'city', header: 'City' },
          ]}
          props={({ striped }) => ({ ...noToolbar, striped, layoutMode: 'fixed' })}
        />
      ),
    },
    {
      title: 'Three names for the same setting',
      text: 'Settings that the user can change, such as the sort order, come in a family of three props. You only need one of them, or none.',
      steps: [
        '`defaultSorting` sets the starting value. After that the table looks after it.',
        '`sorting` together with `onSortingChange` hands control to you: the table shows exactly what you pass.',
        'Neither: the table starts empty and looks after everything itself.',
      ],
      code: `// The table keeps the state, you choose where it starts
<DataGrid data={people} columns={columns} defaultSorting={[{ id: 'name', desc: false }]} />

// You keep the state
const [sorting, setSorting] = useState<SortingState>([]);
<DataGrid data={people} columns={columns} sorting={sorting} onSortingChange={setSorting} />`,
      note: 'The same pattern works for filters, pagination, selection, column order, widths, pinning, density and expanded rows. [Controlled state](controlled-state) shows it live.',
    },
  ],
  tips: [
    'Boolean props that start with `enable` switch a feature on or off.',
    'Props that start with `on` are functions the table calls when something happens.',
    'Passing `sorting` without `onSortingChange` freezes the sort order, because nobody saves the change.',
  ],
  next: ['table-properties', 'columns', 'controlled-state'],
});

export const tableProperties = guidePage({
  slug: 'table-properties',
  label: 'Table properties',
  description: 'Borders, stripes, hover colour and density: the props that change how the whole table looks.',
  keywords: ['striped', 'border', 'withBorder', 'withColumnBorders', 'withRowBorders', 'highlightOnHover', 'density', 'appearance'],
  what: [
    'These props change the look of the table without touching your data or columns. They are all on/off switches except `density`, which sets how tightly the rows are packed.',
    'Colours come from your Mantine theme, so the table matches the rest of your app in light and dark mode.',
  ],
  when: [
    'rows are hard to follow across a wide table: try `striped`',
    'the table reads like a spreadsheet: try `withColumnBorders`',
    'the table sits inside a card that already has a border: turn `withBorder` off',
  ],
  examples: [
    {
      title: 'Change the look',
      play: (
        <Playground
          title="Table properties"
          controls={{
            striped: toggle('Striped', false, 'Shades every second row.'),
            highlightOnHover: toggle('Highlight on hover', true, 'Colours the row under the pointer.'),
            withBorder: toggle('Table border', true, 'Draws a frame around the table.'),
            withRowBorders: toggle('Row borders', true, 'Draws a line below each row.'),
            withColumnBorders: toggle('Column borders', false, 'Draws a line between columns.'),
            density: choice('Density', ['compact', 'standard', 'comfortable'], 'standard', 'Row height and padding.'),
          }}
          props={(v) => ({ ...noToolbar, ...v })}
        />
      ),
      note: 'A prop that keeps its default value is left out of the code. `withBorder` is on by default, so it only appears as `withBorder={false}` when you turn it off.',
    },
  ],
  props: [
    ['striped', 'boolean', 'false', 'Shades every second row.'],
    ['highlightOnHover', 'boolean', 'true', 'Colours the row under the pointer.'],
    ['withBorder', 'boolean', 'true', 'Frame around the table.'],
    ['withRowBorders', 'boolean', 'true', 'Lines between rows.'],
    ['withColumnBorders', 'boolean', 'false', 'Lines between columns.'],
    [
      'density',
      "'compact' | 'standard' | 'comfortable'",
      "'standard'",
      'Row height and padding. Use `defaultDensity` to only set the start value.',
    ],
  ],
  tips: [
    'Use either stripes or strong borders. Both together make a table look busy.',
    'If you pass `density`, the density button in the toolbar needs `onDensityChange` to work. Pass `defaultDensity` when users should be free to change it.',
    'To change colours, see [Styling parts of the table](styles-api).',
  ],
  next: ['row-height', 'styles-api', 'theming'],
});

export const rowHeight = guidePage({
  slug: 'row-height',
  label: 'Row height and long text',
  description: 'Fixed row heights, text that wraps, and rows that grow with their content.',
  keywords: ['rowHeight', 'wrapText', 'dynamicRowHeight', 'density', 'ellipsis', 'truncate', 'multiline'],
  what: [
    'By default every row has the same height and long text is cut off with “…”. That keeps a table easy to scan and fast.',
    'When people need to read the full text, let it wrap. The row then becomes as tall as its longest cell.',
  ],
  examples: [
    {
      title: 'Cut off or wrap',
      play: (
        <Playground
          title="Row height"
          controls={{
            wrapText: toggle('Wrap text', false, 'Shows long text on several lines.'),
            density: choice('Density', ['compact', 'standard', 'comfortable'], 'standard', 'Default heights: 32, 42 and 54 px.'),
            custom: toggle('Set my own height', false, 'Overrides the height that density gives.', { prop: 'rowHeight' }),
            rowHeight: slider('Row height in px', [28, 90, 2], 60, 'Used when the switch above is on.'),
          }}
          columns={pick('name', 'role', 'about')}
          props={({ custom, rowHeight: size, ...v }) => ({ ...noToolbar, ...v, rowHeight: custom ? size : undefined })}
        />
      ),
    },
    {
      title: 'Wrap one column only',
      text: 'Set `wrap` in a column’s `meta` and add `dynamicRowHeight` when you also use virtualization, so each row is measured.',
      play: (
        <Playground
          title="Wrap a single column"
          inlineColumns
          controls={{ wrap: toggle('Wrap the About column', true, 'The other columns stay on one line.', { prop: 'meta.wrap' }) }}
          columns={({ wrap }) => [
            ...pick('name', 'role'),
            { accessorKey: 'about', header: 'About', size: 220, meta: { wrap: wrap || undefined } },
          ]}
          props={({ wrap }) => ({ ...noToolbar, rowHeight: wrap ? 76 : undefined })}
        />
      ),
      note: 'Without `wrapText` the rows keep a fixed height, so this example gives them more room with `rowHeight`.',
    },
  ],
  props: [
    ['rowHeight', 'number', '32 / 42 / 54', 'Height in px. The default depends on `density`.'],
    ['wrapText', 'boolean', 'false', 'Wraps every cell and lets rows grow.'],
    ['dynamicRowHeight', 'boolean', 'false', 'Measures each row. Needed for virtualized rows with different heights.'],
    ['meta.wrap', 'boolean', 'wrapText', 'Wraps, or stops wrapping, a single column.'],
  ],
  tips: [
    'For tables with thousands of rows, fixed heights scroll most smoothly.',
    'For very long text, consider an [expandable row](expanding-rows) instead of a tall one.',
  ],
  next: ['table-height', 'expanding-rows'],
});

export const tableHeight = guidePage({
  slug: 'table-height',
  label: 'Height and scrolling',
  description: 'Let the table grow with its rows, or give it a fixed height with its own scrollbar and a sticky header.',
  keywords: ['height', 'maxHeight', 'scroll', 'stickyHeader', 'auto height', 'layoutMode', 'horizontal scroll'],
  what: [
    'Without a height the table is as tall as its rows and the page scrolls. With `height` or `maxHeight` the table gets its own scroll area and the header stays visible.',
    '`height` always takes that space. `maxHeight` lets the table be smaller when there are few rows.',
  ],
  examples: [
    {
      title: 'Compare the three modes',
      steps: [
        'Choose **height** and lower the number of rows: the box keeps its size.',
        'Choose **maxHeight** with few rows: the box shrinks to fit them.',
        'Scroll inside the table, then turn the sticky header off to see the difference.',
      ],
      play: (
        <Playground
          title="Height and sticky header"
          controls={{
            mode: choice('Height mode', ['auto', 'height', 'maxHeight'], 'height', 'auto means: no height prop at all.', {
              prop: 'height / maxHeight',
            }),
            size: slider('Size in px', [160, 480, 20], 280, 'Ignored in auto mode.', { prop: null }),
            rows: slider('Number of rows', [2, 20, 1], 20, 'Changes the data, not a prop.', { prop: null }),
            stickyHeader: toggle('Sticky header', true, 'Keeps the header in view while you scroll.'),
          }}
          outside={({ rows }) => `const rows = makePeople(${rows});`}
          data={({ rows }) => raw(twenty.slice(0, rows), 'rows')}
          props={({ mode, size, stickyHeader }) => ({ ...noToolbar, ...(mode === 'auto' ? {} : { [mode]: size }), stickyHeader })}
        />
      ),
    },
    {
      title: 'Width: fill or fixed',
      text: 'With `layoutMode="fill"` columns stretch to use the full width. With `"fixed"` they keep exactly their `size`, and the table scrolls sideways when they do not fit.',
      play: (
        <Playground
          title="Column widths"
          controls={{ layoutMode: choice('Layout mode', ['fill', 'fixed'], 'fill', 'Only three narrow columns are shown.') }}
          columns={pick('name', 'role', 'city')}
          props={(v) => ({ ...noToolbar, ...v })}
        />
      ),
    },
  ],
  props: [
    ['height', 'number | string', '', 'Fixed height of the scroll area. Numbers are px; strings such as `60vh` work too.'],
    ['maxHeight', 'number | string', '', 'Grows with the rows up to this height.'],
    ['stickyHeader', 'boolean', 'true', 'Keeps the header visible.'],
    ['layoutMode', "'fill' | 'fixed'", "'fill'", 'Stretch the columns or use their exact widths.'],
  ],
  tips: [
    '[Virtualization](virtualization) and [infinite scroll](infinite-scroll) need `height` or `maxHeight`.',
    '`height="100%"` only works when the parent element has a height itself.',
  ],
  next: ['virtualization', 'column-resizing'],
});

export const rowIds = guidePage({
  slug: 'row-ids',
  label: 'Row IDs',
  description: 'Tell the table how to recognise a row, so that selection and edits stay with the right record.',
  keywords: ['getRowId', 'id', 'key', 'non-standard record ids', 'composite'],
  what: [
    'The table needs a unique name for each row. It uses it to remember which rows are ticked, expanded or being edited.',
    'If your rows have an `id` property you are done: the table finds it. If the identifier has another name, or is made of two fields, pass `getRowId`.',
  ],
  examples: [
    {
      title: 'See why it matters',
      steps: [
        'Two rows are ticked: Asha Raman and Ben Carter.',
        'Press **Reverse the rows**. With an ID the ticks move with the people.',
        'Switch to **row position**, tick two rows and reverse again. Now the ticks stay in place and mark the wrong people.',
      ],
      play: (
        <Playground
          title="IDs keep the selection correct"
          remount
          initialState={false}
          controls={{
            source: choice(
              'Identify rows by',
              { id: 'own ID', index: 'row position' },
              'id',
              'Position is what you get when rows have no ID.',
              { prop: 'getRowId' },
            ),
          }}
          columns={pick('name', 'role', 'city')}
          setup={() =>
            'const [reversed, setReversed] = useState(false);\nconst rows = useMemo(() => (reversed ? [...people].reverse() : people), [reversed]);'
          }
          data={(_v, { state }) => raw(state ? [...people].reverse() : people, 'rows')}
          above={({ setState }) => (
            <Button size="xs" variant="default" onClick={() => setState((r) => !r)}>
              Reverse the rows
            </Button>
          )}
          aboveCode={() => '<Button onClick={() => setReversed((r) => !r)}>Reverse the rows</Button>'}
          props={({ source }) => ({
            ...noToolbar,
            getRowId:
              source === 'id'
                ? raw((row: Person) => row.id, '(row) => row.id')
                : raw((_row: Person, index: number) => String(index), '(_row, index) => String(index)'),
            enableRowSelection: true,
            defaultRowSelection: source === 'id' ? { p1: true, p2: true } : { 0: true, 1: true },
          })}
        />
      ),
    },
    {
      title: 'Other kinds of ID',
      code: `// The identifier has another name
getRowId={(row) => row.employeeNumber}

// The identifier is a number: turn it into text
getRowId={(row) => String(row.orderNo)}

// Two fields together are unique
getRowId={(row) => \`\${row.companyId}-\${row.employeeId}\`}`,
    },
  ],
  props: [['getRowId', '(row, index, parent?) => string', 'row.id, else the index', 'Returns a unique, stable text for a row.']],
  tips: [
    'IDs must be unique. Two rows with the same ID are ticked, edited and expanded together.',
    'Never return a random value: the row would lose its state on every render.',
  ],
  next: ['selection', 'editing'],
});

export const tableStates = guidePage({
  slug: 'table-states',
  label: 'Loading, empty and error',
  description: 'What the table shows while data is on its way, when there is none, and when a request fails.',
  keywords: ['loading', 'skeleton', 'empty state', 'no rows', 'error', 'retry', 'renderEmpty', 'renderError', 'onRetry'],
  what: [
    'Real data takes time and sometimes does not arrive. Pass the state of your request and the table shows the right message in the right place.',
  ],
  examples: [
    {
      title: 'Switch between states',
      play: (
        <Playground
          title="Table states"
          hint="Choose the error state and press Retry."
          controls={{
            view: choice(
              'State',
              { ready: 'ready', loading: 'loading, no rows yet', refresh: 'loading, rows visible', empty: 'empty', error: 'error' },
              'loading',
              'What your request is doing right now.',
              { prop: 'loading / error' },
            ),
            skeletonRows: slider('Placeholder rows', [2, 10, 1], 5, 'Grey bars while the first rows load.'),
            custom: toggle('Custom empty message', false, 'Replaces the text shown when there are no rows.', { prop: 'renderEmpty' }),
          }}
          columns={pick('name', 'role', 'city')}
          data={({ view }) => (view === 'ready' || view === 'refresh' ? raw(people, 'people') : raw([], '[]'))}
          props={({ view, skeletonRows, custom }, { log }) => ({
            ...noToolbar,
            loading: view === 'loading' || view === 'refresh',
            skeletonRows: view === 'loading' ? skeletonRows : undefined,
            error: view === 'error' ? 'The server did not answer' : undefined,
            onRetry: view === 'error' ? raw(() => log('Retry was pressed: load the data again here.'), '() => loadPeople()') : undefined,
            renderEmpty: custom
              ? raw(
                  () => (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <IconMoodEmpty size={18} aria-hidden /> No people yet. Add the first one.
                    </span>
                  ),
                  '() => <span>No people yet. Add the first one.</span>',
                )
              : undefined,
          })}
        />
      ),
      note: '`renderEmpty` receives `{ filtered }`. It is `true` when rows exist but none match the filters, so you can show a different message.',
    },
    {
      title: 'Change only the words',
      text: 'For a different text without a different design, use `labels`.',
      play: (
        <Playground
          title="Empty message"
          controls={{ noRows: textInput('Text', 'Nothing to show yet', 'Typed text appears in the table.', { prop: 'labels.noRows' }) }}
          columns={pick('name', 'role', 'city')}
          data={raw([], '[]')}
          props={({ noRows }) => ({ ...noToolbar, labels: { noRows } })}
        />
      ),
    },
  ],
  props: [
    ['loading', 'boolean', 'false', 'Placeholder rows when there is no data, otherwise a light overlay.'],
    ['skeletonRows', 'number', '8', 'Number of placeholder rows.'],
    ['error', 'ReactNode | Error', '', 'Shows an error message instead of the rows.'],
    ['onRetry', '() => void', '', 'Adds a Retry button to the error message.'],
    ['renderEmpty', '({ filtered }) => ReactNode', '', 'Your own empty message.'],
    ['renderError', '(error) => ReactNode', '', 'Your own error message.'],
  ],
  tips: [
    'Clear `error` when you retry, otherwise the message stays.',
    'Keep the old rows in `data` while you refresh: people can go on reading under the overlay.',
  ],
  next: ['async-data', 'localization'],
});
