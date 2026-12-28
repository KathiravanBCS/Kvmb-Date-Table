import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import type { ColumnDef, RowSelectionState } from '@tanstack/react-table';
import { DataGrid, createLinkColumn, type DataGridApi, type DataGridProps } from '../../src';
import { columnTexts, employeeColumns, employees, renderWithMantine, type Employee } from '../utils';

const cellAt = (container: HTMLElement, row: number, columnId: string) =>
  container.querySelector<HTMLElement>(`.mdg-tbody [data-row-index="${row}"][data-column-id="${columnId}"]`)!;
const headerTexts = () => screen.getAllByRole('columnheader').map((h) => h.textContent ?? '');

function mockClipboard() {
  const writeText = vi.fn((_text: string) => Promise.resolve());
  vi.spyOn(navigator, 'clipboard', 'get').mockReturnValue({ writeText } as unknown as Clipboard);
  return writeText;
}

function setup(props: Partial<DataGridProps<Employee>> = {}) {
  const apiRef = createRef<DataGridApi<Employee>>();
  const view = renderWithMantine(<DataGrid data={employees} columns={employeeColumns} getRowId={(r) => r.id} apiRef={apiRef} {...props} />);
  return { ...view, apiRef, cell: (row: number, columnId: string) => cellAt(view.container, row, columnId) };
}

afterEach(() => vi.restoreAllMocks());

describe('cell selection', () => {
  const drag = (from: HTMLElement, to: HTMLElement) => {
    fireEvent.mouseDown(from, { button: 0, buttons: 1 });
    fireEvent.mouseOver(to, { buttons: 1 });
    fireEvent.mouseUp(to);
  };

  it('selects a range by dragging and copies it with Ctrl+C', async () => {
    userEvent.setup(); // installs a clipboard
    const onChange = vi.fn();
    const { cell, container, apiRef } = setup({ enableCellSelection: true, onCellSelectionChange: onChange });
    drag(cell(0, 'name'), cell(1, 'salary'));
    expect(container.querySelectorAll('.mdg-tbody [data-cell-selected]')).toHaveLength(6);
    expect(onChange).toHaveBeenLastCalledWith([{ from: { rowId: '1', columnId: 'name' }, to: { rowId: '2', columnId: 'salary' } }]);
    const writeText = mockClipboard();
    fireEvent.keyDown(cell(1, 'salary'), { key: 'c', ctrlKey: true });
    await waitFor(() => expect(writeText).toHaveBeenCalledWith('Alice\tEngineering\t120000\nBob\tSales\t80000'));
    act(() => apiRef.current!.clearCellSelection());
    expect(container.querySelectorAll('[data-cell-selected]')).toHaveLength(0);
  });

  it('extends with Shift, adds with Ctrl and clears with Escape', () => {
    const { cell, container } = setup({ enableCellSelection: true });
    fireEvent.mouseDown(cell(0, 'name'), { button: 0 });
    fireEvent.mouseDown(cell(2, 'name'), { button: 0, shiftKey: true });
    fireEvent.mouseDown(cell(4, 'salary'), { button: 0, ctrlKey: true });
    expect(container.querySelectorAll('[data-cell-selected]')).toHaveLength(4);
    fireEvent.keyDown(cell(4, 'salary'), { key: 'Escape' });
    expect(container.querySelectorAll('[data-cell-selected]')).toHaveLength(0);
  });

  it('extends with Shift+arrows and selects everything with Ctrl+A', () => {
    const { cell, container } = setup({ enableCellSelection: true, enableRowSelection: true });
    act(() => cell(0, 'name').focus());
    fireEvent.keyDown(cell(0, 'name'), { key: 'ArrowDown', shiftKey: true });
    expect(container.querySelectorAll('[data-cell-selected]')).toHaveLength(2);
    fireEvent.keyDown(cell(1, 'name'), { key: 'a', ctrlKey: true });
    // The checkbox column is not part of the range.
    expect(container.querySelectorAll('[data-cell-selected]')).toHaveLength(25);
  });

  it('drops the selection when the rows under it change', async () => {
    const { cell, container, apiRef } = setup({ enableCellSelection: true, enableSorting: true });
    fireEvent.mouseDown(cell(0, 'name'), { button: 0 });
    act(() => apiRef.current!.table.setSorting([{ id: 'salary', desc: true }]));
    await waitFor(() => expect(container.querySelectorAll('[data-cell-selected]')).toHaveLength(0));
  });

  it('is off by default', () => {
    const { cell, container } = setup();
    fireEvent.mouseDown(cell(0, 'name'), { button: 0 });
    expect(container.querySelectorAll('[data-cell-selected]')).toHaveLength(0);
  });
});

