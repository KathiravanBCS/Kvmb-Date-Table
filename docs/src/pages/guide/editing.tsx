import { Button, Rating } from '@mantine/core';
import type { CellContext } from '@tanstack/react-table';
import type { CellEditorProps, CellRange, ContextMenuContext } from '@kvmb/react-data-grid';
import { column, pick } from '../../guide/columns';
import { raw, type Spec } from '../../guide/code';
import { people, type Person } from '../../guide/data';
import { guidePage } from '../../guide/Guide';
import { Playground, choice, slider, toggle } from '../../guide/Playground';

const noToolbar = { enableToolbar: false };
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const saveSetup =
  'const [rows, setRows] = useState(people);\nconst save = (updated: Person) => setRows((rows) => rows.map((r) => (r.id === updated.id ? updated : r)));';
type SetRows = (updater: (rows: Person[]) => Person[]) => void;
const replace = (setState: SetRows, updated: Person) => setState((rows) => rows.map((r) => (r.id === updated.id ? updated : r)));

export const validation = guidePage({
  slug: 'edit-validation',
  label: 'Checking edited values',
  description: 'Stop wrong input with a clear message, for one cell or for the whole row.',
  keywords: ['validate', 'validateRow', 'validation', 'error', 'required', 'async', 'rollback'],
  what: [
    'A column’s `meta.validate` function receives the new value. Return a message to refuse it, or `null` to accept it. The message appears at the cell and nothing is saved.',
    '`validateRow` checks several fields together and returns messages by column ID.',
  ],
  examples: [
    {
      title: 'Refuse wrong input',
      steps: [
        'Double-click a name, clear it and press Enter.',
        'Double-click a salary and enter a number below the limit.',
        'Press Escape to leave without saving.',
      ],
      play: (
        <Playground
          title="Validation"
          initialState={people}
          inlineColumns
          hint="Edit a cell. Accepted changes are listed here."
          controls={{
            required: toggle('Name is required', true, undefined, { prop: 'meta.validate' }),
            min: slider('Lowest salary', [0, 60000, 5000], 30000, undefined, { prop: 'meta.validate' }),
            slow: toggle('Ask a server first', false, 'The check takes a second, like a real request.', { prop: 'async' }),
          }}
          setup={() => saveSetup}
          data={(_v, { state }) => raw(state, 'rows')}
          columns={({ required, min, slow }) => [
            {
              ...column.name,
              meta: required
                ? {
                    validate: raw(
                      (v: unknown) => (String(v ?? '').trim() ? null : 'Name is required'),
                      "(value) => (String(value ?? '').trim() ? null : 'Name is required')",
                    ),
                  }
                : undefined,
            },
            column.role,
            {
              ...column.salary,
              meta: {
                ...column.salary.meta,
                validate: slow
                  ? raw(async (v: unknown) => {
                      await wait(1000);
                      return Number(v) >= min ? null : `At least ${min}`;
                    }, `async (value) => {\n  const allowed = await api.checkSalary(value); // your request\n  return allowed ? null : 'At least ${min}';\n}`)
                  : raw(
                      (v: unknown) => (Number(v) >= min ? null : `At least ${min}`),
                      `(value) => (Number(value) >= ${min} ? null : 'At least ${min}')`,
                    ),
              },
            },
          ]}
          props={(_v, { setState, log }) => ({
            ...noToolbar,
            enableEditing: true,
            onRowUpdate: raw((updated: Person) => {
              replace(setState, updated);
              log(`Saved ${updated.name}, ${updated.salary}`);
            }, '(updated) => save(updated)'),
          })}
        />
      ),
    },
    {
      title: 'Check fields together',
      code: `validateRow={(row) =>
  row.endDate < row.startDate ? { endDate: 'Must be after the start date' } : null
}`,
    },
    {
      title: 'When saving fails',
      text: 'Throw an error in `onRowUpdate` and the old value comes back with an error mark. Try it by turning the failure on.',
      play: (
        <Playground
          title="Failed save"
          initialState={people}
          controls={{
            fail: toggle('Server refuses', true, undefined, { prop: 'throw' }),
            optimisticUpdates: toggle('Show the new value at once', true, 'Off: the editor stays open until the server answers.'),
          }}
          setup={() => saveSetup}
          data={(_v, { state }) => raw(state, 'rows')}
          columns={pick('name', 'role', 'city')}
          hint="Double-click a cell, change it and press Enter."
          props={({ fail, optimisticUpdates }, { setState, log }) => ({
            ...noToolbar,
            enableEditing: true,
            optimisticUpdates,
            onRowUpdate: raw(
              async (updated: Person) => {
                await wait(800);
                if (fail) throw new Error('The server refused the change');
                replace(setState, updated);
                log(`Saved ${updated.name}`);
              },
              fail
                ? "async (updated) => {\n  await api.save(updated); // rejects: 'The server refused the change'\n  save(updated);\n}"
                : 'async (updated) => {\n  await api.save(updated);\n  save(updated);\n}',
            ),
            onEditError: raw((error: Error) => log(`Not saved: ${error.message}`), '(error) => showMessage(String(error))'),
          })}
        />
      ),
    },
  ],
  props: [
    ['meta.validate', '(value, row) => string | null', '', 'Checks one cell. May be `async`.'],
    ['validateRow', '(row) => Record<string, string> | null', '', 'Checks the row. Messages by column ID.'],
    ['onRowUpdate', '(row, { rowId, originalRow, changes }) => …', '', 'Save here. Throw to undo the change.'],
    ['optimisticUpdates', 'boolean', 'true', 'Show the new value before the save has finished.'],
    ['onEditError', '(error, row) => void', '', 'Runs when saving failed.'],
  ],
  tips: [
    'Say what to do in the message: “Enter at least 30000” helps more than “Invalid”.',
    'Always check again on the server. Browser checks help people but do not protect your data.',
  ],
  next: ['editors', 'server-side'],
});

