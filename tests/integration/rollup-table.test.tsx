import { describe, expect, it, vi } from 'vitest';
import { renderHook, act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  DataGrid,
  RollupCountCell,
  RollupFilterChips,
  RollupLateBadge,
  RollupRowToggle,
  RollupTable,
  buildGroupedRollup,
  buildRollupRoute,
  filterRollupChildren,
  rollupToCsv,
  useExpansion,
  type RollupGroupColumn,
} from '../../src';
import { renderWithMantine } from '../utils';

interface SampleOrder {
  id: string;
  groups: Array<{ id: string; label: string }>;
  status: 'pending' | 'shipped' | 'done';
  late: boolean;
  amount: number;
}

const statuses: RollupGroupColumn[] = [
  { key: 'pending', label: 'Pending' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'done', label: 'Done' },
];

const sampleOrders: SampleOrder[] = [
  {
    id: 'O1',
    groups: [
      { id: 'cat-a', label: 'Apparel' },
      { id: 'cat-a', label: 'Apparel' }, // duplicate group ref should only count once
      { id: 'cat-b', label: 'Festive' }, // overlap across two groups
    ],
    status: 'pending',
    late: true,
    amount: 100,
  },
  {
    id: 'O2',
    groups: [{ id: 'cat-a', label: 'Apparel' }],
    status: 'shipped',
    late: false,
    amount: 200,
  },
  {
    id: 'O3',
    groups: [{ id: 'cat-a', label: 'Apparel' }],
    status: 'done',
    late: false,
    amount: 50,
  },
  {
    id: 'O4',
    groups: [{ id: 'cat-c', label: 'Kitchen' }],
    status: 'pending',
    late: false,
    amount: 75,
  },
];

describe('Layer 1: buildGroupedRollup & helpers', () => {
  it('deduplicates records per group, detects overlap, computes chip counts, and respects topN/sampleSize', () => {
    const result = buildGroupedRollup(sampleOrders, {
      groups: statuses,
      getGroups: (o) => o.groups,
      getStatus: (o) => o.status,
      isLate: (o) => o.late,
      closedStatuses: ['done'],
      getAmount: (o) => o.amount,
      topN: 2,
      sampleSize: 2,
      buildRoute: (g) => buildRollupRoute('/orders', g.id),
    });

    expect(result.overlapping).toBe(true);
    expect(result.hiddenGroups).toBe(1);
    expect(result.rows).toHaveLength(2);

    // Sorted by count desc: Apparel (3), Festive (1, late 1) beats Kitchen (1, late 0)
    const apparel = result.rows[0];
    expect(apparel.label).toBe('Apparel');
    expect(apparel.total).toBe(3);
    expect(apparel.byGroup).toEqual({ pending: 1, shipped: 1, done: 1 });
    expect(apparel.late).toBe(1);
    expect(apparel.amount).toBe(350);
    expect(apparel.children).toHaveLength(2);
    expect(apparel.moreCount).toBe(1);
    expect(apparel.route).toBe('/orders?category=cat-a');
    expect(apparel.chipCounts).toEqual([
      { key: 'OPEN', label: 'Open', count: 2 },
      { key: 'LATE', label: 'Late', count: 1 },
      { key: 'ALL', label: 'All', count: 3 },
      { key: 'pending', label: 'Pending', count: 1 },
      { key: 'shipped', label: 'Shipped', count: 1 },
      { key: 'done', label: 'Done', count: 1 },
    ]);

    // Footer counts unique records across overlapping groups
    expect(result.footer).toEqual({
      total: 4,
      byGroup: { pending: 2, shipped: 1, done: 1 },
      late: 1,
      amount: 425,
    });

    const csv = rollupToCsv(result, { categoryLabel: 'Category', totalLabel: 'Orders' });
    expect(csv).toContain('Category,Orders,Pending,Shipped,Done,Late,Amount');
    expect(csv).toContain('Apparel,3,1,1,1,1,350');
    expect(csv).toContain('Total,4,2,1,1,1,425');
  });
});

