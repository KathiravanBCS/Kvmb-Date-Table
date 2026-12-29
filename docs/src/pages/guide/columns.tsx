import { Button, Text } from '@mantine/core';
import type { Cell, CellContext, HeaderContext } from '@tanstack/react-table';
import { LinkCell, formatCurrency, formatDate } from '@kvmb/react-data-grid';
import { badgeCell, column, pick } from '../../guide/columns';
import { raw } from '../../guide/code';
import type { Person } from '../../guide/data';
import { guidePage } from '../../guide/Guide';
import { Playground, choice, slider, textInput, toggle } from '../../guide/Playground';

const noToolbar = { enableToolbar: false };

export const customCells = guidePage({
  slug: 'custom-cells',
  label: 'Custom cell content',
  description: 'Show a badge, a link, a button or any React component inside a cell.',
  keywords: ['cell', 'render', 'badge', 'link', 'button', 'LinkCell', 'createLinkColumn', 'accessorFn', 'default column render'],
  what: [
    'A column normally prints its value as text. Give it a `cell` function to draw something else. The function receives `getValue()` for this cell’s value and `row.original` for the complete row.',
    'If you only want different text, such as a currency, use `format` instead. It is shorter. See [Formatting values](format-values).',
  ],
  examples: [
    {
      title: 'Four ways to draw a cell',
      play: (
        <Playground
          title="Cell renderer"
          inlineColumns
          hint="Choose link or button and click it."
          controls={{
            view: choice(
              'Show the role as',
              ['text', 'badge', 'link', 'button'],
              'badge',
              'Changes the cell function of the Role column.',
              { prop: 'cell' },
            ),
            second: toggle('Two lines in one cell', false, 'Reads the city from the same row.', { prop: 'row.original' }),
          }}
          columns={({ view, second }, { log }) => [
            second
              ? {
                  accessorKey: 'name',
                  header: 'Name',
                  size: 200,
                  cell: raw(
                    ({ row }: CellContext<Person, unknown>) => (
                      <>
                        {row.original.name}
                        <Text size="xs" c="dimmed">
                          {row.original.city}
                        </Text>
                      </>
                    ),
                    '({ row }) => (\n  <>\n    {row.original.name}\n    <Text size="xs" c="dimmed">{row.original.city}</Text>\n  </>\n)',
                  ),
                }
              : column.name,
            {
              accessorKey: 'role',
              header: 'Role',
              cell: {
                text: undefined,
                badge: badgeCell,
                link: raw(
                  ({ row, getValue }: CellContext<Person, unknown>) => (
                    <LinkCell onClick={() => log(`Open ${row.original.name}`)}>{String(getValue())}</LinkCell>
                  ),
                  '({ row, getValue }) => (\n  <LinkCell onClick={() => openPerson(row.original)}>{getValue<string>()}</LinkCell>\n)',
                ),
                button: raw(
                  ({ row, getValue }: CellContext<Person, unknown>) => (
                    <Button size="compact-xs" variant="default" onClick={() => log(`Button of ${row.original.name}`)}>
                      {String(getValue())}
                    </Button>
                  ),
                  '({ row, getValue }) => (\n  <Button size="compact-xs" variant="default" onClick={() => openPerson(row.original)}>\n    {getValue<string>()}\n  </Button>\n)',
                ),
              }[view],
            },
            column.department,
          ]}
          props={({ second }) => ({ ...noToolbar, rowHeight: second ? 56 : undefined })}
        />
      ),
      note: 'In your project, `openPerson` is your own function. Sorting and filtering still use the raw value, so a badge column sorts like a text column.',
    },
    {
      title: 'A column without its own property',
      text: 'Use `accessorFn` to calculate a value from several fields. Such a column needs an `id`, because there is no property name to use.',
      play: (
        <Playground
          title="Calculated column"
          inlineColumns
          controls={{ months: slider('Months per year', [12, 14, 1], 12, 'Used to calculate the monthly pay.', { prop: 'accessorFn' }) }}
          columns={({ months }) => [
            column.name,
            column.salary,
            {
              id: 'monthly',
              header: 'Per month',
              accessorFn: raw((row: Person) => row.salary / months, `(row) => row.salary / ${months}`),
              meta: { filterVariant: 'number', format: column.salary.meta.format },
            },
          ]}
          props={() => noToolbar}
        />
      ),
    },
    {
      title: 'A column of links',
      text: '`createLinkColumn` saves the renderer when the whole cell is a link. Clicking such a link does not trigger `onRowClick`.',
      code: `import { createLinkColumn } from '@kvmb/react-data-grid';

createLinkColumn<Person>({
  accessorKey: 'name',
  header: 'Name',
  href: (row) => \`/people/\${row.id}\`,
  isDisabled: (row) => !row.active,
});`,
    },
  ],
  props: [
    ['cell', '({ getValue, row }) => ReactNode', '', 'Draws the cell.'],
    ['accessorFn', '(row) => value', '', 'Calculates the value. Needs `id`.'],
    ['header', 'string | (ctx) => ReactNode', '', 'Header text or component.'],
    ['meta.exportHeader', 'string', 'header', 'Header text for exports. Set it when `header` is a component.'],
  ],
  tips: [
    'Give buttons inside a clickable row `event.stopPropagation()`, otherwise the row click runs as well. `LinkCell` does this for you.',
    'Do not call React hooks directly in `cell`. Create a small component and return it.',
  ],
  next: ['format-values', 'row-clicks', 'row-actions'],
});

