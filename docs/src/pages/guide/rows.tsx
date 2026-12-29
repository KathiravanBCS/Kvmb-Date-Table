import { Button, Group, Stack, Text } from '@mantine/core';
import type { Row } from '@tanstack/react-table';
import { DataGrid, type BulkActionsContext, type DetailPanelContext, type RowReorderEvent } from '@kvmb/react-data-grid';
import { baseColumns, pick } from '../../guide/columns';
import { raw } from '../../guide/code';
import { makePeople, manyPeople, people, type Person } from '../../guide/data';
import { guidePage } from '../../guide/Guide';
import { Playground, choice, slider, toggle } from '../../guide/Playground';
import { projectColumns, projects } from '../../guide/projects';
import projectsCode from '../../guide/projects.ts?raw';
import { ProjectsPanel, projectsPanelCode } from './ProjectsPanel';

const noToolbar = { enableToolbar: false };

export const rowClicks = guidePage({
  slug: 'row-clicks',
  label: 'Row and cell clicks',
  description: 'Open a record, a page or a drawer when someone clicks a row.',
  keywords: ['onRowClick', 'onRowDoubleClick', 'click', 'double click', 'cell click', 'navigate', 'stopPropagation'],
  what: [
    '`onRowClick` runs your function when a row is clicked and hands you the row. `row.original` is your own data object, `row.id` its ID.',
  ],
  when: ['a click should open a detail page or drawer', 'a double-click should start an action'],
  examples: [
    {
      title: 'Click a row',
      play: (
        <Playground
          title="Click events"
          hint="Click or double-click a row. The event appears here."
          controls={{
            click: toggle('Handle clicks', true, undefined, { prop: 'onRowClick' }),
            double: toggle('Handle double-clicks', false, 'A double-click also sends two clicks first.', { prop: 'onRowDoubleClick' }),
            pointer: toggle('Show a hand pointer', true, 'Tells people that rows can be clicked.', { prop: 'styles.row' }),
          }}
          props={({ click, double, pointer }, { log }) => ({
            ...noToolbar,
            onRowClick: click
              ? raw((row: Row<Person>) => log(`Clicked: ${row.original.name}`), '(row) => openPerson(row.original)')
              : undefined,
            onRowDoubleClick: double
              ? raw((row: Row<Person>) => log(`Double-clicked: ${row.original.name}`), '(row) => editPerson(row.original)')
              : undefined,
            styles: pointer ? { row: { cursor: 'pointer' } } : undefined,
          })}
        />
      ),
    },
    {
      title: 'React to a single cell',
      text: 'There is no separate cell event. Put a button or `LinkCell` in the cell, as shown in [Custom cell content](custom-cells), and stop the click from reaching the row.',
      code: `{
  accessorKey: 'name',
  header: 'Name',
  cell: ({ row, getValue }) => (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation(); // the row click does not run
        openPerson(row.original);
      }}
    >
      {getValue<string>()}
    </button>
  ),
}`,
    },
  ],
  props: [
    ['onRowClick', '(row, event) => void', '', 'A click anywhere in a row.'],
    ['onRowDoubleClick', '(row, event) => void', '', 'A double-click in a row.'],
  ],
  tips: [
    'Row clicks are for the mouse. Also offer a link or button in the row, or use [Active row](active-row), so keyboard users can open a record.',
    'If a click should tick the row, you do not need an event: use `selectOnRowClick`. See [Row selection](selection).',
  ],
  next: ['active-row', 'row-actions', 'selection'],
});