function RatingEditor({ value, onChange, label }: CellEditorProps<Person>) {
  return <Rating value={Number(value)} onChange={onChange} aria-label={label} />;
}

export const editors = guidePage({
  slug: 'editors',
  label: 'Cell editors',
  description: 'Choose the input people see while editing: text, number, list, date, checkbox, or your own component.',
  keywords: ['editor', 'select', 'date', 'checkbox', 'textarea', 'custom editor', 'CellEditorProps', 'editorOptions'],
  what: [
    'The table picks an editor from the column’s `filterVariant`: a number column gets a number input, a date column a date picker. Set `meta.editor` to choose another one.',
  ],
  examples: [
    {
      title: 'Try the built-in editors',
      steps: ['Choose an editor.', 'Double-click a cell in the **Value** column.'],
      play: (
        <Playground
          title="Built-in editors"
          remount
          initialState={people}
          inlineColumns
          controls={{
            editor: choice(
              'Editor',
              ['text', 'textarea', 'number', 'percent', 'select', 'checkbox', 'date'],
              'select',
              'Each one edits a matching field.',
              { prop: 'meta.editor' },
            ),
            moveDownOnEnter: toggle('Enter moves down', false, 'Handy for filling a column.'),
          }}
          setup={() => saveSetup}
          data={(_v, { state }) => raw(state, 'rows')}
          columns={({ editor }) => {
            const field = {
              text: 'name',
              textarea: 'about',
              number: 'salary',
              percent: 'bonus',
              select: 'role',
              checkbox: 'active',
              date: 'startDate',
            }[editor] as keyof typeof column;
            return [
              { id: 'person', header: 'Person', accessorFn: raw((row: Person) => row.name, '(row) => row.name') },
              {
                ...column[field],
                header: 'Value',
                size: 260,
                meta: {
                  ...((column[field] as Spec).meta as object | undefined),
                  editor,
                  editorOptions:
                    editor === 'select' ? ['Engineer', 'Designer', 'Manager', 'Analyst'].map((r) => ({ value: r, label: r })) : undefined,
                },
              },
            ];
          }}
          props={({ moveDownOnEnter }, { setState }) => ({
            ...noToolbar,
            enableEditing: true,
            moveDownOnEnter,
            onRowUpdate: raw((updated: Person) => replace(setState, updated), '(updated) => save(updated)'),
          })}
        />
      ),
      note: 'The Person column cannot be edited, because the table does not know where to write the result of an `accessorFn`. Add `meta.setValue` to make such a column editable.',
    },
    {
      title: 'Your own editor',
      text: 'An editor is a component that receives `value` and calls `onChange`. Set it as `meta.editor`.',
      play: (
        <Playground
          title="Custom editor"
          remount
          initialState={people.map((p, i) => ({ ...p, bonus: (i % 5) + 1 }))}
          inlineColumns
          hint="Double-click the stars, choose a rating, then click outside."
          controls={{ custom: toggle('Use the star editor', true, 'Off: the standard number input.', { prop: 'meta.editor' }) }}
          gridImports={({ custom }) => [custom && 'type CellEditorProps']}
          outside={({ custom }) =>
            custom
              ? `function RatingEditor({ value, onChange, label }: CellEditorProps<Person>) {
  return <Rating value={Number(value)} onChange={onChange} aria-label={label} />;
}`
              : ''
          }
          setup={() => saveSetup}
          data={(_v, { state }) => raw(state, 'rows')}
          columns={({ custom }) => [
            column.name,
            {
              accessorKey: 'bonus',
              header: 'Rating',
              cell: raw(
                ({ getValue }: CellContext<Person, unknown>) => <Rating value={Number(getValue())} readOnly />,
                '({ getValue }) => <Rating value={getValue<number>()} readOnly />',
              ),
              meta: { editor: custom ? raw(RatingEditor, 'RatingEditor') : 'number' },
            },
          ]}
          props={(_v, { setState }) => ({
            ...noToolbar,
            enableEditing: true,
            onRowUpdate: raw((updated: Person) => replace(setState, updated), '(updated) => save(updated)'),
          })}
        />
      ),
    },
  ],
  props: [
    [
      'meta.editor',
      "'text' | 'textarea' | 'number' | 'percent' | 'select' | 'multiSelect' | 'checkbox' | 'date' | 'datetime' | Component",
      'from filterVariant',
      'Input used while editing.',
    ],
    ['meta.editorOptions', '{ value, label }[]', 'filterOptions', 'Choices for lists.'],
    ['meta.editable', 'boolean | (row) => boolean', 'true', 'Turns editing off for a column or some rows.'],
    ['meta.parseValue', '(value) => value', '', 'Changes the input before it is stored.'],
    ['meta.setValue', '(row, value) => row', '', 'Writes the value into a copy of the row. Needed with `accessorFn`.'],
  ],
  tips: [
    'Call `onCommit()` in your editor to save at once, for example after a choice.',
    'In a textarea, Shift+Enter starts a new line and Enter saves.',
  ],
  next: ['edit-validation', 'cell-selection'],
});