export const formatValues = guidePage({
  slug: 'format-values',
  label: 'Formatting values',
  description: 'Turn 52000 into $52,000 and 2024-03-05 into 5 March 2024 while your data stays untouched.',
  keywords: ['format', 'currency', 'date', 'number', 'percent', 'locale', 'formatCurrency', 'formatDate', 'formatNumber', 'formatPercent'],
  what: [
    'Keep plain values in your data: numbers as numbers, dates as `YYYY-MM-DD` text. Then sorting and filtering work. The `format` function in a column’s `meta` decides how the value is written on screen.',
    'Four helpers cover most cases: `formatCurrency`, `formatDate`, `formatNumber` and `formatPercent`.',
  ],
  examples: [
    {
      title: 'Pick a currency and a date style',
      play: (
        <Playground
          title="Formatting"
          inlineColumns
          controls={{
            currency: choice('Currency', ['USD', 'EUR', 'INR', 'JPY'], 'USD', 'Changes the symbol.', { prop: 'formatCurrency' }),
            locale: choice(
              'Number and date style',
              { 'en-US': 'US', 'en-GB': 'UK', 'de-DE': 'German', 'en-IN': 'Indian' },
              'en-US',
              'Changes separators and date order.',
              { prop: 'locale' },
            ),
            dateStyle: choice('Date length', ['short', 'medium', 'long'], 'medium', undefined, { prop: 'formatDate' }),
          }}
          columns={({ currency, locale, dateStyle }) => [
            column.name,
            {
              accessorKey: 'salary',
              header: 'Salary',
              meta: {
                align: 'right',
                format: raw(
                  (v: unknown) => formatCurrency(v, currency, locale),
                  `(value) => formatCurrency(value, '${currency}', '${locale}')`,
                ),
              },
            },
            {
              accessorKey: 'startDate',
              header: 'Start date',
              meta: {
                format: raw(
                  (v: unknown) => formatDate(v, locale, { dateStyle }),
                  `(value) => formatDate(value, '${locale}', { dateStyle: '${dateStyle}' })`,
                ),
              },
            },
            { accessorKey: 'bonus', header: 'Bonus', meta: { filterVariant: 'percent' } },
          ]}
          props={({ locale }) => ({ ...noToolbar, locale })}
        />
      ),
      note: 'The Bonus column has no `format`. With `filterVariant: "percent"` the table writes 0.05 as 5% by itself.',
    },
  ],
  props: [
    ['meta.format', '(value, row) => ReactNode', '', 'Writes the value. Ignored when the column has a `cell` function.'],
    ['locale', 'string', 'browser', 'Language tag for all numbers and dates the table formats itself, e.g. `en-IN`.'],
  ],
  tips: [
    'Without `format`, numbers get thousands separators, booleans become Yes or No, and lists are joined with commas.',
    'Do not store formatted text such as "$52,000" in your data. It sorts alphabetically, so $9 comes after $52,000.',
    'Exports use the raw value. See [Export](export) for number formats in Excel.',
  ],
  next: ['localization', 'custom-cells', 'cell-styles'],
});

