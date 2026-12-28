import { useRef, useState } from 'react';
import { Badge, Button, Group, Stack, Text } from '@mantine/core';
import { IconCopy, IconTrash } from '@tabler/icons-react';
import type { ColumnDef } from '@tanstack/react-table';
import { DataGrid, createLinkColumn, formatCurrency, type DataGridApi, type RowAction } from '@kvmb/react-data-grid';

interface Order {
  id: string;
  customer: string;
  region: string;
  orderedOn: string;
  q1: number;
  q2: number;
  q3: number;
  q4: number;
  total: number;
  margin: number;
  notes: string;
}

const CUSTOMERS = ['Northwind', 'Contoso', 'Fabrikam', 'Adatum', 'Litware', 'Proseware', 'Tailspin', 'Wingtip'];
const REGIONS = ['North', 'South', 'East', 'West'];
const LOCALE = 'en-IN';
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);

const orders: Order[] = Array.from({ length: 60 }, (_, i) => {
  const quarters = [1, 2, 3, 4].map((q) => 40_000 + ((i * 7919 + q * 104_729) % 260_000));
  return {
    id: `SO-${1001 + i}`,
    customer: CUSTOMERS[i % CUSTOMERS.length],
    region: REGIONS[i % REGIONS.length],
    orderedOn: daysAgo(i * 5),
    q1: quarters[0],
    q2: quarters[1],
    q3: quarters[2],
    q4: quarters[3],
    total: quarters.reduce((sum, n) => sum + n, 0),
    margin: 0.05 + (i % 9) * 0.025,
    notes: i % 4 === 0 ? 'Deliver before noon.\nCall the front desk on arrival.' : '',
  };
});

const money = (value: unknown) => formatCurrency(value, 'INR', LOCALE, { maximumFractionDigits: 0 });

const amount = (key: 'q1' | 'q2' | 'q3' | 'q4' | 'total', header: string): ColumnDef<Order> => ({
  accessorKey: key,
  header,
  size: 120,
  meta: {
    filterVariant: 'number',
    format: money,
    excelNumberFormat: '#,##0',
    visibleWhen: key === 'total' ? 'always' : 'expanded',
    excel: key === 'total' ? { footer: [{ formula: 'sum' }], headerFillColor: '#E7F5FF' } : undefined,
  },
});

const columns: ColumnDef<Order>[] = [
  createLinkColumn<Order>({
    accessorKey: 'id',
    header: 'Order',
    size: 110,
    href: (row) => `#/spreadsheet?order=${row.id}`,
    onClick: (_row, event) => event.preventDefault(), // e.g. navigate with your router
    meta: { pinned: 'left', editable: false, filterPlaceholder: 'SO-…' },
  }),
  { accessorKey: 'customer', header: 'Customer', size: 150, meta: { filterPlaceholder: 'Search' } },
  {
    accessorKey: 'region',
    header: 'Region',
    size: 120,
    meta: { filterVariant: 'select' },
    cell: ({ getValue }) => (
      <Badge variant="default" size="sm">
        {getValue<string>()}
      </Badge>
    ),
  },
  { accessorKey: 'orderedOn', header: 'Ordered on', size: 150, meta: { filterVariant: 'date' } },
  {
    id: 'revenue',
    header: 'Revenue',
    meta: { collapsible: true },
    columns: [amount('q1', 'Q1'), amount('q2', 'Q2'), amount('q3', 'Q3'), amount('q4', 'Q4'), amount('total', 'Total')],
  },
  { accessorKey: 'margin', header: 'Margin', size: 110, meta: { filterVariant: 'percent' } },
  { accessorKey: 'notes', header: 'Notes', size: 200, meta: { editor: 'textarea', excel: { wrapText: true, width: 32 } } },
];

export default function SpreadsheetDemo() {
  const api = useRef<DataGridApi<Order>>(null);
  const [rows, setRows] = useState(orders);
  const [selected, setSelected] = useState(0);

  const rowActions: RowAction<Order>[] = [
    {
      label: 'Duplicate',
      icon: <IconCopy size={14} />,
      onClick: (row) => setRows((list) => [{ ...row, id: `${row.id}-copy-${list.length}` }, ...list]),
    },
    {
      label: 'Delete',
      icon: <IconTrash size={14} />,
      color: 'red',
      isDisabled: (row) => row.region === 'North',
      onClick: (row) => setRows((list) => list.filter((r) => r.id !== row.id)),
    },
  ];

  return (
    <Stack>
      <Group>
        <Button size="xs" variant="light" onClick={() => void api.current?.copySelectedCells()}>
          Copy selected cells
        </Button>
        <Button size="xs" variant="light" onClick={() => api.current?.setAllColumnGroupsCollapsed(true)}>
          Collapse column groups
        </Button>
        <Text size="sm">{selected ? `${selected} range(s) selected` : 'Drag over cells to select a range'}</Text>
      </Group>
      <DataGrid
        apiRef={api}
        data={rows}
        columns={columns}
        getRowId={(row) => row.id}
        locale={LOCALE}
        height={460}
        layoutMode="fixed"
        enableCellSelection
        onCellSelectionChange={(ranges) => setSelected(ranges.length)}
        enableContextMenu
        enableFiltering
        enableFilterRow
        enableFullscreen
        enableColumnPinning
        enableColumnOrdering
        columnManager={{ variant: 'panel' }}
        rowActions={rowActions}
        enableEditing
        moveDownOnEnter
        onRowUpdate={(updated) => setRows((list) => list.map((r) => (r.id === updated.id ? updated : r)))}
        enableExport
        exportOptions={{ filename: 'orders', excel: { title: 'Orders by quarter', groupHeaders: true } }}
        aria-label="Orders"
      />
    </Stack>
  );
}