export const cellSelection = guidePage({
  slug: 'cell-selection',
  label: 'Selecting and copying cells',
  description: 'Drag over cells as in a spreadsheet and paste them into another program.',
  keywords: ['enableCellSelection', 'range', 'copy', 'clipboard', 'spreadsheet', 'onCellSelectionChange', 'disable text selection'],
  what: [
    'With `enableCellSelection` people can mark a block of cells and copy it with Ctrl+C (⌘C on a Mac). It pastes as cells into Excel or Google Sheets.',
    'This is separate from [row selection](selection), which ticks complete rows.',
  ],
  examples: [
    {
      title: 'Mark a block and copy it',
      steps: [
        'Press on a cell and drag to another one.',
        'Hold Shift and click to make the block larger, or Ctrl and click to add a second block.',
        'Press Ctrl+C, or the button.',
      ],
      play: (
        <Playground
          title="Cell ranges"
          hint="Drag over some cells."
          controls={{ enableCellSelection: toggle('Cell selection', true) }}
          setup={() => 'const apiRef = useRef<DataGridApi<Person>>(null);'}
          gridImports={() => ['type DataGridApi']}
          above={({ api, log }) => (
            <Button
              size="xs"
              variant="default"
              onClick={() =>
                void api.current?.copySelectedCells().then(
                  (rows) => log(rows ? `Copied cells from ${rows} rows` : 'Nothing is selected'),
                  () => log('The browser did not allow copying'),
                )
              }
            >
              Copy selected cells
            </Button>
          )}
          aboveCode={() => '<Button onClick={() => apiRef.current?.copySelectedCells()}>Copy selected cells</Button>'}
          props={({ enableCellSelection }, { log, api }) => ({
            ...noToolbar,
            apiRef: raw(api, 'apiRef'),
            enableCellSelection,
            onCellSelectionChange: raw(
              (ranges: CellRange[]) =>
                log(
                  ranges.length
                    ? ranges.map((r) => `${r.from.rowId}.${r.from.columnId} to ${r.to.rowId}.${r.to.columnId}`).join(', ')
                    : 'No cells selected',
                ),
              '(ranges) => console.log(ranges)',
            ),
          })}
        />
      ),
    },
  ],
  props: [
    ['enableCellSelection', 'boolean', 'false', 'Turns the feature on.'],
    ['onCellSelectionChange', '(ranges: CellRange[]) => void', '', 'Each range has a `from` and a `to` cell.'],
    ['apiRef.getSelectedCells()', 'CellRange[]', '', 'Reads the ranges at any time.'],
    ['apiRef.copySelectedCells()', 'Promise<number>', '', 'Copies from your own button.'],
  ],
  tips: ['Shift with the arrow keys marks cells without a mouse. Escape clears them.', '`enableRowNavigation` turns cell selection off.'],
  next: ['context-menu', 'spreadsheet', 'export'],
});