export const defaultColumns = guidePage({
  slug: 'default-columns',
  label: 'Default column options',
  description: 'Write an option once and apply it to every column.',
  keywords: ['defaultColumn', 'default column properties', 'minSize', 'maxSize', 'shared'],
  what: [
    '`defaultColumn` is a column definition without a data field. The table merges it into every column, and a column’s own options win.',
  ],
  examples: [
    {
      title: 'Set a default, override it once',
      text: 'The City column sets its own `size` of 200, so the slider does not change it.',
      play: (
        <Playground
          title="Default column options"
          controls={{
            size: slider('Default width', [90, 260, 10], 130, 'Applies to Name, Role and Department.', { prop: 'defaultColumn.size' }),
            enableSorting: toggle('Sorting by default', true, 'Turns sorting on or off for all columns.', {
              prop: 'defaultColumn.enableSorting',
            }),
          }}
          inlineColumns
          columns={[
            { accessorKey: 'name', header: 'Name' },
            { accessorKey: 'role', header: 'Role' },
            { accessorKey: 'department', header: 'Department' },
            { accessorKey: 'city', header: 'City', size: 200 },
          ]}
          props={({ size, enableSorting }) => ({
            ...noToolbar,
            layoutMode: 'fixed',
            defaultColumn: { size, enableSorting: enableSorting ? undefined : false },
          })}
        />
      ),
    },
  ],
  props: [['defaultColumn', 'Partial<ColumnDef>', '{ size: 160, minSize: 48, maxSize: 2000 }', 'Options merged into every column.']],
  tips: [
    'A `meta` object on a column replaces the default `meta` completely; the two are not merged.',
    'Keep the object outside your component or in `useMemo`.',
  ],
  next: ['columns', 'column-resizing'],
});

export const cellStyles = guidePage({
  slug: 'cell-styles',
  label: 'Styling cells and headers',
  description: 'Colour a cell by its value, or highlight a whole column.',
  keywords: ['cellStyle', 'cellClassName', 'headerStyle', 'headerClassName', 'footerStyle', 'conditional formatting', 'highlight'],
  what: [
    '`meta.cellStyle` accepts a style object for every cell of a column, or a function that looks at the value and returns a style. `meta.headerStyle` does the same for the header.',
  ],
  when: ['you want numbers above a limit to stand out', 'one column is more important than the others'],
  examples: [
    {
      title: 'Colour by value',
      play: (
        <Playground
          title="Conditional cell style"
          inlineColumns
          controls={{
            limit: slider('Highlight salaries from', [45000, 95000, 5000], 70000, 'Cells at or above this value are coloured.', {
              prop: 'meta.cellStyle',
            }),
            color: choice('Colour', ['teal', 'orange', 'grape'], 'teal', undefined, { prop: null }),
            header: toggle('Style the header too', false, undefined, { prop: 'meta.headerStyle' }),
          }}
          columns={({ limit, color, header }) => [
            ...pick('name', 'role', 'city'),
            {
              ...column.salary,
              meta: {
                ...column.salary.meta,
                cellStyle: raw(
                  (cell: Cell<Person, unknown>) =>
                    Number(cell.getValue()) >= limit ? { background: `var(--mantine-color-${color}-light)`, fontWeight: 600 } : undefined,
                  `(cell) =>\n  Number(cell.getValue()) >= ${limit}\n    ? { background: 'var(--mantine-color-${color}-light)', fontWeight: 600 }\n    : undefined`,
                ),
                headerStyle: header ? { background: `var(--mantine-color-${color}-light)` } : undefined,
              },
            },
          ]}
          props={() => noToolbar}
        />
      ),
    },
  ],
  props: [
    ['meta.cellStyle', 'CSSProperties | (cell) => CSSProperties', '', 'Inline style for body cells.'],
    ['meta.cellClassName', 'string | (cell) => string', '', 'CSS class for body cells.'],
    ['meta.headerStyle / headerClassName', 'CSSProperties / string', '', 'Header cell of this column.'],
    ['meta.footerStyle / footerClassName', 'CSSProperties / string', '', 'Footer cell of this column.'],
    ['meta.align', "'left' | 'center' | 'right'", 'left, numbers right', 'Text alignment.'],
  ],
  tips: [
    'Use Mantine colour variables such as `var(--mantine-color-teal-light)`. They adapt to dark mode.',
    'Do not rely on colour alone; add an icon or text for people who cannot see the difference.',
  ],
  next: ['row-styling', 'styles-api'],
});