describe('Layer 3: useExpansion & filterRollupChildren', () => {
  it('toggles rows, opens specific cells, switches filters, and collapses', () => {
    const { result } = renderHook(() => useExpansion('OPEN'));
    expect(result.current.expanded).toBeNull();

    act(() => result.current.toggleRow('cat-a'));
    expect(result.current.expanded).toEqual({ key: 'cat-a', filter: 'OPEN' });
    expect(result.current.isOpen('cat-a')).toBe(true);

    act(() => result.current.openCell('cat-b', 'pending'));
    expect(result.current.expanded).toEqual({ key: 'cat-b', filter: 'pending' });

    act(() => result.current.setFilter('LATE'));
    expect(result.current.expanded).toEqual({ key: 'cat-b', filter: 'LATE' });

    act(() => result.current.toggleRow('cat-b'));
    expect(result.current.expanded).toBeNull();

    act(() => result.current.openCell('cat-a', 'ALL'));
    act(() => result.current.collapse());
    expect(result.current.expanded).toBeNull();
  });

  it('filters children on ALL, OPEN, LATE, and status keys', () => {
    const accessors = {
      getStatus: (o: SampleOrder) => o.status,
      isLate: (o: SampleOrder) => o.late,
      isOpen: (o: SampleOrder) => o.status !== 'done',
    };

    expect(filterRollupChildren(sampleOrders, 'ALL', accessors).map((o) => o.id)).toEqual(['O1', 'O2', 'O3', 'O4']);
    expect(filterRollupChildren(sampleOrders, 'OPEN', accessors).map((o) => o.id)).toEqual(['O1', 'O2', 'O4']);
    expect(filterRollupChildren(sampleOrders, 'LATE', accessors).map((o) => o.id)).toEqual(['O1']);
    expect(filterRollupChildren(sampleOrders, 'shipped', accessors).map((o) => o.id)).toEqual(['O2']);
  });
});