describe('context menu', () => {
  it('filters by the clicked value and copies the row', async () => {
    const user = userEvent.setup();
    const { cell, container } = setup({ enableContextMenu: true, enableFiltering: true });
    fireEvent.contextMenu(cell(1, 'department'), { clientX: 20, clientY: 20 });
    await user.click(await screen.findByRole('menuitem', { name: 'Filter Department by this value' }));
    await waitFor(() => expect(columnTexts(container, 'name')).toEqual(['Bob', 'Eve']));
    const writeText = mockClipboard();
    fireEvent.contextMenu(cell(0, 'name'), { clientX: 20, clientY: 20 });
    await user.click(await screen.findByRole('menuitem', { name: 'Copy row' }));
    expect(writeText).toHaveBeenCalledWith('Bob\tSales\t80000\t2019-03-01\tfalse');
  });

  it('accepts custom items built from the defaults', async () => {
    const user = userEvent.setup();
    const onOpen = vi.fn();
    const { cell } = setup({
      enableContextMenu: true,
      contextMenuItems: ({ row, builtIn }) => [
        { label: 'Open', onClick: () => onOpen(row.original.name) },
        'divider',
        { ...builtIn.copyCells, label: 'Copy it' },
      ],
    });
    fireEvent.contextMenu(cell(2, 'name'), { clientX: 5, clientY: 5 });
    expect((await screen.findAllByRole('menuitem')).map((i) => i.textContent)).toEqual(['Open', 'Copy it']);
    await user.click(screen.getByRole('menuitem', { name: 'Open' }));
    expect(onOpen).toHaveBeenCalledWith('Carol');
  });

  it('leaves the browser menu alone when off', () => {
    const { cell } = setup();
    expect(fireEvent.contextMenu(cell(0, 'name'))).toBe(true);
  });
});

describe('filter row', () => {
  it('filters while typing and stays in sync with the model', async () => {
    const user = userEvent.setup();
    const { container, apiRef } = setup({
      enableFiltering: true,
      enableFilterRow: true,
      columns: [{ accessorKey: 'name', header: 'Name', meta: { filterPlaceholder: 'Find a name' } }, ...employeeColumns.slice(1)],
    });
    const input = screen.getByRole('textbox', { name: /Name/ });
    expect(input).toHaveAttribute('placeholder', 'Find a name');
    await user.type(input, 'ar');
    await waitFor(() => expect(columnTexts(container, 'name')).toEqual(['Carol']));
    act(() => apiRef.current!.clearFilters());
    await waitFor(() => expect(input).toHaveValue(''));
    expect(columnTexts(container, 'name')).toHaveLength(5);
  });

  it('filters percent columns in percent units', async () => {
    const user = userEvent.setup();
    const rows = [
      { id: 'a', rate: 0.07 },
      { id: 'b', rate: 0.2 },
    ];
    const { container } = renderWithMantine(
      <DataGrid
        data={rows}
        locale="en-US"
        columns={[
          { accessorKey: 'id', header: 'Id' },
          { accessorKey: 'rate', header: 'Rate', meta: { filterVariant: 'percent' } },
        ]}
        enableFiltering
        enableFilterRow
      />,
    );
    expect(columnTexts(container, 'rate')).toEqual(['7%', '20%']);
    await user.type(screen.getByRole('textbox', { name: /Rate/ }), '7');
    await waitFor(() => expect(columnTexts(container, 'id')).toEqual(['a']));
  });
});