export const columnGroups = guidePage({
  slug: 'column-groups',
  label: 'Column groups',
  description: 'Put related columns under a shared heading that can be collapsed.',
  keywords: ['group', 'grouping', 'nested header', 'collapsible', 'visibleWhen', 'collapsedColumnGroups'],
  what: [
    'A column group is a column that has a `columns` list instead of a data field. Its header is drawn above its children.',
    'Set `meta.collapsible` and the group gets a small arrow that hides its columns.',
  ],
  examples: [
    {
      title: 'Group and collapse',
      steps: [
        'Turn on **Collapsible** and click the arrow in the Pay header.',
        'Add the summary column. It replaces the hidden columns while the group is collapsed.',
      ],
      play: (
        <Playground
          title="Column groups"
          remount
          inlineColumns
          controls={{
            collapsible: toggle('Collapsible', true, 'Adds the arrow to the group header.', { prop: 'meta.collapsible' }),
            defaultCollapsed: toggle('Start collapsed', false, undefined, { prop: 'meta.defaultCollapsed' }),
            summary: toggle('Summary column', true, 'Visible only while the group is collapsed.', { prop: 'meta.visibleWhen' }),
          }}
          columns={({ collapsible, defaultCollapsed, summary }) => [
            column.name,
            { id: 'job', header: 'Job', columns: pick('role', 'department') },
            {
              id: 'pay',
              header: 'Pay',
              meta: collapsible ? { collapsible, defaultCollapsed: defaultCollapsed || undefined } : undefined,
              columns: [
                column.salary,
                column.bonus,
                ...(summary && collapsible
                  ? [
                      {
                        id: 'total',
                        header: 'Total pay',
                        size: 130,
                        accessorFn: raw((row: Person) => row.salary * (1 + row.bonus), '(row) => row.salary * (1 + row.bonus)'),
                        meta: { filterVariant: 'number', format: column.salary.meta.format, visibleWhen: 'collapsed' },
                      },
                    ]
                  : []),
              ],
            },
          ]}
          props={() => noToolbar}
        />
      ),
    },
    {
      title: 'Collapse groups from your code',
      code: `// Let the table decide, but choose the start
<DataGrid defaultCollapsedColumnGroups={{ pay: true }} … />

// Or use a button
apiRef.current?.setColumnGroupCollapsed('pay', true);
apiRef.current?.setAllColumnGroupsCollapsed(false);`,
    },
  ],
  props: [
    ['columns', 'ColumnDef[]', '', 'Children of the group. Use it instead of `accessorKey`.'],
    ['id', 'string', '', 'Give every group a fixed `id` so its state can be found.'],
    ['meta.collapsible', 'boolean', 'false', 'Shows the collapse arrow.'],
    ['meta.defaultCollapsed', 'boolean', 'false', 'Starts collapsed.'],
    ['meta.visibleWhen', "'expanded' | 'collapsed' | 'always'", "'expanded'", 'On a child column: when it is shown.'],
    ['collapsedColumnGroups', 'Record<string, boolean>', '', 'Controlled state by group id, with `onCollapsedColumnGroupsChange`.'],
  ],
  tips: [
    'If collapsing would hide every column, the first one stays visible.',
    'Columns cannot be dragged to a new place in the header while the table has groups.',
  ],
  next: ['column-visibility', 'recipes'],
});

type Totals = 'sum' | 'average' | 'highest';
const totals: Record<Totals, { live: (v: number[]) => number; code: string }> = {
  sum: { live: (v) => v.reduce((a, b) => a + b, 0), code: 'values.reduce((a, b) => a + b, 0)' },
  average: {
    live: (v) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0),
    code: 'values.reduce((a, b) => a + b, 0) / (values.length || 1)',
  },
  highest: { live: (v) => Math.max(0, ...v), code: 'Math.max(0, ...values)' },
};

