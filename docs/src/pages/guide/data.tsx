import { Button } from '@mantine/core';
import type { PaginationState, SortingState } from '@tanstack/react-table';
import { createFilterCondition, createFilterGroup, type FilterGroup } from '@kvmb/react-data-grid';
import { column, pick } from '../../guide/columns';
import { raw } from '../../guide/code';
import { manyPeople } from '../../guide/data';
import { guidePage } from '../../guide/Guide';
import { Playground, choice, slider, textInput, toggle } from '../../guide/Playground';

const noToolbar = { enableToolbar: false };
const allPeople = raw(manyPeople, 'manyPeople');
const searchOnly = { enableHiding: false, enableDensityToggle: false };

export const search = guidePage({
  slug: 'search',
  label: 'Search',
  description: 'One search box that looks through every column.',
  keywords: ['global filter', 'quick filter', 'globalFilter', 'enableGlobalFilter', 'debounce', 'find'],
  what: [
    'The search box in the toolbar looks through all columns at once. It appears when you turn on `enableFiltering`, or on its own with `enableGlobalFilter`.',
    'Several words narrow the result: `chennai engineer` finds rows that contain both words, in any column and any order. Capital letters do not matter.',
  ],
  examples: [
    {
      title: 'Search all columns',
      steps: ['Type `product`, then `product berlin`.', 'Turn off searching in City and repeat it.'],
      play: (
        <Playground
          title="Search box"
          inlineColumns
          controls={{
            placeholder: textInput('Placeholder', 'Search people…', undefined, { prop: 'labels.searchPlaceholder' }),
            searchCity: toggle('Search in City', true, 'Turns one column on or off.', { prop: 'enableGlobalFilter' }),
            globalFilterDebounce: slider('Wait after typing (ms)', [0, 1000, 50], 250, 'The table searches when you pause this long.'),
          }}
          data={allPeople}
          columns={({ searchCity }) => [
            ...pick('name', 'role', 'department'),
            { ...column.city, enableGlobalFilter: searchCity ? undefined : false },
          ]}
          props={({ placeholder, globalFilterDebounce }) => ({
            enableGlobalFilter: raw(true, 'true'),
            ...searchOnly,
            globalFilterDebounce,
            labels: { searchPlaceholder: placeholder },
            height: 300,
          })}
        />
      ),
    },
    {
      title: 'Use your own search box',
      text: 'Keep the text in your own state and pass it as `globalFilter`. The input can then be anywhere on the page.',
      play: (
        <Playground
          title="Search from your own state"
          controls={{
            text: textInput('Your search text', 'berlin', 'Stands for an input somewhere on your page.', { prop: 'globalFilter' }),
          }}
          data={allPeople}
          setup={({ text }) => `const [text, setText] = useState(${JSON.stringify(text)});`}
          aboveCode={() => '<TextInput value={text} onChange={(event) => setText(event.currentTarget.value)} />'}
          props={({ text }) => ({ ...noToolbar, globalFilter: raw(text, 'text'), height: 260 })}
        />
      ),
    },
  ],
  props: [
    ['enableGlobalFilter', 'boolean', 'enableFiltering', 'Shows the search box. On a column: `false` leaves it out of the search.'],
    ['globalFilter / onGlobalFilterChange', 'string', '', 'Controlled search text.'],
    ['defaultGlobalFilter', 'string', "''", 'Start text.'],
    ['globalFilterDebounce', 'number', '250', 'Pause in ms before the search runs.'],
  ],
  tips: [
    'The search compares the raw value, not the formatted text: search for `52000`, not `$52,000`.',
    'Hidden columns are searched too.',
  ],
  next: ['filtering', 'external-toolbar'],
});

const buildModel = (logic: 'and' | 'or', city: string, salary: number): FilterGroup => ({
  ...createFilterGroup(logic),
  children: [createFilterCondition('city', 'equals', city), createFilterCondition('salary', 'gte', salary)],
});