export const activeRow = guidePage({
  slug: 'active-row',
  label: 'Active row',
  description: 'Highlight the record that is open beside the table and move through the list with the arrow keys.',
  keywords: ['activeRowId', 'onActiveRowChange', 'enableRowNavigation', 'master detail', 'preview pane', 'keyboard'],
  what: [
    'In a mail program you click a message on the left and read it on the right, and the message stays highlighted. `activeRowId` does this for a table.',
    'This is different from selection: only one row is active and there are no checkboxes.',
  ],
  examples: [
    {
      title: 'List with a detail line',
      steps: ['Click a row.', 'Press the up and down arrow keys. The highlight and the details follow.'],
      play: (
        <Playground
          title="Active row"
          initialState={'p2' as string | null}
          controls={{ enableRowNavigation: toggle('Arrow keys move by row', true, 'Off: the arrow keys move from cell to cell.') }}
          setup={() => "const [activeId, setActiveId] = useState<string | null>('p2');"}
          above={({ state, setState }) => {
            const person = people.find((p) => p.id === state);
            return (
              <Group gap="sm">
                <Text size="sm">{person ? `Open: ${person.name}, ${person.role} in ${person.city}` : 'Nothing is open'}</Text>
                <Button size="compact-xs" variant="default" onClick={() => setState(null)}>
                  Close
                </Button>
              </Group>
            );
          }}
          aboveCode={() => '<PersonDetails id={activeId} onClose={() => setActiveId(null)} />'}
          props={({ enableRowNavigation }, { state, setState }) => ({
            ...noToolbar,
            activeRowId: raw(state, 'activeId'),
            onActiveRowChange: raw((id: string) => setState(id), '(rowId) => setActiveId(rowId)'),
            enableRowNavigation,
          })}
        />
      ),
    },
  ],
  props: [
    ['activeRowId', 'string | null', '', 'ID of the open row. It is highlighted and scrolled into view.'],
    ['onActiveRowChange', '(rowId, row) => void', '', 'Runs on click, on Enter, and on arrow keys while a row is open.'],
    ['enableRowNavigation', 'boolean', 'false', 'The keyboard moves by row. Turns [cell selection](cell-selection) off.'],
  ],
  tips: [
    'Set `activeRowId` to `null` when you close the details.',
    'Use [row IDs](row-ids) that stay the same, otherwise the wrong row is highlighted after a refresh.',
  ],
  next: ['expanding-rows', 'infinite-scroll'],
});

export const rowActions = guidePage({
  slug: 'row-actions',
  label: 'Row actions menu',
  description: 'Give each row a ⋯ menu with actions such as edit, duplicate and delete.',
  keywords: ['rowActions', 'menu', 'delete', 'edit', 'isHidden', 'isDisabled', 'actions column'],
  what: [
    '`rowActions` is a list of menu entries. The table adds a ⋯ button at the end of each row and keeps it visible while you scroll sideways.',
    'Each entry has a `label` and an `onClick` that receives your data object.',
  ],
  examples: [
    {
      title: 'Edit, duplicate, delete',
      steps: ['Open the ⋯ menu of a row and choose an action.', 'Turn on **Protect managers** and open the menu of a manager.'],
      play: (
        <Playground
          title="Row actions"
          hint="Choose an action in a row menu."
          initialState={people}
          controls={{
            remove: toggle('Delete entry', true, 'Removes the row from your data.', { prop: null }),
            disabled: toggle('Protect managers', false, 'The entry is visible but cannot be used.', { prop: 'isDisabled' }),
            hidden: toggle('Hide Edit for inactive people', false, 'The entry is missing in their menu.', { prop: 'isHidden' }),
          }}
          setup={({ remove }) => (remove ? 'const [rows, setRows] = useState(people);' : 'const [rows] = useState(people);')}
          data={(_v, { state }) => raw(state, 'rows')}
          columns={pick('name', 'role', 'active')}
          props={({ remove, disabled, hidden }, { log, setState }) => ({
            ...noToolbar,
            rowActions: [
              {
                label: 'Edit',
                onClick: raw((row: Person) => log(`Edit ${row.name}`), '(row) => openEditor(row)'),
                isHidden: hidden ? raw((row: Person) => !row.active, '(row) => !row.active') : undefined,
              },
              ...(remove
                ? [
                    {
                      label: 'Delete',
                      color: 'red',
                      onClick: raw((row: Person) => {
                        setState((rows) => rows.filter((r) => r.id !== row.id));
                        log(`Deleted ${row.name}`);
                      }, '(row) => setRows((rows) => rows.filter((r) => r.id !== row.id))'),
                      isDisabled: disabled ? raw((row: Person) => row.role === 'Manager', "(row) => row.role === 'Manager'") : undefined,
                    },
                  ]
                : []),
            ],
          })}
        />
      ),
    },
  ],
  props: [
    ['label', 'string', '', 'Text of the entry.'],
    ['onClick', '(row) => void', '', 'Runs with your data object.'],
    ['icon', 'ReactNode', '', 'Icon before the text.'],
    ['color', 'string', '', 'Mantine colour, e.g. `red` for delete.'],
    ['isHidden', '(row) => boolean', '', 'Leaves the entry out for a row.'],
    ['isDisabled', '(row) => boolean', '', 'Shows the entry but blocks it for a row.'],
  ],
  tips: [
    'The table never changes your data. Remove the row from your own state, as the example does.',
    'Prefer disabling to hiding when people may wonder where an action went.',
  ],
  next: ['context-menu', 'custom-cells'],
});