export const footerTotals = guidePage({
  slug: 'footer-totals',
  label: 'Footer and totals',
  description: 'Add a summary row with sums, averages or counts below the table.',
  keywords: ['footer', 'total', 'sum', 'average', 'count', 'showFooter', 'summary'],
  what: [
    'Give a column a `footer` and the table draws a footer row. A footer can be plain text or a function that calculates something from the rows.',
    'The function receives the table, so it can count the rows that match the current filter.',
  ],
  examples: [
    {
      title: 'Calculate a total',
      steps: ['Search for `Sales` and watch the total change.', 'Choose another calculation.'],
      play: (
        <Playground
          title="Footer"
          inlineColumns
          controls={{
            kind: choice('Calculation', ['sum', 'average', 'highest'], 'sum', undefined, { prop: 'footer' }),
            showFooter: toggle('Show the footer', true, 'On automatically as soon as a column has a footer.'),
          }}
          columns={({ kind }) => [
            {
              ...column.name,
              footer: raw(
                ({ table }: HeaderContext<Person, unknown>) => `${table.getFilteredRowModel().rows.length} people`,
                '({ table }) => `${table.getFilteredRowModel().rows.length} people`',
              ),
            },
            column.department,
            {
              ...column.salary,
              footer: raw(
                ({ table }: HeaderContext<Person, unknown>) =>
                  formatCurrency(totals[kind].live(table.getFilteredRowModel().rows.map((r) => r.original.salary)), 'USD', 'en-US', {
                    maximumFractionDigits: 0,
                  }),
                `({ table }) => {\n  const values = table.getFilteredRowModel().rows.map((row) => row.original.salary);\n  return formatCurrency(${totals[kind].code}, 'USD', 'en-US', { maximumFractionDigits: 0 });\n}`,
              ),
            },
          ]}
          props={({ showFooter }) => ({ enableFiltering: true, showFooter: showFooter ? undefined : raw(false, 'false') })}
        />
      ),
    },
  ],
  props: [
    ['footer', 'string | ({ table }) => ReactNode', '', 'Column option. Content of the footer cell.'],
    ['showFooter', 'boolean', 'automatic', 'Shows or hides the footer row.'],
    ['meta.footerStyle', 'CSSProperties', '', 'Style of the footer cell.'],
  ],
  tips: [
    '`getFilteredRowModel()` covers every page. Use `getRowModel()` to total only the rows on the current page.',
    'With server-side pagination the table only knows the loaded rows. Ask your server for the total.',
  ],
  next: ['filtering', 'export'],
});

export const columnVisibility = guidePage({
  slug: 'column-visibility',
  label: 'Hiding columns',
  description: 'Let users choose which columns they see, and start with some of them hidden.',
  keywords: ['hide', 'show', 'toggle', 'visibility', 'enableHiding', 'columnVisibility', 'columnManager', 'locked'],
  what: [
    'The **Columns** button in the toolbar lists all columns with a checkbox. It is on by default. A hidden column is not deleted: it can still be shown again and the data stays the same.',
  ],
  examples: [
    {
      title: 'Choose what can be hidden',
      steps: [
        'Press **Columns** above the table and untick a column.',
        'Turn on **Lock the Name column** and look at it in the list again.',
      ],
      play: (
        <Playground
          title="Column visibility"
          remount
          inlineColumns
          controls={{
            enableHiding: toggle('Allow hiding', true, 'Shows the Columns button and the menu entry.'),
            hideCity: toggle('Start with City hidden', false, undefined, { prop: 'defaultColumnVisibility' }),
            locked: toggle('Lock the Name column', false, 'It can no longer be hidden or moved.', { prop: 'meta.locked' }),
            variant: choice('Column list', ['popover', 'panel'], 'popover', 'A small window, or a panel beside the rows.', {
              prop: 'columnManager',
            }),
          }}
          columns={({ locked }) => [{ ...column.name, meta: locked ? { locked } : undefined }, ...pick('role', 'department', 'city')]}
          props={({ enableHiding, hideCity, variant }) => ({
            enableHiding,
            enableDensityToggle: false,
            defaultColumnVisibility: hideCity ? { city: false } : undefined,
            columnManager: variant === 'panel' ? { variant } : undefined,
          })}
        />
      ),
    },
  ],
  props: [
    ['enableHiding', 'boolean', 'true', 'Table prop. Also available on a single column.'],
    ['defaultColumnVisibility', 'Record<string, boolean>', '{}', 'Start value by column id. `false` hides a column.'],
    ['columnVisibility / onColumnVisibilityChange', 'Record<string, boolean>', '', 'Controlled state.'],
    [
      'columnManager',
      '{ variant, position, searchable, title, width, defaultOpened }',
      "{ variant: 'popover' }",
      'How the column list is shown.',
    ],
    ['meta.locked', 'boolean', 'false', 'Users cannot hide or move the column.'],
  ],
  tips: [
    'The column id is the `accessorKey`. For nested keys the dot becomes an underscore: `location.city` has the id `location_city`.',
    'Combine it with [saved state](persistence) so the choice survives a reload.',
  ],
  next: ['column-ordering', 'persistence'],
});

