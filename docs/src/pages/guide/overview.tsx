import type { GuideContent } from '../../guide/Guide';
import { accessibilityPlayground, presetsPlayground, rollupPlayground, serverPlayground, themingPlayground } from './advanced';
import { columnManagementPlayground, columnPropertiesPlayground } from './columns';
import { customSortPlayground, filterVariantPlayground, filteringPlayground, paginationPlayground, sortingPlayground } from './data';
import { editingPlayground, spreadsheetPlayground } from './editing';
import { dragPlayground, selectionPlayground, virtualizationPlayground } from './rows';
import { exportPlayground, externalToolbarPlayground, persistencePlayground } from './tools';

/** Beginner guides shown at the top of the pages that also hold a complete example and the details. */
export const guides = {
  columns: {
    what: [
      'A column is an object that says which field of your data it shows and how. `accessorKey` names the field, `header` is the text at the top. All other settings are optional.',
      'Settings that belong to this table, such as alignment, format and filter type, go into `meta`.',
    ],
    examples: [
      {
        title: 'Change one column',
        steps: ['Change the settings of the **Salary** column.', 'Compare the table with the code below it.'],
        play: columnPropertiesPlayground,
      },
    ],
    tips: [
      'Create the list outside your component, or with `useMemo`. A new list on every render makes the table do unnecessary work.',
      'A column without `accessorKey` needs an `id`, for example a column with buttons.',
    ],
    next: ['custom-cells', 'format-values', 'default-columns', 'column-groups'],
  },
  columnManagement: {
    what: [
      'People like to arrange a table themselves: hide columns, change widths, move columns and fix some at the edge. Each ability has its own switch.',
      'This page combines them. The details are on [Show and hide columns](column-visibility), [Column width](column-resizing), [Column order](column-ordering) and [Fixed columns](column-pinning).',
    ],
    examples: [
      {
        title: 'Give people control over columns',
        steps: ['Drag a header to move a column, or its right edge to resize it.', 'Open the menu in a header to fix or hide the column.'],
        play: columnManagementPlayground,
      },
    ],
    tips: ['Add [state persistence](persistence), so the arrangement is still there on the next visit.'],
    next: ['column-visibility', 'column-resizing', 'persistence'],
  },
  sorting: {
    what: [
      'Sorting is on from the start. Click a header to sort by it: the first click sorts upwards, the second downwards, the third removes the sorting. Shift+click adds a second column.',
    ],
    examples: [
      { title: 'Try sorting', play: sortingPlayground },
      {
        title: 'Sort in your own order',
        text: 'Text is sorted alphabetically, but sometimes values have a natural order, such as low, medium, high. Give the column a `sortingFn` that compares two rows. It returns a negative number when the first row comes first.',
        play: customSortPlayground,
      },
    ],
    props: [
      ['enableSorting', 'boolean', 'true', 'For the whole table, or on a single column.'],
      ['enableMultiSort', 'boolean', 'true', 'Sorting by several columns with Shift+click.'],
      ['defaultSorting', '{ id, desc }[]', '[]', 'Sorting at the start. `desc: true` means downwards.'],
      ['sorting / onSortingChange', '', '', 'Controlled sorting.'],
      ['column.sortingFn', '(rowA, rowB, columnId) => number', '', 'Your own comparison.'],
      ['manualSorting', 'boolean', 'false', 'The rows arrive sorted from the server.'],
    ],
    tips: ['Sorting uses the raw value, not the formatted text. Store numbers as numbers: the text `"100"` comes before `"20"`.'],
    next: ['search', 'filtering', 'controlled-state'],
  },
  filtering: {
    what: [
      'One property, `enableFiltering`, turns on all filter tools: the search box, a filter in every header menu, and the **Filters** window in which people combine rules with and/or.',
      'The type of a column decides which comparisons people get. A number column offers “greater than”, a date column “last 7 days”, a list column shows the values to choose from.',
    ],
    examples: [
      {
        title: 'Choose the filter tools',
        steps: ['Type in the filter row.', 'Press **Filters** and add two rules.', 'Switch tools off and see what remains.'],
        play: filteringPlayground,
      },
      {
        title: 'Set the filter type of a column',
        text: '`meta.filterVariant` chooses the input. It also sets the alignment and the standard editor of the column.',
        play: filterVariantPlayground,
      },
    ],
    props: [
      ['enableFiltering', 'boolean', 'false', 'Turns filtering on.'],
      ['enableFilterRow', 'boolean', 'false', 'Inputs below the headers. Needs `enableFiltering`.'],
      ['enableFilterBuilder', 'boolean', 'enableFiltering', 'The Filters button.'],
      ['enableGlobalFilter', 'boolean', 'enableFiltering', 'The search box.'],
      [
        'meta.filterVariant',
        "'text' | 'number' | 'percent' | 'date' | 'boolean' | 'select' | 'multiSelect'",
        "'text'",
        'Type of the column.',
      ],
      ['meta.filterOptions', '{ value, label }[]', 'from the data', 'Choices for lists.'],
      ['column.enableColumnFilter', 'boolean', 'true', '`false` removes the filter of a column.'],
      ['manualFiltering', 'boolean', 'false', 'The rows arrive filtered from the server.'],
    ],
    tips: [
      'Start with the search box and the filter row. Most people never need more.',
      'With server data, pass `filterOptions` yourself, because the table only knows the rows it has.',
    ],
    next: ['filter-model', 'custom-operators', 'search'],
  },
  pagination: {
    what: [
      'Pagination cuts a long list into pages. `enablePagination` adds a bar below the table with the page buttons, the number of rows per page and the total.',
    ],
    examples: [{ title: 'Try pagination', play: paginationPlayground }],
    props: [
      ['enablePagination', 'boolean', 'false', 'Turns pages on.'],
      ['defaultPagination', '{ pageIndex, pageSize }', '{ 0, 25 }', 'Start values. `pageIndex` counts from 0.'],
      ['pageSizeOptions', 'number[]', '[10, 25, 50, 100]', 'Choices for rows per page.'],
      ['pagination / onPaginationChange', '', '', 'Controlled page.'],
      ['manualPagination', 'boolean', 'false', 'The server sends one page at a time.'],
      ['rowCount', 'number', '', 'Total number of rows on the server.'],
    ],
    tips: [
      'Include your start size in `pageSizeOptions`, so people can return to it.',
      'Prefer scrolling? See [Virtualization](virtualization) and [Infinite scroll](infinite-scroll).',
    ],
    next: ['server-side', 'infinite-scroll', 'virtualization'],
  },
  selection: {
    what: [
      'Row selection adds a checkbox to each row. While rows are selected, `renderBulkActions` shows your buttons in the toolbar, for example “Delete 3 rows”.',
    ],
    examples: [
      {
        title: 'Select rows',
        steps: ['Tick a row, hold Shift and tick another one: all rows between them are selected.', 'Change the mode and the rules.'],
        play: selectionPlayground,
      },
    ],
    props: [
      ['enableRowSelection', 'boolean | (row) => boolean', 'false', 'Turns it on, for all or for some rows.'],
      ['selectionMode', "'multiple' | 'single'", "'multiple'", 'Checkboxes or radio buttons.'],
      ['selectOnRowClick', 'boolean', 'false', 'A click anywhere in the row selects it.'],
      ['renderBulkActions', '({ selectedRows, clearSelection }) => ReactNode', '', 'Buttons while rows are selected.'],
      ['selectAllScope', "'page' | 'filtered' | 'all'", '', 'What the checkbox in the header selects.'],
      ['rowSelection / onRowSelectionChange', '', '', 'Controlled selection.'],
    ],
    tips: [
      'Rows need a stable ID, otherwise the selection moves to other rows after a refresh. See [Row IDs](row-ids).',
      'To copy cells instead of choosing rows, use [cell selection](cell-selection).',
    ],
    next: ['row-ids', 'row-clicks', 'controlled-state'],
  },
  dragDrop: {
    what: [
      'People can drag rows into a new order with the handle at the left. The table shows the movement and then calls `onRowReorder`. You store the new order in your data.',
    ],
    examples: [
      {
        title: 'Move rows',
        steps: ['Drag a row by its handle.', 'With the keyboard: focus the handle, press Space, use the arrow keys, press Space again.'],
        play: dragPlayground,
      },
    ],
    props: [
      ['enableRowDragging', 'boolean', 'false', 'Adds the handles.'],
      ['onRowReorder', '(event) => void', '', 'Runs after a move. `event.reorderedData` holds the rows in the new order.'],
      ['canDragRow', '(row) => boolean', '', 'Decides which rows can move.'],
    ],
    tips: [
      'If a row jumps back, the new order was not stored in `data`.',
      'Dragging pauses while the table is sorted, because a sorted list has no order of its own.',
    ],
    next: ['column-ordering', 'row-ids'],
  },
  editing: {
    what: [
      'Editing takes two things: `enableEditing`, and `onRowUpdate`, in which you store the changed row. The table opens a matching input, checks it, and calls your function with the complete new row.',
    ],
    examples: [
      {
        title: 'Edit values',
        steps: ['Double-click a cell, change it and press Enter. Escape cancels.', 'Switch to **whole row** and edit again.'],
        play: editingPlayground,
      },
    ],
    tips: [
      'If the old value comes back after saving, `onRowUpdate` did not put the new row into `data`.',
      'Rows need a stable ID. See [Row IDs](row-ids).',
    ],
    next: ['edit-validation', 'editors', 'cell-selection'],
  },
  spreadsheet: {
    what: [
      'These options make the table feel like a spreadsheet: mark and copy cells, right-click for a menu, filter below the headers and type straight into cells. Each one also works alone.',
    ],
    examples: [
      {
        title: 'Combine the options',
        steps: ['Drag over cells and press Ctrl+C.', 'Right-click a cell.', 'Select a cell and start typing.'],
        play: spreadsheetPlayground,
      },
    ],
    next: ['cell-selection', 'context-menu', 'editing', 'fullscreen'],
  },
  externalToolbar: {
    what: [
      'Normally the tools sit directly above the table. When your design wants them elsewhere, for example in the page header, take the table apart: `DataGridRoot` holds the state, `DataGridView` draws the table, and every tool can stand anywhere between them.',
    ],
    examples: [{ title: 'Place the tools yourself', play: externalToolbarPlayground }],
    tips: [
      'Give all table properties to `DataGridRoot`, not to `DataGridView`.',
      'Only want an extra button? [toolbarActions](toolbar) is simpler.',
    ],
    next: ['toolbar', 'status-bar'],
  },
  export: {
    what: [
      '`enableExport` adds a menu that saves the rows as a CSV or Excel file, or copies them. The file contains the filtered rows and the visible columns, in the order people see them.',
      'Excel files need one extra package: `npm install exceljs`. CSV works without it.',
    ],
    examples: [
      {
        title: 'Export to a file',
        steps: ['Open **Export** and save a CSV file.', 'Select two rows and open the menu again.'],
        play: exportPlayground,
      },
    ],
    props: [
      ['enableExport', 'boolean', 'false', 'Shows the menu.'],
      ['exportOptions', '{ filename, csv, excel }', '', 'File name and settings for each format.'],
      ['meta.exportable', 'boolean', 'true', '`false` leaves a column out.'],
      ['meta.exportValue', '(row, value) => value', '', 'Writes a different value into the file.'],
    ],
    next: ['cell-selection', 'grid-api'],
  },
  persistence: {
    what: [
      'With `persistState` the table stores its layout in the browser: sorting, column widths, hidden columns and more. On the next visit it looks the way people left it.',
      'Your data is never stored, only the settings. Choose a different `key` for each table.',
    ],
    examples: [{ title: 'Remember the layout', play: persistencePlayground }],
    props: [
      ['key', 'string', '', 'Name of the stored entry. Required.'],
      ['storage', "'local' | 'session' | object", "'local'", 'Where it is stored.'],
      ['include', 'string[]', 'layout and sorting', 'What is stored. Add `filterModel`, `globalFilter` or `pagination` if you need them.'],
      ['version', 'number', '', 'Raise it after you change columns, to ignore old entries.'],
    ],
    tips: ['A stored value wins over your `default…` value. If a new default does not appear, raise `version`.'],
    next: ['controlled-state', 'column-management'],
  },
  virtualization: {
    what: [
      'A browser gets slow when it has to draw thousands of rows. Virtualization draws only the rows you can see and replaces them while you scroll. People do not notice, except that it is fast.',
      'It needs a scroll area, so always set `height` or `maxHeight`.',
    ],
    examples: [
      { title: 'Scroll through many rows', steps: ['Choose a larger number of rows and scroll quickly.'], play: virtualizationPlayground },
    ],
    props: [
      ['enableVirtualization', 'boolean', 'false', 'Turns it on.'],
      ['height / maxHeight', 'number | string', '', 'Size of the scroll area. Required.'],
      ['overscan', 'number', '8', 'Extra rows drawn above and below the visible ones.'],
      ['rowHeight', 'number', 'by density', 'Fixed row height in px.'],
      ['dynamicRowHeight', 'boolean', 'false', 'Measures every row, for text with several lines.'],
    ],
    tips: [
      'Below about 200 rows you do not need it.',
      'Searching inside the page with the browser (Ctrl+F) only finds drawn rows. Offer the table’s own search box.',
    ],
    next: ['infinite-scroll', 'server-side', 'row-height'],
  },
  serverSide: {
    what: [
      'With very many rows, the browser should not load them all. The server then sorts, filters and cuts the list, and sends one page at a time.',
      'The three `manual…` properties tell the table not to do this work itself. `onQueryChange` tells you what people asked for: page, sorting, filters and search in one object.',
    ],
    examples: [
      {
        title: 'Watch the requests',
        steps: ['Sort a column, search, and change the page.', 'Read the request below the table.'],
        play: serverPlayground,
      },
    ],
    props: [
      ['manualPagination / manualSorting / manualFiltering', 'boolean', 'false', 'The server does this part.'],
      ['rowCount', 'number', '', 'Number of all matching rows, for the page count.'],
      ['onQueryChange', '(query) => void', '', 'Runs at the start and after every change.'],
      ['toSearchParams(query)', 'URLSearchParams', '', 'Turns the query into a URL.'],
      ['toServerQuery(query)', 'object', '', 'The same as an object with page, sort, filter and search.'],
    ],
    tips: [
      'Ignore answers to old requests, as the example does. Otherwise a slow old answer can replace a new one.',
      'Set `getRowId`, so selected rows stay selected when the page changes.',
    ],
    next: ['async-data', 'filter-model', 'infinite-scroll'],
  },
  theming: {
    what: [
      'The table takes its colours, font, corners and spacing from your Mantine theme. It follows light and dark mode without any setting.',
      'A few properties change the general look. For single parts, use the [style options](styles-api).',
    ],
    examples: [{ title: 'Change the general look', play: themingPlayground }],
    next: ['styles-api', 'row-height', 'mobile-cards'],
  },
  accessibility: {
    what: [
      'The table can be used with the keyboard and with a screen reader. This is on from the start. You only add a name with `aria-label`, so that people know which table they are in.',
    ],
    examples: [
      {
        title: 'Try the keyboard',
        steps: ['Click a cell, then use the arrow keys.', 'Press Ctrl+End to jump to the last cell.'],
        play: accessibilityPlayground,
      },
    ],
    tips: [
      'If you write your own cells with icon buttons, give each button an `aria-label`.',
      'Do not show a status by colour alone. Add a word.',
    ],
    next: ['row-clicks', 'localization'],
  },
  appTable: {
    what: [
      'The presets are shortcuts for common tables. Instead of switching on search, filters, pages and a footer one by one, you choose `variant` and describe the columns in a shorter form.',
      'Use a preset for everyday lists. Use the normal table when you need editing, cell selection or full control.',
    ],
    examples: [
      {
        title: 'Compare the presets',
        steps: ['Switch between the three presets.', 'Turn on the key figures and choose **report**.'],
        play: presetsPlayground,
      },
    ],
    tips: ['Give every column a `cell` function, as in the example. It draws the value.'],
    next: ['mobile-cards', 'rollup-table', 'table-properties'],
  },
  rollup: {
    what: [
      'A rollup shows summed-up numbers first and the records behind them on request. Each row is a group, such as a product category, each number counts the records with one status.',
      'Your server does the counting and sends the result in one object.',
    ],
    examples: [{ title: 'From numbers to records', play: rollupPlayground }],
    next: ['tree-data', 'expanding-rows', 'recipes'],
  },
} satisfies Record<string, GuideContent>;