export const filterModel = guidePage({
  slug: 'filter-model',
  label: 'Filters from code',
  description: 'Set, read, save and share filters with a plain JSON object.',
  keywords: ['filterModel', 'defaultFilterModel', 'createFilterGroup', 'createFilterCondition', 'and', 'or', 'operators', 'json', 'preset'],
  what: [
    'Every filter the user sets ends up in one object, the **filter model**. You can start with one, change it from your own buttons, or store it.',
    'It has two building blocks. A **condition** says “this column, this comparison, this value”. A **group** joins conditions with *and* (all must match) or *or* (one is enough). Groups can contain groups.',
  ],
  examples: [
    {
      title: 'Build a filter',
      steps: [
        'Change the city and the salary and watch the chips above the table.',
        'Switch between **and** and **or** and compare the number of rows.',
        'Close a chip in the table. That edits the same model.',
      ],
      play: (
        <Playground
          title="Filter model"
          remount
          controls={{
            city: choice('City is', ['Chennai', 'Berlin', 'Toronto', 'Tokyo', 'Lisbon'], 'Berlin', undefined, { prop: 'equals' }),
            salary: slider('Salary at least', [45000, 95000, 5000], 70000, undefined, { prop: 'gte' }),
            logic: choice('Join with', ['and', 'or'], 'and', 'and: both must match. or: one is enough.', { prop: 'createFilterGroup' }),
          }}
          data={allPeople}
          gridImports={() => ['createFilterCondition', 'createFilterGroup']}
          outside={({ city, salary, logic }) => `const startFilter = {
  ...createFilterGroup('${logic}'),
  children: [
    createFilterCondition('city', 'equals', '${city}'),
    createFilterCondition('salary', 'gte', ${salary}),
  ],
};`}
          props={({ city, salary, logic }) => ({
            enableFiltering: true,
            enableGlobalFilter: false,
            ...searchOnly,
            defaultFilterModel: raw(buildModel(logic, city, salary), 'startFilter'),
            height: 280,
            statusBar: true,
          })}
        />
      ),
    },
    {
      title: 'Buttons for common filters',
      text: 'Keep the model in your own state when buttons outside the table should change it.',
      play: (
        <Playground
          title="Quick filter buttons"
          controls={{ showFilterChips: toggle('Show chips', true, 'The removable labels of active filters.') }}
          initialState={createFilterGroup('and')}
          data={allPeople}
          gridImports={() => ['createFilterCondition', 'createFilterGroup']}
          setup={() => "const [filter, setFilter] = useState(createFilterGroup('and'));"}
          above={({ setState }) => (
            <>
              <Button
                size="xs"
                variant="default"
                onClick={() => setState({ ...createFilterGroup('and'), children: [createFilterCondition('department', 'in', ['Sales'])] })}
              >
                Only Sales
              </Button>
              <Button size="xs" variant="default" onClick={() => setState(createFilterGroup('and'))}>
                Everyone
              </Button>
            </>
          )}
          aboveCode={() => `<Button
  onClick={() =>
    setFilter({ ...createFilterGroup('and'), children: [createFilterCondition('department', 'in', ['Sales'])] })
  }
>
  Only Sales
</Button>
<Button onClick={() => setFilter(createFilterGroup('and'))}>Everyone</Button>`}
          props={({ showFilterChips }, { state, setState }) => ({
            enableFiltering: true,
            enableGlobalFilter: false,
            ...searchOnly,
            showFilterChips,
            filterModel: raw(state, 'filter'),
            onFilterModelChange: raw(setState, 'setFilter'),
            height: 280,
          })}
        />
      ),
    },
  ],
  props: [
    ['defaultFilterModel', 'FilterGroup', '', 'Filter at the start.'],
    ['filterModel / onFilterModelChange', 'FilterGroup', '', 'Controlled filter.'],
    ['defaultFilterPresets', 'FilterPreset[]', '[]', 'Named filters offered in the filter window.'],
    ['showFilterChips', 'boolean', 'true', 'Removable labels for active filters.'],
  ],
  tips: [
    'The model is plain JSON, so you can save it with `JSON.stringify` or send it to a server unchanged.',
    'Dates are written as `YYYY-MM-DD` and ranges as `[from, to]`.',
    'The full list of comparisons is on the [Filtering](filtering) page.',
  ],
  next: ['custom-operators', 'server-side', 'persistence'],
});