export const rowStyling = guidePage({
  slug: 'row-styling',
  label: 'Styling rows',
  description: 'Colour whole rows depending on their data, for example overdue or inactive records.',
  keywords: ['getRowStyle', 'getRowClassName', 'row color', 'conditional', 'highlight row'],
  what: ['`getRowStyle` is called for each row and returns a style, or nothing. `getRowClassName` does the same with a CSS class.'],
  examples: [
    {
      title: 'Mark rows by a condition',
      play: (
        <Playground
          title="Row style"
          remount
          controls={{
            rule: choice('Mark', { inactive: 'inactive people', product: 'the Product team' }, 'inactive', undefined, { prop: null }),
            look: choice('How', { fade: 'faded text', bar: 'coloured bar', fill: 'coloured row' }, 'fade', undefined, {
              prop: 'getRowStyle',
            }),
          }}
          columns={pick('name', 'role', 'department', 'active')}
          props={({ rule, look }) => {
            const test = rule === 'inactive' ? (p: Person) => !p.active : (p: Person) => p.department === 'Product';
            const testCode = rule === 'inactive' ? '!row.original.active' : "row.original.department === 'Product'";
            const [style, styleCode] = {
              fade: [{ opacity: 0.5 }, '{ opacity: 0.5 }'] as const,
              bar: [
                { boxShadow: 'inset 4px 0 0 var(--mantine-color-orange-filled)' },
                "{ boxShadow: 'inset 4px 0 0 var(--mantine-color-orange-filled)' }",
              ] as const,
              fill: [{ background: 'var(--mantine-color-orange-light)' }, "{ background: 'var(--mantine-color-orange-light)' }"] as const,
            }[look];
            return {
              ...noToolbar,
              getRowStyle: raw(
                (row: Row<Person>) => (test(row.original) ? style : undefined),
                `(row) => (${testCode} ? ${styleCode} : undefined)`,
              ),
            };
          }}
        />
      ),
    },
  ],
  props: [
    ['getRowStyle', '(row) => CSSProperties | undefined', '', 'Inline style of a row.'],
    ['getRowClassName', '(row) => string | undefined', '', 'CSS class of a row.'],
  ],
  tips: [
    'A `background` set here replaces the hover and selection colours. A coloured bar or text keeps them visible.',
    'To style a single cell, see [Styling cells and headers](cell-styles).',
  ],
  next: ['cell-styles', 'styles-api'],
});