export const columnResizing = guidePage({
  slug: 'column-resizing',
  label: 'Resizing columns',
  description: 'Set widths in code and let users drag the edge of a header.',
  keywords: ['resize', 'width', 'size', 'minSize', 'maxSize', 'enableColumnResizing', 'columnSizing'],
  what: [
    'Each column has a `size` in pixels. With `enableColumnResizing` users can drag the right edge of a header. Double-click the edge to go back to the original width.',
  ],
  examples: [
    {
      title: 'Drag a header edge',
      steps: [
        'Move the pointer to the right edge of the Name header and drag.',
        'Raise the smallest width and try to make the column narrower than that.',
      ],
      play: (
        <Playground
          title="Column resizing"
          inlineColumns
          controls={{
            enableColumnResizing: toggle('Allow resizing', true),
            minSize: slider('Smallest width', [60, 200, 10], 100, 'Applies to the Name column.'),
            maxSize: slider('Largest width', [220, 500, 20], 400, 'Applies to the Name column.'),
            layoutMode: choice('Layout mode', ['fill', 'fixed'], 'fixed', 'fixed keeps exact widths while you drag.'),
          }}
          columns={({ minSize, maxSize }) => [{ ...column.name, minSize, maxSize }, ...pick('role', 'city')]}
          props={({ enableColumnResizing, layoutMode }) => ({ ...noToolbar, enableColumnResizing, layoutMode })}
        />
      ),
    },
  ],
  props: [
    ['enableColumnResizing', 'boolean', 'false', 'Table prop. Turns dragging on.'],
    ['size / minSize / maxSize', 'number', '160 / 48 / 2000', 'Column options, in px.'],
    ['enableResizing', 'boolean', 'true', 'Column option. `false` fixes one column.'],
    ['defaultColumnSizing', 'Record<string, number>', '{}', 'Start widths by column id.'],
    ['columnSizing / onColumnSizingChange', 'Record<string, number>', '', 'Controlled widths.'],
  ],
  tips: [
    'Keyboard: focus a header and press Alt with the left or right arrow.',
    'In `fill` mode the remaining space is shared, so neighbouring columns move as well.',
  ],
  next: ['column-pinning', 'persistence'],
});

export const columnOrdering = guidePage({
  slug: 'column-ordering',
  label: 'Reordering columns',
  description: 'Let users drag columns into the order they prefer.',
  keywords: ['reorder', 'order', 'drag columns', 'enableColumnOrdering', 'columnOrder', 'move'],
  what: [
    'Columns appear in the order of your `columns` array. With `enableColumnOrdering` users can change that order by dragging, in the header or in the Columns list.',
  ],
  examples: [
    {
      title: 'Drag a column',
      steps: [
        'Move the pointer over the Role header, grab the dotted handle and drag it.',
        'Or press **Columns** and drag a line in the list.',
        'Lock the Name column to keep it in place.',
      ],
      play: (
        <Playground
          title="Column order"
          remount
          inlineColumns
          controls={{
            enableColumnOrdering: toggle('Allow reordering', true, 'Shows the drag handles.'),
            custom: toggle('Start with City first', false, undefined, { prop: 'defaultColumnOrder' }),
            locked: toggle('Lock the Name column', false, undefined, { prop: 'meta.locked' }),
          }}
          columns={({ locked }) => [{ ...column.name, meta: locked ? { locked } : undefined }, ...pick('role', 'department', 'city')]}
          props={({ enableColumnOrdering, custom }) => ({
            enableColumnOrdering,
            enableDensityToggle: false,
            defaultColumnOrder: custom ? ['city', 'name', 'role', 'department'] : undefined,
          })}
        />
      ),
    },
  ],
  props: [
    ['enableColumnOrdering', 'boolean', 'false', 'Turns dragging on.'],
    ['defaultColumnOrder', 'string[]', '[]', 'Column ids in the order you want at the start.'],
    ['columnOrder / onColumnOrderChange', 'string[]', '', 'Controlled order.'],
    ['meta.locked', 'boolean', 'false', 'The column cannot be moved or hidden.'],
  ],
  tips: [
    'Pinned columns and columns under [group headers](column-groups) cannot be dragged in the header.',
    'Keyboard: focus the handle, press Space, move with the arrow keys and press Space again.',
  ],
  next: ['column-pinning', 'drag-and-drop'],
});