export const customOperators = guidePage({
  slug: 'custom-operators',
  label: 'Custom filter operators',
  description: 'Add your own comparison, for example “is a round thousand”, to the filter menus.',
  keywords: ['filterOperators', 'FilterOperatorDefinition', 'predicate', 'custom filter'],
  what: [
    'The built-in comparisons cover text, numbers, dates and lists. When your users need another one, describe it with a name, a label and a function that returns `true` for rows to keep.',
  ],
  examples: [
    {
      title: 'A comparison with its own rule',
      steps: [
        'The filter **Salary is divisible by** is already active. Change the number and look at the salaries.',
        'Press **Filters** to find the new comparison in the list for number columns.',
      ],
      play: (
        <Playground
          title="Custom operator"
          remount
          controls={{
            label: textInput('Label', 'is divisible by', 'The name people see.', { prop: 'label' }),
            step: choice('Start value', ['5000', '10000', '20000'], '10000', undefined, { prop: 'defaultFilterModel' }),
          }}
          data={allPeople}
          columns={pick('name', 'role', 'salary')}
          gridImports={() => ['createFilterCondition', 'createFilterGroup', 'type FilterOperatorDefinition']}
          outside={({ label, step }) => `const operators: FilterOperatorDefinition[] = [
  {
    operator: 'divisibleBy',
    label: '${label.replace(/'/g, "\\'")}',
    variants: ['number'], // offered for number columns
    input: 'number', // people type a number
    fn: (cellValue, filterValue) => Number(cellValue) % Number(filterValue) === 0,
  },
];

const startFilter = {
  ...createFilterGroup('and'),
  children: [createFilterCondition('salary', 'divisibleBy', ${step})],
};`}
          props={({ label, step }) => ({
            enableFiltering: true,
            enableGlobalFilter: false,
            ...searchOnly,
            filterOperators: raw(
              [
                {
                  operator: 'divisibleBy',
                  label,
                  variants: ['number'],
                  input: 'number',
                  fn: (cellValue: unknown, filterValue: unknown) => Number(cellValue) % Number(filterValue) === 0,
                },
              ],
              'operators',
            ),
            defaultFilterModel: raw(
              { ...createFilterGroup('and'), children: [createFilterCondition('salary', 'divisibleBy', Number(step))] },
              'startFilter',
            ),
            height: 300,
          })}
        />
      ),
    },
  ],
  props: [
    ['operator', 'string', '', 'Internal name, stored in the filter model.'],
    ['label', 'string', '', 'Text in the menu.'],
    ['variants', 'FilterVariant[]', '', 'Column types that offer it, e.g. `["number"]`.'],
    ['input', "'none' | 'text' | 'number' | 'date' | …", '', 'Which input people see. `none` means no value is needed.'],
    ['fn', '(cellValue, filterValue, row) => boolean', '', 'Return `true` to keep the row.'],
  ],
  tips: [
    'Reuse a built-in name, such as `contains`, to replace its behaviour.',
    'With server-side filtering your server must understand the new name.',
  ],
  next: ['filtering', 'server-side'],
});

export const sortingPlayground = (
  <Playground
    title="Sorting"
    hint="Click a header: first click sorts up, second down, third removes the sort."
    remount
    controls={{
      enableSorting: toggle('Allow sorting', true),
      enableMultiSort: toggle('Several columns', true, 'Hold Shift and click a second header.'),
      start: choice(
        'Start sorted by',
        { none: 'nothing', name: 'name', salary: 'highest salary', both: 'department, then name' },
        'salary',
        undefined,
        { prop: 'defaultSorting' },
      ),
    }}
    columns={pick('name', 'department', 'city', 'salary', 'startDate')}
    props={({ start, ...v }, { log }) => ({
      ...noToolbar,
      ...v,
      defaultSorting: {
        none: undefined,
        name: [{ id: 'name', desc: false }],
        salary: [{ id: 'salary', desc: true }],
        both: [
          { id: 'department', desc: false },
          { id: 'name', desc: false },
        ],
      }[start],
      onSortingChange: raw(
        (s: SortingState) => log(`Sorting: ${s.map((x) => `${x.id} ${x.desc ? 'down' : 'up'}`).join(', ') || 'none'}`),
        '(sorting) => console.log(sorting)',
      ),
    })}
  />
);