export const expandingRows = guidePage({
  slug: 'expanding-rows',
  label: 'Expanding rows',
  description: 'Show more details of a row in a panel that opens below it.',
  keywords: ['renderDetailPanel', 'expand', 'collapse', 'master detail', 'getRowCanExpand', 'defaultExpanded', 'accordion'],
  what: [
    'Pass `renderDetailPanel` and the table adds an arrow at the start of each row. The function returns whatever you want to show in the panel: text, a form, a chart or another table.',
    'The panel is only created when a row is opened, so closed rows cost nothing.',
  ],
  examples: [
    {
      title: 'Open a panel',
      play: (
        <Playground
          title="Detail panel"
          remount
          controls={{
            first: toggle('First row starts open', true, undefined, { prop: 'defaultExpanded' }),
            limit: toggle('Only active people can be opened', false, 'The other rows have no arrow.', { prop: 'getRowCanExpand' }),
            single: toggle('One open row at a time', false, 'Opening a row closes the previous one.', { prop: 'expanded' }),
          }}
          initialState={{ p1: true } as Record<string, boolean>}
          setup={({ single, first }) =>
            single ? `const [expanded, setExpanded] = useState<ExpandedState>(${first ? '{ p1: true }' : '{}'});` : ''
          }
          columns={pick('name', 'role', 'city', 'active')}
          props={({ first, limit, single }, { state, setState }) => ({
            ...noToolbar,
            renderDetailPanel: raw(
              ({ row }: DetailPanelContext<Person>) => (
                <Stack gap={4} p="sm">
                  <Text size="sm" fw={600}>
                    About {row.original.name}
                  </Text>
                  <Text size="sm">{row.original.about}</Text>
                </Stack>
              ),
              '({ row }) => (\n  <Stack gap={4} p="sm">\n    <Text size="sm" fw={600}>About {row.original.name}</Text>\n    <Text size="sm">{row.original.about}</Text>\n  </Stack>\n)',
            ),
            getRowCanExpand: limit ? raw((row: Row<Person>) => row.original.active, '(row) => row.original.active') : undefined,
            defaultExpanded: first && !single ? { p1: true } : undefined,
            expanded: single ? raw(state, 'expanded') : undefined,
            onExpandedChange: single
              ? raw((next: Record<string, boolean>) => {
                  const opened = Object.keys(next).find((id) => next[id] && !state[id]);
                  setState(opened ? { [opened]: true } : {});
                }, '(next) => {\n  // Keep only the row that was opened last.\n  const before = expanded as Record<string, boolean>;\n  const opened = Object.entries(next).find(([id, open]) => open && !before[id]);\n  setExpanded(opened ? { [opened[0]]: true } : {});\n}')
              : undefined,
          })}
        />
      ),
    },
  ],
  props: [
    ['renderDetailPanel', '({ row, table }) => ReactNode', '', 'Content of the panel.'],
    ['getRowCanExpand', '(row) => boolean', 'every row', 'Which rows have an arrow.'],
    ['defaultExpanded', 'Record<string, boolean> | true', '{}', 'Rows that start open, by row ID. `true` opens all.'],
    ['expanded / onExpandedChange', 'ExpandedState', '', 'Controlled state.'],
  ],
  tips: [
    'Open or close everything with `apiRef.current.expandAll()` and `collapseAll()`.',
    'Panels are measured automatically and work together with [virtualization](virtualization).',
  ],
  next: ['nested-tables', 'tree-data', 'recipes'],
});

export const nestedTables = guidePage({
  slug: 'nested-tables',
  label: 'Tables inside rows',
  description: 'Open a second table below a row, with data that is ready or loaded on demand.',
  keywords: ['nested table', 'nested grid', 'async', 'lazy', 'sub table', 'detail'],
  what: [
    'A detail panel can hold any component, so it can hold another `DataGrid`. The inner table is independent: it has its own columns, sorting and height.',
    'If the inner rows come from your server, load them inside the panel. They are then requested only for rows people open.',
  ],
  examples: [
    {
      title: 'Ready data or loaded on demand',
      steps: [
        'Open a row to see its projects.',
        'Switch to **loaded when opened** and open another row. The inner table shows its own loading state.',
      ],
      play: (
        <Playground
          title="Nested table"
          files={[{ name: 'projects.ts', code: projectsCode }]}
          remount
          controls={{
            source: choice('Inner data', { ready: 'already there', load: 'loaded when opened' }, 'ready', undefined, {
              prop: 'renderDetailPanel',
            }),
            density: choice('Inner density', ['compact', 'standard'], 'compact', undefined, { prop: 'density' }),
          }}
          columns={pick('name', 'role', 'city')}
          imports={({ source }) => [
            source === 'load'
              ? "import { loadProjects, projectColumns, type Project } from './projects';"
              : "import { projectColumns, projects } from './projects';",
          ]}
          outside={({ source, density }) => (source === 'load' ? projectsPanelCode(density) : '')}
          props={({ source, density }) => ({
            ...noToolbar,
            defaultExpanded: { p1: true },
            renderDetailPanel:
              source === 'load'
                ? raw(
                    ({ row }: DetailPanelContext<Person>) => <ProjectsPanel person={row.original} density={density} />,
                    '({ row }) => <ProjectsPanel person={row.original} />',
                  )
                : raw(
                    ({ row }: DetailPanelContext<Person>) => (
                      <div style={{ padding: 12 }}>
                        <DataGrid
                          data={projects(row.original)}
                          columns={projectColumns}
                          density={density}
                          enableToolbar={false}
                          aria-label={`Projects of ${row.original.name}`}
                        />
                      </div>
                    ),
                    `({ row }) => (\n  <DataGrid\n    data={projects(row.original)}\n    columns={projectColumns}\n    density="${density}"\n    enableToolbar={false}\n    aria-label={\`Projects of \${row.original.name}\`}\n  />\n)`,
                  ),
          })}
        />
      ),
      note: '`projects.ts` holds the inner columns and two functions: one returns the projects at once, the other imitates a slow server.',
    },
  ],
  tips: [
    'Give every inner table its own `aria-label`, so screen readers can tell them apart.',
    'If all rows have the same columns as their children, use [tree data](tree-data) instead.',
    'The inner rows are requested again each time a row is opened. Keep them in a cache if that is too often.',
  ],
  next: ['tree-data', 'async-data', 'recipes'],
});

