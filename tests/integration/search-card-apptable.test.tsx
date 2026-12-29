import { describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppTable, DataGrid, type AppTableColumn } from '../../src';
import { columnTexts, employeeColumns, employees, renderWithMantine, type Employee } from '../utils';

describe('multi-term global search', () => {
  it('matches rows where every whitespace-separated term appears in at least one searchable column', () => {
    const { container, rerender } = renderWithMantine(
      <DataGrid data={employees} columns={employeeColumns} enableFiltering globalFilter="engineering carol" />,
    );
    expect(columnTexts(container, 'name')).toEqual(['Carol']);

    rerender(<DataGrid data={employees} columns={employeeColumns} enableFiltering globalFilter="sales 95000" />);
    expect(columnTexts(container, 'name')).toEqual(['Eve']);

    rerender(<DataGrid data={employees} columns={employeeColumns} enableFiltering globalFilter="engineering 80000" />);
    expect(columnTexts(container, 'name')).toEqual([]);
  });

  it('ignores columns marked enableGlobalFilter: false', () => {
    const columns = [
      employeeColumns[0],
      { ...employeeColumns[1], enableGlobalFilter: false },
      employeeColumns[2],
    ];
    const { container } = renderWithMantine(
      <DataGrid data={employees} columns={columns} enableFiltering globalFilter="alice engineering" />,
    );
    expect(columnTexts(container, 'name')).toEqual([]);
  });
});

describe('mobile card view (renderCard)', () => {
  it('renders cards with selection, row styles, click handler, and row actions', async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    const onAction = vi.fn();
    const onSelection = vi.fn();

    renderWithMantine(
      <DataGrid<Employee>
        aria-label="Employees"
        data={employees}
        columns={employeeColumns}
        viewMode="card"
        enableRowSelection
        onRowSelectionChange={onSelection}
        onRowClick={(row) => onRowClick(row.original.id)}
        getRowStyle={(row) => (row.original.id === '1' ? { borderLeftWidth: 4 } : undefined)}
        rowActions={[
          { label: 'Inspect', onClick: (r) => onAction(r.id) },
          { label: 'Hidden', onClick: () => {}, isHidden: (r) => r.id === '1' },
        ]}
        renderCard={({ row }) => (
          <div>
            <strong>{row.original.name}</strong>
            <span>{row.original.department}</span>
          </div>
        )}
      />,
    );

    const list = screen.getByRole('list', { name: 'Employees' });
    const cards = within(list).getAllByRole('listitem');
    expect(cards).toHaveLength(employees.length);
    expect(cards[0].style.borderLeftWidth).toBe('4px');

    await user.click(within(cards[0]).getByText('Alice'));
    expect(onRowClick).toHaveBeenCalledWith('1');

    await user.click(within(cards[0]).getByRole('checkbox', { name: 'Select row' }));
    expect(onSelection).toHaveBeenLastCalledWith({ '1': true });

    await user.click(within(cards[0]).getByRole('button', { name: 'Row actions' }));
    expect(screen.queryByRole('menuitem', { name: 'Hidden' })).not.toBeInTheDocument();
    await user.click(await screen.findByRole('menuitem', { name: 'Inspect' }));
    expect(onAction).toHaveBeenCalledWith('1');
  });

  it('renders empty, error, and skeleton states in card view', () => {
    const { rerender, container } = renderWithMantine(
      <DataGrid<Employee>
        aria-label="Employees"
        data={[]}
        columns={employeeColumns}
        viewMode="card"
        renderCard={({ row }) => <span>{row.original.name}</span>}
      />,
    );
    expect(screen.getByText('No rows to display')).toBeInTheDocument();

    rerender(
      <DataGrid<Employee>
        aria-label="Employees"
        data={[]}
        columns={employeeColumns}
        viewMode="card"
        loading
        skeletonRows={3}
        renderCard={({ row }) => <span>{row.original.name}</span>}
      />,
    );
    expect(container.querySelectorAll('.mdg-card[data-skeleton]')).toHaveLength(3);

    rerender(
      <DataGrid<Employee>
        aria-label="Employees"
        data={[]}
        columns={employeeColumns}
        viewMode="card"
        error={new Error('Network down')}
        onRetry={() => {}}
        renderCard={({ row }) => <span>{row.original.name}</span>}
      />,
    );
    expect(screen.getByText('Network down')).toBeInTheDocument();
  });
});

describe('AppTable wrapper', () => {
  const columns: AppTableColumn<Employee>[] = [
    { id: 'name', header: 'Name', accessor: 'name', filter: 'text' },
    { id: 'department', header: 'Department', accessor: 'department', filter: 'set' },
    {
      id: 'salary',
      header: 'Salary',
      accessor: 'salary',
      filter: 'number',
      totals: (rows) => rows.reduce((s, r) => s + r.salary, 0),
    },
  ];

  it('supports noun empty state, truncation warning, report serial column, and totals', () => {
    const { rerender } = renderWithMantine(
      <AppTable<Employee> noun="orders" columns={columns} rows={[]} />,
    );
    expect(screen.getByText('No orders yet')).toBeInTheDocument();

    rerender(
      <AppTable<Employee>
        noun="orders"
        variant="report"
        columns={columns}
        rows={employees}
        truncatedLimit={5000}
        totalAvailable={8420}
        stats={[{ label: 'Total orders', value: 5 }]}
      />,
    );
    expect(screen.getByText(/Showing the first 5,000 of 8,420 orders/)).toBeInTheDocument();
    expect(screen.getByText('Total orders')).toBeInTheDocument();
    expect(screen.getByText('500000')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: '#' })).toBeInTheDocument();
  });

  it('supports server mode callback mapping with 1-based page index', () => {
    const onChange = vi.fn();
    renderWithMantine(
      <AppTable<Employee>
        noun="units"
        columns={columns}
        rows={employees}
        mode={{
          server: { total: 100, page: 2, pageSize: 10, onChange },
        }}
      />,
    );
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ page: 2, pageSize: 10, sort: [], search: '' }),
    );
  });
});