describe('full screen', () => {
  it('toggles from the toolbar and leaves with Escape', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = setup({ enableFullscreen: true, onFullscreenChange: onChange });
    const root = container.querySelector('.mdg-root')!;
    await user.click(screen.getByRole('button', { name: 'Full screen' }));
    expect(root).toHaveAttribute('data-fullscreen');
    expect(document.body.style.overflow).toBe('hidden');
    await user.keyboard('{Escape}');
    expect(root).not.toHaveAttribute('data-fullscreen');
    expect(document.body.style.overflow).toBe('');
    expect(onChange.mock.calls).toEqual([[true], [false]]);
  });
});

describe('infinite scroll', () => {
  const setScroll = (el: HTMLElement, scrollTop: number) => {
    Object.defineProperties(el, {
      scrollHeight: { configurable: true, value: 1000 },
      clientHeight: { configurable: true, value: 300 },
      scrollTop: { configurable: true, value: scrollTop },
    });
    fireEvent.scroll(el);
  };

  it('asks for each page once, and again after a request that added nothing', () => {
    const onLoadMore = vi.fn();
    const grid = (props: Partial<DataGridProps<Employee>>) => (
      <DataGrid data={employees} columns={employeeColumns} getRowId={(r) => r.id} height={300} onLoadMore={onLoadMore} {...props} />
    );
    const { container, rerender } = renderWithMantine(grid({ hasMore: false }));
    const scroller = container.querySelector<HTMLElement>('.mdg-scroll')!;
    setScroll(scroller, 0);
    rerender(grid({}));
    expect(onLoadMore).not.toHaveBeenCalled();
    setScroll(scroller, 650);
    setScroll(scroller, 660);
    expect(onLoadMore).toHaveBeenCalledTimes(1);
    rerender(grid({ loadingMore: true }));
    expect(screen.getByText('Loading more rows…')).toBeInTheDocument();
    setScroll(scroller, 670);
    expect(onLoadMore).toHaveBeenCalledTimes(1);
    rerender(grid({ loadingMore: false }));
    setScroll(scroller, 680);
    expect(onLoadMore).toHaveBeenCalledTimes(2);
  });
});

describe('row selection options', () => {
  it('selects a range with Shift and skips rows that cannot be selected', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const Controlled = () => {
      const [selection, setSelection] = useState<RowSelectionState>({});
      return (
        <DataGrid
          data={employees}
          columns={employeeColumns}
          getRowId={(r) => r.id}
          enableRowSelection={(row) => row.original.name !== 'Bob'}
          rowSelection={selection}
          onRowSelectionChange={(next) => {
            onChange(next);
            setSelection(next);
          }}
        />
      );
    };
    const { container } = renderWithMantine(<Controlled />);
    const boxes = container.querySelectorAll<HTMLInputElement>('.mdg-tbody input[type="checkbox"]');
    await user.click(boxes[0]);
    await user.keyboard('{Shift>}');
    await user.click(boxes[3]);
    await user.keyboard('{/Shift}');
    expect(onChange).toHaveBeenLastCalledWith({ '1': true, '3': true, '4': true });
  });

  it('hides the checkbox column or only the header checkbox', () => {
    const { container, unmount } = setup({ enableRowSelection: true, showSelectionColumn: false });
    expect(container.querySelectorAll('input[type="checkbox"]')).toHaveLength(0);
    unmount();
    const { container: second } = setup({ enableRowSelection: true, showSelectAll: false });
    expect(second.querySelectorAll('.mdg-tbody input[type="checkbox"]')).toHaveLength(5);
    expect(second.querySelectorAll('[role="columnheader"] input[type="checkbox"]')).toHaveLength(0);
  });

  it.each([
    ['page', 2],
    ['filtered', 5],
  ] as const)('select all applies to the %s scope', async (scope, count) => {
    const user = userEvent.setup();
    const { container, apiRef } = setup({
      enableRowSelection: true,
      selectAllScope: scope,
      enablePagination: true,
      defaultPagination: { pageSize: 2 },
    });
    await user.click(container.querySelector('[role="columnheader"] input[type="checkbox"]')!);
    expect(apiRef.current!.getSelectedRows()).toHaveLength(count);
  });

  it('scope "all" ignores filters', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = setup({
      enableRowSelection: true,
      selectAllScope: 'all',
      enableGlobalFilter: true,
      defaultGlobalFilter: 'Alice',
      onRowSelectionChange: onChange,
    });
    expect(columnTexts(container, 'name')).toEqual(['Alice']);
    await user.click(container.querySelector('[role="columnheader"] input[type="checkbox"]')!);
    expect(Object.keys(onChange.mock.lastCall![0] as object)).toHaveLength(5);
  });
});