const treeCode = `interface Folder {
  id: string;
  name: string;
  size: number;
  children?: Folder[];
}

const folders: Folder[] = [
  {
    id: 'docs',
    name: 'Documents',
    size: 48,
    children: [
      { id: 'offers', name: 'Offers', size: 30, children: [{ id: 'o1', name: 'Offer 2024.pdf', size: 30 }] },
      { id: 'letter', name: 'Letter.docx', size: 18 },
    ],
  },
  {
    id: 'photos',
    name: 'Photos',
    size: 320,
    children: [
      { id: 'team', name: 'Team.jpg', size: 200 },
      { id: 'office', name: 'Office.jpg', size: 120 },
    ],
  },
];`;

interface Folder {
  id: string;
  name: string;
  size: number;
  children?: Folder[];
}
const folders: Folder[] = [
  {
    id: 'docs',
    name: 'Documents',
    size: 48,
    children: [
      { id: 'offers', name: 'Offers', size: 30, children: [{ id: 'o1', name: 'Offer 2024.pdf', size: 30 }] },
      { id: 'letter', name: 'Letter.docx', size: 18 },
    ],
  },
  {
    id: 'photos',
    name: 'Photos',
    size: 320,
    children: [
      { id: 'team', name: 'Team.jpg', size: 200 },
      { id: 'office', name: 'Office.jpg', size: 120 },
    ],
  },
];

export const treeData = guidePage({
  slug: 'tree-data',
  label: 'Tree data',
  description: 'Show rows that contain other rows, such as folders, categories or an organisation chart.',
  keywords: ['tree', 'hierarchy', 'getSubRows', 'parent', 'children', 'treeColumnId', 'expand all', 'treegrid'],
  what: [
    'In tree data a row can have child rows with the same columns. Tell the table where the children are with `getSubRows`. It then draws the arrows and the indentation.',
  ],
  examples: [
    {
      title: 'Folders and files',
      play: (
        <Playground
          title="Tree data"
          remount
          rowType="Folder"
          inlineColumns
          controls={{
            open: toggle('Start with everything open', true, undefined, { prop: 'defaultExpanded' }),
            treeColumnId: choice('Arrow column', ['name', 'size'], 'name', 'Where the arrows and the indentation appear.'),
            select: toggle('Checkboxes', false, 'Ticking a folder also ticks what is inside.', { prop: 'enableRowSelection' }),
          }}
          outside={() => treeCode}
          data={raw(folders, 'folders')}
          columns={[
            { accessorKey: 'name', header: 'Name', size: 260 },
            { accessorKey: 'size', header: 'Size (MB)', size: 140 },
          ]}
          props={({ open, treeColumnId, select }) => ({
            getSubRows: raw((row: Folder) => row.children, '(row) => row.children'),
            defaultExpanded: open || undefined,
            treeColumnId: treeColumnId === 'name' ? undefined : treeColumnId,
            enableRowSelection: select,
            enableHiding: false,
            enableDensityToggle: false,
            enableToolbar: raw(true, 'true'),
          })}
        />
      ),
      note: 'Tree tables get **Expand all** and **Collapse all** buttons in the toolbar.',
    },
  ],
  props: [
    ['getSubRows', '(row, index) => TData[] | undefined', '', 'Returns the children of a row.'],
    ['treeColumnId', 'string', 'first column', 'Column that shows the arrows.'],
    ['defaultExpanded', 'Record<string, boolean> | true', '{}', '`true` opens every level.'],
  ],
  tips: [
    'Row IDs must be unique across all levels, not only among siblings.',
    'The table does not add up children. Put the totals into the parent rows yourself.',
  ],
  next: ['expanding-rows', 'recipes', 'rollup-table'],
});