export const columnPinning = guidePage({
  slug: 'column-pinning',
  label: 'Pinning columns',
  description: 'Keep important columns in view while the others scroll sideways.',
  keywords: ['pin', 'freeze', 'sticky column', 'pinning the last column', 'enableColumnPinning', 'columnPinning', 'pinned'],
  what: ['A pinned column sticks to the left or right edge. It is the same idea as freezing a column in a spreadsheet.'],
  when: [
    'the table is wider than the screen and rows are hard to identify without the name',
    'an amount or action should always be reachable on the right',
  ],
  examples: [
    {
      title: 'Pin and scroll sideways',
      steps: ['Scroll the table to the right. The pinned columns stay.', 'Open the ⋮ menu in the Role header and choose **Pin to left**.'],
      play: (
        <Playground
          title="Column pinning"
          remount
          controls={{
            left: toggle('Pin Name to the left', true, undefined, { prop: 'defaultColumnPinning.left' }),
            right: toggle('Pin Salary to the right', true, undefined, { prop: 'defaultColumnPinning.right' }),
            enableColumnPinning: toggle('Users can pin', true, 'Adds the entries to the column menu.'),
          }}
          columns={pick('name', 'role', 'department', 'city', 'startDate', 'about', 'salary')}
          props={({ left, right, enableColumnPinning }) => ({
            ...noToolbar,
            layoutMode: 'fixed',
            enableColumnPinning,
            defaultColumnPinning: left || right ? { left: left ? ['name'] : undefined, right: right ? ['salary'] : undefined } : undefined,
          })}
        />
      ),
    },
    {
      title: 'Pin inside the column definition',
      text: 'For a column that is always pinned at the start, `meta.pinned` is shorter.',
      code: `{ accessorKey: 'name', header: 'Name', meta: { pinned: 'left' } }`,
    },
  ],
  props: [
    ['enableColumnPinning', 'boolean', 'false', 'Adds pin entries to the column menu.'],
    ['meta.pinned', "'left' | 'right'", '', 'Start position of one column.'],
    ['defaultColumnPinning', '{ left?: string[]; right?: string[] }', '', 'Start position by column id. Wins over `meta.pinned`.'],
    ['columnPinning / onColumnPinningChange', '{ left?, right? }', '', 'Controlled pinning.'],
  ],
  tips: [
    'Pin one or two columns. If the pinned columns fill the screen there is no room left to scroll.',
    'Checkbox, drag and row menu columns are always pinned.',
  ],
  next: ['column-management', 'row-actions'],
});

/** Examples added to pages that existed before the guide. */
export const columnPropertiesPlayground = (
  <Playground
    title="Column properties"
    inlineColumns
    controls={{
      header: textInput('Header', 'City', 'The text above the column.'),
      size: slider('Width', [80, 320, 10], 160, 'In pixels.'),
      align: choice('Alignment', ['left', 'center', 'right'], 'left', undefined, { prop: 'meta.align' }),
      enableSorting: toggle('Can be sorted', true, 'Off: clicking the header does nothing.'),
      enableHiding: toggle('Can be hidden', true, 'Off: no Hide entry in the column menu.'),
      badge: toggle('Draw as a badge', false, undefined, { prop: 'cell' }),
    }}
    columns={({ header, size, align, enableSorting, enableHiding, badge }) => [
      column.name,
      column.role,
      {
        accessorKey: 'city',
        header,
        size,
        enableSorting: enableSorting ? undefined : false,
        enableHiding: enableHiding ? undefined : false,
        meta: align === 'left' ? undefined : { align },
        cell: badge ? badgeCell : undefined,
      },
    ]}
    props={() => ({ ...noToolbar, layoutMode: 'fixed' })}
  />
);

export const columnManagementPlayground = (
  <Playground
    title="Column tools together"
    controls={{
      enableHiding: toggle('Hide', true, 'Columns button.'),
      enableColumnResizing: toggle('Resize', true, 'Drag header edges.'),
      enableColumnOrdering: toggle('Reorder', true, 'Drag header handles.'),
      enableColumnPinning: toggle('Pin', true, 'Column ⋮ menu.'),
    }}
    props={(v) => ({ ...v, enableDensityToggle: false })}
  />
);