describe('active row and row navigation', () => {
  it('highlights the active row and moves it with the arrow keys', () => {
    const onActive = vi.fn();
    const { cell } = setup({ enableRowNavigation: true, activeRowId: '2', onActiveRowChange: (id) => onActive(id) });
    const row = (index: number) => cell(index, 'name').closest('[role="row"]');
    expect(row(1)).toHaveAttribute('data-active');
    act(() => cell(1, 'name').focus());
    fireEvent.keyDown(cell(1, 'name'), { key: 'ArrowDown' });
    expect(onActive).toHaveBeenLastCalledWith('3');
    fireEvent.click(cell(0, 'salary'));
    expect(onActive).toHaveBeenLastCalledWith('1');
  });

  it('opens a row with Enter only, while no row is active', () => {
    const onActive = vi.fn();
    const { cell } = setup({ enableRowNavigation: true, onActiveRowChange: (id) => onActive(id) });
    act(() => cell(0, 'name').focus());
    fireEvent.keyDown(cell(0, 'name'), { key: 'ArrowDown' });
    expect(onActive).not.toHaveBeenCalled();
    fireEvent.keyDown(cell(1, 'name'), { key: 'Enter' });
    expect(onActive).toHaveBeenCalledWith('2');
  });
});

describe('row actions and links', () => {
  it('shows the menu of a row without triggering its click', async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    const onDelete = vi.fn();
    setup({
      onRowClick,
      rowActions: [
        { label: 'Archive', onClick: vi.fn(), isHidden: (r) => r.active },
        { label: 'Delete', color: 'red', onClick: onDelete, isDisabled: (r) => r.name === 'Bob' },
      ],
    });
    const triggers = screen.getAllByRole('button', { name: 'Row actions' });
    expect(triggers).toHaveLength(5);
    await user.click(triggers[0]);
    expect(screen.queryByRole('menuitem', { name: 'Archive' })).not.toBeInTheDocument();
    await user.click(await screen.findByRole('menuitem', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalledWith(employees[0]);
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it('renders link columns', async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    const onClick = vi.fn();
    setup({
      onRowClick,
      columns: [
        createLinkColumn<Employee>({
          accessorKey: 'name',
          header: 'Name',
          href: (r) => `#${r.id}`,
          newTab: true,
          isDisabled: (r) => r.name === 'Bob',
        }),
        createLinkColumn<Employee>({ id: 'open', header: 'Open', accessorFn: () => 'Open', onClick: (r) => onClick(r.id) }),
      ],
    });
    const link = screen.getByRole('link', { name: 'Alice' });
    expect(link).toHaveAttribute('href', '#1');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.queryByRole('link', { name: 'Bob' })).not.toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: 'Open' })[2]);
    expect(onClick).toHaveBeenCalledWith('3');
    expect(onRowClick).not.toHaveBeenCalled();
  });
});