describe('Layer 2: RollupTable component', () => {
  it('renders table rows, footer, overlap note, heat-tinted clickable cells, and expandable colSpan panel', async () => {
    const user = userEvent.setup();
    const onExportCsv = vi.fn();
    const onToggle = vi.fn();
    const onCellClick = vi.fn();
    const onChipChange = vi.fn();

    renderWithMantine(
      <RollupTable
        label="Orders rollup"
        title="Orders summary"
        onExportCsv={onExportCsv}
        columns={[
          { key: 'cat', label: 'Category' },
          { key: 'pending', label: 'Pending', align: 'right' },
          { key: 'late', label: 'Late', align: 'right' },
        ]}
        rows={[
          {
            key: 'apparel',
            label: 'Apparel',
            open: true,
            cells: [
              <RollupRowToggle key="t" label="Apparel" open onClick={() => onToggle('apparel')} ariaLabel="Collapse Apparel" />,
              <RollupCountCell
                key="p"
                value={3}
                max={6}
                active
                expanded
                ariaLabel="Apparel: 3 pending"
                onClick={() => onCellClick('apparel', 'pending')}
              />,
              <RollupLateBadge key="l" count={2} onClick={() => onCellClick('apparel', 'LATE')} />,
            ],
            card: <div>Apparel card</div>,
            panel: (
              <RollupFilterChips
                chips={[
                  { key: 'OPEN', label: 'Open', count: 3 },
                  { key: 'LATE', label: 'Late', count: 2 },
                ]}
                activeFilter="OPEN"
                onChange={onChipChange}
                shownCount={2}
                totalCount={3}
                noun="orders"
              />
            ),
          },
          {
            key: 'empty-cat',
            label: 'Books',
            open: false,
            cells: [
              <RollupRowToggle key="t" label="Books" open={false} onClick={() => onToggle('empty-cat')} ariaLabel="Expand Books" />,
              <RollupCountCell
                key="p"
                value={0}
                max={6}
                ariaLabel="Books: 0 pending"
                onClick={() => onCellClick('empty-cat', 'pending')}
              />,
              <RollupLateBadge key="l" count={0} />,
            ],
            card: <div>Books card</div>,
          },
        ]}
        footer={['Total', 3, '2 late']}
        footerNote="Groups overlap; footer counts unique records."
      />,
    );

    expect(screen.getByRole('table', { name: 'Orders rollup' })).toBeInTheDocument();
    expect(screen.getByText('Groups overlap; footer counts unique records.')).toBeInTheDocument();
    expect(screen.getByText('Showing 2 of 3 orders')).toBeInTheDocument();

    const activeCountBtn = screen.getByRole('button', { name: 'Apparel: 3 pending' });
    expect(activeCountBtn).toHaveAttribute('aria-pressed', 'true');
    expect(activeCountBtn).toHaveAttribute('aria-expanded', 'true');
    expect(activeCountBtn.style.getPropertyValue('--rollup-heat')).toBe('0.500');

    const zeroBtn = screen.getByRole('button', { name: 'Books: 0 pending' });
    expect(zeroBtn).toHaveAttribute('data-zero', 'true');

    await user.click(activeCountBtn);
    expect(onCellClick).toHaveBeenCalledWith('apparel', 'pending');

    await user.click(screen.getByRole('button', { name: 'Late (2)' }));
    expect(onChipChange).toHaveBeenCalledWith('LATE');

    await user.click(screen.getByRole('button', { name: 'Export CSV' }));
    expect(onExportCsv).toHaveBeenCalledTimes(1);
  });

  it('supports keyboard navigation (ArrowDown, Enter, Escape) and card mode / error / empty states', async () => {
    const user = userEvent.setup();
    const onRowKeyToggle = vi.fn();
    const onCollapse = vi.fn();
    const onRetry = vi.fn();

    const { rerender } = renderWithMantine(
      <RollupTable
        label="Orders rollup"
        columns={[{ key: 'cat', label: 'Category' }]}
        rows={[
          { key: 'a', label: 'Apparel', cells: ['Apparel'], card: <span>Apparel card</span> },
          { key: 'b', label: 'Books', cells: ['Books'], card: <span>Books card</span> },
        ]}
        onRowKeyToggle={onRowKeyToggle}
        onCollapse={onCollapse}
      />,
    );

    const rowA = screen.getByRole('row', { name: 'Apparel' });
    const rowB = screen.getByRole('row', { name: 'Books' });
    rowA.focus();
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(rowB);
    await user.keyboard('{Enter}');
    expect(onRowKeyToggle).toHaveBeenCalledWith('b');
    await user.keyboard('{Escape}');
    expect(onCollapse).toHaveBeenCalledTimes(1);

    rerender(
      <RollupTable
        label="Orders rollup"
        viewMode="card"
        columns={[{ key: 'cat', label: 'Category' }]}
        rows={[{ key: 'a', label: 'Apparel', cells: ['Apparel'], card: <span>Apparel card</span> }]}
      />,
    );
    expect(screen.getByRole('list', { name: 'Orders rollup' })).toBeInTheDocument();
    expect(screen.getByText('Apparel card')).toBeInTheDocument();

    rerender(
      <RollupTable
        label="Orders rollup"
        columns={[{ key: 'cat', label: 'Category' }]}
        rows={[]}
        error={new Error('Server offline')}
        onRetry={onRetry}
      />,
    );
    expect(screen.getByText('Server offline')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    rerender(<RollupTable label="Orders rollup" columns={[{ key: 'cat', label: 'Category' }]} rows={[]} loading skeletonRows={3} />);
    expect(screen.getByLabelText('Loading Orders rollup')).toBeInTheDocument();

    rerender(<RollupTable label="Orders rollup" columns={[{ key: 'cat', label: 'Category' }]} rows={[]} />);
    expect(screen.getByText('No grouped data yet')).toBeInTheDocument();
  });

  it('works declaratively with just data and simple props (no manual useExpansion needed)', async () => {
    const user = userEvent.setup();
    const onViewAll = vi.fn();
    const result = buildGroupedRollup(sampleOrders, {
      groups: statuses,
      getGroups: (o) => o.groups,
      getStatus: (o) => o.status,
      isLate: (o) => o.late,
      closedStatuses: ['done'],
      getAmount: (o) => o.amount,
      buildRoute: (g) => buildRollupRoute('/orders', g.id),
    });

    renderWithMantine(
      <RollupTable<SampleOrder>
        data={result}
        label="Orders rollup"
        entityLabel="Category"
        totalLabel="Orders"
        noun="orders"
        heatTint
        exportCsv="orders.csv"
        getChildStatus={(o) => o.status}
        isChildLate={(o) => o.late}
        isChildOpen={(o) => o.status !== 'done'}
        childColumns={[{ key: 'id', label: 'Order', render: (o) => o.id }]}
        renderChildDetail={(o) => <div>Details for {o.id}</div>}
        onViewAll={onViewAll}
      />,
    );

    expect(screen.getByText('Total (unique)')).toBeInTheDocument();
    expect(screen.getByText(/Footer counts unique orders/)).toBeInTheDocument();

    // Clicking a count cell opens the row pre-filtered on that status automatically
    await user.click(screen.getByRole('button', { name: 'Apparel: 1 Pending orders' }));
    expect(screen.getByText('O1')).toBeInTheDocument();
    expect(screen.queryByText('O2')).not.toBeInTheDocument();
    expect(screen.getByText('Showing 1 of 1 orders')).toBeInTheDocument();

    // Expand nested child detail
    await user.click(screen.getByRole('button', { name: 'Show details' }));
    expect(screen.getByText('Details for O1')).toBeInTheDocument();

    // View all carries ?category=&status=
    await user.click(screen.getByRole('button', { name: 'View all (1)' }));
    expect(onViewAll).toHaveBeenCalledWith('/orders?category=cat-a&status=pending', expect.anything(), 'pending');
  });

  it('supports list, report, and rollup variants directly through the single DataGrid component', async () => {
    const user = userEvent.setup();
    const rollupResult = buildGroupedRollup(sampleOrders, {
      groups: statuses,
      getGroups: (o) => o.groups,
      getStatus: (o) => o.status,
      isLate: (o) => o.late,
      closedStatuses: ['done'],
      getAmount: (o) => o.amount,
    });

    const { rerender } = renderWithMantine(
      <DataGrid<SampleOrder>
        variant="report"
        noun="orders"
        data={sampleOrders}
        columns={[
          { id: 'id', header: 'ID', accessor: 'id', filter: 'text' },
          {
            id: 'amount',
            header: 'Amount',
            accessor: 'amount',
            filter: 'number',
            totals: (rows) => rows.reduce((s, r) => s + r.amount, 0),
          },
        ]}
      />,
    );
    expect(screen.getByRole('columnheader', { name: '#' })).toBeInTheDocument();
    expect(screen.getByText('425')).toBeInTheDocument();

    rerender(
      <DataGrid<SampleOrder>
        variant="rollup"
        data={rollupResult}
        aria-label="Orders rollup"
        noun="orders"
        getChildStatus={(o) => o.status}
        isChildLate={(o) => o.late}
        isChildOpen={(o) => o.status !== 'done'}
        childColumns={[{ key: 'id', label: 'Order', render: (o) => o.id }]}
      />,
    );
    expect(screen.getByRole('table', { name: 'Orders rollup' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Apparel: 1 Pending orders' }));
    expect(screen.getByText('O1')).toBeInTheDocument();
  });
});