const RANK = ['Analyst', 'Designer', 'Engineer', 'Manager'];
export const customSortPlayground = (
  <Playground
    title="Your own order"
    inlineColumns
    remount
    controls={{
      custom: toggle('Sort roles by rank', true, 'Off: roles are sorted alphabetically.', { prop: 'sortingFn' }),
      desc: toggle('Highest first', true, undefined, { prop: 'desc' }),
    }}
    outside={({ custom }) => (custom ? "const RANK = ['Analyst', 'Designer', 'Engineer', 'Manager'];" : '')}
    columns={({ custom }) => [
      column.name,
      {
        ...column.role,
        sortingFn: custom
          ? raw(
              (a: { original: { role: string } }, b: { original: { role: string } }) =>
                RANK.indexOf(a.original.role) - RANK.indexOf(b.original.role),
              '(a, b) => RANK.indexOf(a.original.role) - RANK.indexOf(b.original.role)',
            )
          : undefined,
      },
      column.city,
    ]}
    props={({ desc }) => ({ ...noToolbar, defaultSorting: [{ id: 'role', desc }] })}
  />
);

export const filteringPlayground = (
  <Playground
    title="Filter tools"
    controls={{
      enableGlobalFilter: toggle('Search box', true, 'One text for all columns.'),
      enableFilterRow: toggle('Filter row', true, 'One input below each header.'),
      enableFilterBuilder: toggle('Filter window', true, 'The Filters button, for and/or rules.'),
      showFilterChips: toggle('Chips', true, 'Labels of active filters, with a button to remove them.'),
    }}
    data={allPeople}
    columns={pick('name', 'department', 'salary', 'startDate', 'active')}
    props={(v) => ({ enableFiltering: true, ...v, ...searchOnly, height: 320 })}
  />
);

export const filterVariantPlayground = (
  <Playground
    title="Filter type of a column"
    inlineColumns
    controls={{
      variant: choice('Filter type of Role', ['text', 'select', 'multiSelect'], 'select', 'Changes the input and the comparisons.', {
        prop: 'meta.filterVariant',
      }),
      placeholder: textInput('Placeholder of Name', 'Type a name', undefined, { prop: 'meta.filterPlaceholder' }),
      off: toggle('No filter for City', false, undefined, { prop: 'enableColumnFilter' }),
    }}
    data={allPeople}
    columns={({ variant, placeholder, off }) => [
      { ...column.name, meta: { filterPlaceholder: placeholder } },
      { ...column.role, size: 160, meta: { filterVariant: variant } },
      { ...column.city, enableColumnFilter: off ? false : undefined },
      column.salary,
    ]}
    props={() => ({ enableFiltering: true, enableFilterRow: true, ...searchOnly, enableGlobalFilter: false, height: 300 })}
  />
);

export const paginationPlayground = (
  <Playground
    title="Pagination"
    remount
    hint="Go to the next page."
    controls={{
      enablePagination: toggle('Pages', true, 'Off: all 200 rows are shown.'),
      pageSize: choice('Rows per page', ['5', '10', '20'], '5', 'Start value.', { prop: 'defaultPagination.pageSize' }),
      start: slider('First page shown', [1, 5, 1], 1, 'The table counts from 0, so page 1 is pageIndex 0.', {
        prop: 'defaultPagination.pageIndex',
      }),
      options: toggle('Own list of sizes', true, 'The choices in the “Rows per page” menu.', { prop: 'pageSizeOptions' }),
    }}
    data={allPeople}
    props={({ enablePagination, pageSize, start, options }, { log }) => ({
      ...noToolbar,
      enablePagination,
      ...(enablePagination
        ? {
            defaultPagination: { pageIndex: start - 1, pageSize: Number(pageSize) },
            pageSizeOptions: options ? [5, 10, 20, 50] : undefined,
            onPaginationChange: raw(
              (p: PaginationState) => log(`Page ${p.pageIndex + 1}, ${p.pageSize} rows per page`),
              '(pagination) => console.log(pagination)',
            ),
          }
        : { height: 320 }),
    })}
  />
);