describe('column groups and the column panel', () => {
  const columns: ColumnDef<Employee>[] = [
    { accessorKey: 'name', header: 'Name', meta: { pinned: 'left' } },
    {
      id: 'work',
      header: 'Work',
      meta: { collapsible: true },
      columns: [
        { accessorKey: 'department', header: 'Department' },
        { accessorKey: 'salary', header: 'Salary', meta: { visibleWhen: 'always' } },
      ],
    },
  ];

  it('collapses and expands a group', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const onVisibility = vi.fn();
    const { apiRef } = setup({ columns, onCollapsedColumnGroupsChange: onChange, onColumnVisibilityChange: onVisibility });
    await user.click(screen.getByRole('button', { name: /Collapse columns.*Work/ }));
    expect(onChange).toHaveBeenLastCalledWith({ work: true });
    expect(headerTexts().join()).not.toContain('Department');
    expect(headerTexts().join()).toContain('Salary');
    // The user's own visibility choices are untouched.
    expect(onVisibility).not.toHaveBeenCalled();
    act(() => apiRef.current!.setAllColumnGroupsCollapsed(false));
    expect(headerTexts().join()).toContain('Department');
  });

  it('pins columns from meta', () => {
    const { cell } = setup({ columns, enableColumnPinning: true });
    expect(cell(0, 'name')).toHaveAttribute('data-pinned', 'left');
  });

  it('docks a searchable panel with a group checkbox', async () => {
    const user = userEvent.setup();
    setup({ columns, columnManager: { variant: 'panel', title: 'Fields' } });
    await user.click(screen.getByRole('button', { name: 'Columns' }));
    const panel = screen.getByRole('region', { name: 'Columns' });
    expect(within(panel).getByText('Fields')).toBeInTheDocument();
    await user.click(within(panel).getByRole('checkbox', { name: 'Work' }));
    expect(headerTexts().join()).not.toContain('Salary');
    await user.type(within(panel).getByRole('textbox', { name: 'Search columns' }), 'sal');
    expect(within(panel).queryByRole('checkbox', { name: 'Name' })).not.toBeInTheDocument();
    await user.click(within(panel).getByRole('checkbox', { name: 'Salary' }));
    expect(headerTexts().join()).toContain('Salary');
    await user.click(within(panel).getByRole('button', { name: 'Close panel' }));
    expect(screen.queryByRole('region', { name: 'Columns' })).not.toBeInTheDocument();
  });
});

describe('editing additions', () => {
  it('keeps line breaks in a textarea and moves down after Enter', async () => {
    const user = userEvent.setup();
    const onRowUpdate = vi.fn();
    const { cell } = setup({
      enableEditing: true,
      moveDownOnEnter: true,
      onRowUpdate,
      columns: [{ accessorKey: 'name', header: 'Name', meta: { editor: 'textarea' } }, ...employeeColumns.slice(1)],
    });
    await user.dblClick(cell(0, 'name'));
    const editor = await screen.findByRole('textbox', { name: /Name/ });
    expect(editor.tagName).toBe('TEXTAREA');
    await user.clear(editor);
    await user.type(editor, 'one{Shift>}{Enter}{/Shift}two{Enter}');
    await waitFor(() => expect(onRowUpdate).toHaveBeenCalled());
    expect(onRowUpdate.mock.lastCall![0]).toMatchObject({ name: 'one\ntwo' });
    await waitFor(() => expect(cell(1, 'name')).toHaveFocus());
  });

  it('edits percent columns in percent units', async () => {
    const user = userEvent.setup();
    const onRowUpdate = vi.fn();
    const { container } = renderWithMantine(
      <DataGrid
        data={[{ rate: 0.07 }]}
        columns={[{ accessorKey: 'rate', header: 'Rate', meta: { filterVariant: 'percent' } }]}
        enableEditing
        onRowUpdate={onRowUpdate}
      />,
    );
    await user.dblClick(cellAt(container, 0, 'rate'));
    const editor = await screen.findByRole('textbox', { name: /Rate/ });
    await user.clear(editor);
    await user.type(editor, '6.8{Enter}');
    await waitFor(() => expect(onRowUpdate.mock.lastCall![0]).toMatchObject({ rate: 0.068 }));
  });
});

describe('toolbar and locale options', () => {
  it('hides filter chips and formats numbers for the locale', () => {
    const { container } = setup({
      enableFiltering: true,
      showFilterChips: false,
      locale: 'en-IN',
      defaultGlobalFilter: 'Alice',
    });
    expect(container.querySelector('[data-filter-chip], .mdg-filter-chips')).toBeNull();
    expect(columnTexts(container, 'salary')).toEqual(['1,20,000']);
  });
});