export const selectionPlayground = (
  <Playground
    title="Row selection"
    remount
    hint="Tick a row."
    controls={{
      selectionMode: choice('Mode', ['multiple', 'single'], 'multiple', 'Checkboxes, or radio buttons for one row.'),
      selectOnRowClick: toggle('Click anywhere to select', false, 'Not only on the checkbox.'),
      onlyActive: toggle('Only active people', false, 'The other checkboxes are disabled.', { prop: 'enableRowSelection' }),
      showSelectAll: toggle('Select-all checkbox', true, 'The checkbox in the header.'),
      selectAllScope: choice('Select-all covers', ['page', 'filtered', 'all'], 'page', 'This page, all matching rows, or every row.'),
      bulk: toggle('Button for ticked rows', true, 'Appears once something is ticked.', { prop: 'renderBulkActions' }),
    }}
    data={raw(manyPeople, 'manyPeople')}
    columns={pick('name', 'role', 'city', 'active')}
    props={({ selectionMode, selectOnRowClick, onlyActive, showSelectAll, selectAllScope, bulk }, { log }) => ({
      enableRowSelection: onlyActive ? raw((row: Row<Person>) => row.original.active, '(row) => row.original.active') : true,
      selectionMode,
      selectOnRowClick,
      showSelectAll,
      selectAllScope: selectAllScope === 'page' ? undefined : selectAllScope,
      enablePagination: true,
      defaultPagination: { pageSize: 5 },
      pageSizeOptions: [5, 10, 25],
      renderBulkActions: bulk
        ? raw(
            ({ selectedRows }: BulkActionsContext<Person>) => (
              <Button size="compact-xs" onClick={() => log(`Send to: ${selectedRows.map((r) => r.original.name).join(', ')}`)}>
                Email {selectedRows.length}
              </Button>
            ),
            '({ selectedRows }) => (\n  <Button size="compact-xs" onClick={() => sendEmail(selectedRows.map((row) => row.original))}>\n    Email {selectedRows.length}\n  </Button>\n)',
          )
        : undefined,
      onRowSelectionChange: raw(
        (s: Record<string, boolean>) => log(`Selected IDs: ${Object.keys(s).join(', ') || 'none'}`),
        '(selection) => console.log(selection)',
      ),
    })}
  />
);

export const dragPlayground = (
  <Playground
    title="Drag rows"
    initialState={people}
    hint="Drag a row by its handle."
    controls={{
      enableRowDragging: toggle('Allow dragging', true, 'Adds a handle to each row.'),
      protect: toggle('Managers stay in place', false, 'Their handle is disabled.', { prop: 'canDragRow' }),
    }}
    setup={() => 'const [rows, setRows] = useState(people);'}
    data={(_v, { state }) => raw(state, 'rows')}
    remount
    props={({ enableRowDragging, protect }, { setState, log }) => ({
      ...noToolbar,
      enableRowDragging,
      onRowReorder: raw((event: RowReorderEvent<Person>) => {
        setState(event.reorderedData);
        log(`Moved from position ${event.fromIndex + 1} to ${event.toIndex + 1}`);
      }, '({ reorderedData }) => setRows(reorderedData)'),
      canDragRow: protect
        ? raw((row: Row<Person>) => row.original.role !== 'Manager', "(row) => row.original.role !== 'Manager'")
        : undefined,
    })}
  />
);

/** Used by the virtualization page. */
export const virtualizationPlayground = (
  <Playground
    title="Only draw what is visible"
    controls={{
      rows: choice('Rows', ['1000', '10000', '50000'], '10000', 'Created when you choose a number.', { prop: null }),
      overscan: slider('Spare rows', [0, 30, 2], 8, 'Rows kept ready above and below the visible area.'),
      height: slider('Height', [200, 480, 20], 320),
    }}
    outside={({ rows }) => `const rows = makePeople(${rows});`}
    data={({ rows }) => raw(cachedPeople(Number(rows)), 'rows')}
    columns={baseColumns}
    props={({ overscan, height }) => ({ ...noToolbar, enableVirtualization: true, height, overscan, statusBar: true })}
  />
);

const cache = new Map<number, Person[]>();
function cachedPeople(count: number) {
  if (!cache.has(count)) cache.set(count, makePeople(count));
  return cache.get(count)!;
}