export const contextMenu = guidePage({
  slug: 'context-menu',
  label: 'Right-click menu',
  description: 'Offer filter, copy and your own actions in a menu on every cell.',
  keywords: ['context menu', 'enableContextMenu', 'contextMenuItems', 'right click', 'builtIn', 'defaultItems'],
  what: [
    '`enableContextMenu` replaces the browser’s right-click menu on table cells. The entries depend on the features you use: filtering adds “Filter by this value”, export adds the export entries.',
    'With `contextMenuItems` you decide which entries appear. You receive the default list and can add to it or replace it.',
  ],
  examples: [
    {
      title: 'Default or custom menu',
      steps: ['Right-click a cell.', 'Change the menu and right-click again.'],
      play: (
        <Playground
          title="Context menu"
          hint="Right-click a cell."
          controls={{
            menu: choice('Menu', { default: 'default entries', add: 'add my entry', own: 'only my choice' }, 'default', undefined, {
              prop: 'contextMenuItems',
            }),
            enableFiltering: toggle('Filtering', true, 'Adds the filter entries.'),
            enableExport: toggle('Export', false, 'Adds the export entries.'),
          }}
          props={({ menu, enableFiltering, enableExport }, { log }) => ({
            enableContextMenu: true,
            enableFiltering,
            enableExport,
            enableHiding: false,
            enableDensityToggle: false,
            contextMenuItems:
              menu === 'add'
                ? raw(
                    ({ row, defaultItems }: ContextMenuContext<Person>) => [
                      { label: 'Open person', onClick: () => log(`Open ${row.original.name}`) },
                      'divider',
                      ...defaultItems,
                    ],
                    "({ row, defaultItems }) => [\n  { label: 'Open person', onClick: () => openPerson(row.original) },\n  'divider',\n  ...defaultItems,\n]",
                  )
                : menu === 'own'
                  ? raw(
                      ({ builtIn }: ContextMenuContext<Person>) => [builtIn.copyCells, builtIn.copyRow],
                      '({ builtIn }) => [builtIn.copyCells, builtIn.copyRow]',
                    )
                  : undefined,
          })}
        />
      ),
    },
  ],
  props: [
    ['enableContextMenu', 'boolean', 'false', 'Turns the menu on.'],
    ['contextMenuItems', '(ctx) => ContextMenuItem[]', '', 'Returns the entries. `"divider"` draws a line.'],
    ['ctx.row / ctx.column / ctx.cell', '', '', 'Where the click happened.'],
    ['ctx.defaultItems', 'ContextMenuItem[]', '', 'The standard entries.'],
    [
      'ctx.builtIn',
      'object',
      '',
      '`filterByValue`, `copyCells`, `copyRow`, `clearFilters`, `resetColumns`, `chooseColumns`, `toggleFullscreen`, `exportCsv`, `exportExcel`, `exportAllExcel`.',
    ],
  ],
  tips: [
    'Many people never right-click. Offer important actions in a visible place too, such as [row actions](row-actions).',
    'Keyboard: the menu key or Shift+F10 opens the menu.',
  ],
  next: ['row-actions', 'spreadsheet'],
});

export const editingPlayground = (
  <Playground
    title="Edit in the table"
    initialState={people}
    remount
    hint="Edit a cell. Saved rows are listed here."
    controls={{
      enableEditing: toggle('Allow editing', true),
      editMode: choice('Edit', { cell: 'one cell', row: 'whole row' }, 'cell', 'Row mode adds Save and Cancel buttons.'),
      editTrigger: choice(
        'Start with',
        { doubleClick: 'double-click', click: 'click', manual: 'code only' },
        'doubleClick',
        'Enter and F2 also start editing.',
      ),
      limit: toggle('Protect inactive people', false, undefined, { prop: 'isRowEditable' }),
      lockCity: toggle('City is read-only', false, undefined, { prop: 'meta.editable' }),
    }}
    setup={() => saveSetup}
    data={(_v, { state }) => raw(state, 'rows')}
    columns={({ lockCity }) => [
      column.name,
      column.role,
      { ...column.city, meta: lockCity ? { editable: false } : undefined },
      column.salary,
      column.active,
    ]}
    props={({ limit, enableEditing, editMode, editTrigger }, { setState, log }) => ({
      ...noToolbar,
      enableEditing,
      editMode,
      editTrigger,
      isRowEditable: limit ? raw((row: Person) => row.active, '(row) => row.active') : undefined,
      onRowUpdate: raw((updated: Person) => {
        replace(setState, updated);
        log(`Saved: ${updated.name}, ${updated.role}, ${updated.city}, ${updated.salary}`);
      }, '(updated) => save(updated)'),
    })}
  />
);

export const spreadsheetPlayground = (
  <Playground
    title="Spreadsheet features"
    initialState={people}
    controls={{
      enableCellSelection: toggle('Cell ranges', true, 'Drag over cells and press Ctrl+C.'),
      enableContextMenu: toggle('Right-click menu', true),
      enableFilterRow: toggle('Filter row', true),
      enableEditing: toggle('Editing', true, 'Double-click or start typing.'),
      moveDownOnEnter: toggle('Enter moves down', true),
      withColumnBorders: toggle('Column borders', true),
    }}
    setup={({ enableEditing }) => (enableEditing ? saveSetup : 'const [rows] = useState(people);')}
    data={(_v, { state }) => raw(state, 'rows')}
    props={(v, { setState }) => ({
      enableFiltering: true,
      ...v,
      density: 'compact',
      enableDensityToggle: false,
      onRowUpdate: v.enableEditing ? raw((updated: Person) => replace(setState, updated), '(updated) => save(updated)') : undefined,
    })}
  />
);
