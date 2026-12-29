import { useMemo, useState } from 'react';
import { Badge, Button, Group, SegmentedControl, Stack, Switch, Text } from '@mantine/core';
import { IconEye, IconPencil, IconTrash } from '@tabler/icons-react';
import { DataGrid, type AppTableColumn, type AppTableVariant } from '@kvmb/react-data-grid';

interface EcommerceOrder {
  id: string;
  orderNo: string;
  customer: string;
  city: string;
  vendor: string;
  status: 'Paid' | 'Pending' | 'Shipped' | 'Cancelled';
  amount: number;
  items: number;
  date: string;
}

const ORDERS: EcommerceOrder[] = [
  {
    id: '1',
    orderNo: 'ORD-2401',
    customer: 'Ananya Sharma',
    city: 'Mumbai',
    vendor: 'LoomKraft',
    status: 'Pending',
    amount: 4850,
    items: 3,
    date: '2026-12-01',
  },
  {
    id: '2',
    orderNo: 'ORD-2402',
    customer: 'Vikram Rao',
    city: 'Bengaluru',
    vendor: 'CottonHub',
    status: 'Paid',
    amount: 12400,
    items: 6,
    date: '2026-12-02',
  },
  {
    id: '3',
    orderNo: 'ORD-2403',
    customer: 'Meera Nair',
    city: 'Chennai',
    vendor: 'SilkRoute',
    status: 'Shipped',
    amount: 7900,
    items: 2,
    date: '2026-12-03',
  },
  {
    id: '4',
    orderNo: 'ORD-2404',
    customer: 'Arjun Mehta',
    city: 'Mumbai',
    vendor: 'CottonHub',
    status: 'Paid',
    amount: 3150,
    items: 1,
    date: '2026-12-04',
  },
  {
    id: '5',
    orderNo: 'ORD-2405',
    customer: 'Priya Menon',
    city: 'Kochi',
    vendor: 'LoomKraft',
    status: 'Cancelled',
    amount: 2200,
    items: 2,
    date: '2026-12-05',
  },
  {
    id: '6',
    orderNo: 'ORD-2406',
    customer: 'Karthik Iyer',
    city: 'Chennai',
    vendor: 'ThreadMill',
    status: 'Pending',
    amount: 15800,
    items: 8,
    date: '2026-12-06',
  },
  {
    id: '7',
    orderNo: 'ORD-2407',
    customer: 'Neha Verma',
    city: 'Delhi',
    vendor: 'SilkRoute',
    status: 'Shipped',
    amount: 6400,
    items: 4,
    date: '2026-12-07',
  },
  {
    id: '8',
    orderNo: 'ORD-2408',
    customer: 'Rohan Kulkarni',
    city: 'Pune',
    vendor: 'ThreadMill',
    status: 'Paid',
    amount: 9100,
    items: 5,
    date: '2026-12-08',
  },
  {
    id: '9',
    orderNo: 'ORD-2409',
    customer: 'Divya Krishnan',
    city: 'Bengaluru',
    vendor: 'LoomKraft',
    status: 'Pending',
    amount: 5300,
    items: 2,
    date: '2026-12-09',
  },
  {
    id: '10',
    orderNo: 'ORD-2410',
    customer: 'Siddharth Joshi',
    city: 'Mumbai',
    vendor: 'SilkRoute',
    status: 'Paid',
    amount: 11200,
    items: 7,
    date: '2026-12-10',
  },
  {
    id: '11',
    orderNo: 'ORD-2411',
    customer: 'Kavya Reddy',
    city: 'Hyderabad',
    vendor: 'CottonHub',
    status: 'Shipped',
    amount: 4250,
    items: 3,
    date: '2026-12-11',
  },
  {
    id: '12',
    orderNo: 'ORD-2412',
    customer: 'Suresh Babu',
    city: 'Chennai',
    vendor: 'LoomKraft',
    status: 'Pending',
    amount: 8700,
    items: 4,
    date: '2026-12-12',
  },
];

const statusColor: Record<EcommerceOrder['status'], string> = {
  Paid: 'green',
  Pending: 'yellow',
  Shipped: 'blue',
  Cancelled: 'red',
};

const statusTint: Record<EcommerceOrder['status'], string> = {
  Paid: 'light-dark(rgba(43, 138, 62, 0.05), rgba(64, 192, 87, 0.08))',
  Pending: 'light-dark(rgba(230, 119, 0, 0.06), rgba(250, 176, 5, 0.08))',
  Shipped: 'light-dark(rgba(25, 113, 194, 0.05), rgba(51, 154, 240, 0.08))',
  Cancelled: 'light-dark(rgba(201, 42, 42, 0.06), rgba(250, 82, 82, 0.1))',
};

const formatInr = (value: number) => `₹${value.toLocaleString('en-IN')}`;

const columns: AppTableColumn<EcommerceOrder>[] = [
  { id: 'orderNo', header: 'Order #', accessor: 'orderNo', size: 120, filter: 'text' },
  { id: 'customer', header: 'Customer', accessor: 'customer', size: 170, filter: 'text' },
  { id: 'city', header: 'City', accessor: 'city', size: 120, filter: 'set' },
  { id: 'vendor', header: 'Vendor', accessor: 'vendor', size: 130, filter: 'set' },
  {
    id: 'status',
    header: 'Status',
    accessor: 'status',
    size: 120,
    filter: 'set',
    options: (['Paid', 'Pending', 'Shipped', 'Cancelled'] as const).map((value) => ({ value, label: value })),
    cell: (row) => (
      <Badge size="xs" variant="light" color={statusColor[row.status]}>
        {row.status}
      </Badge>
    ),
  },
  {
    id: 'items',
    header: 'Items',
    accessor: 'items',
    size: 90,
    filter: 'number',
    align: 'right',
    totals: (rows) => rows.reduce((sum, r) => sum + r.items, 0),
  },
  {
    id: 'amount',
    header: 'Amount',
    accessor: 'amount',
    size: 130,
    filter: 'number',
    align: 'right',
    format: (v) => formatInr(Number(v ?? 0)),
    totals: (rows) => formatInr(rows.reduce((sum, r) => sum + r.amount, 0)),
  },
  { id: 'date', header: 'Date', accessor: 'date', size: 120, filter: 'date' },
];

export default function AppTableDemo() {
  const [variant, setVariant] = useState<AppTableVariant>('list');
  const [viewMode, setViewMode] = useState<'auto' | 'table' | 'card'>('auto');
  const [showTruncated, setShowTruncated] = useState(false);
  const [lastAction, setLastAction] = useState<string | null>(null);

  const stats = useMemo(() => {
    const total = ORDERS.reduce((sum, o) => sum + o.amount, 0);
    const pending = ORDERS.filter((o) => o.status === 'Pending').length;
    return [
      { label: 'Orders', value: ORDERS.length, hint: 'last 12 days' },
      { label: 'Gross value', value: formatInr(total), hint: 'incl. GST' },
      { label: 'Pending', value: pending, hint: 'awaiting payment' },
      { label: 'Vendors', value: new Set(ORDERS.map((o) => o.vendor)).size, hint: 'active' },
    ];
  }, []);

  return (
    <Stack gap="sm">
      <Group justify="space-between" gap="sm" wrap="wrap">
        <Group gap="sm" wrap="wrap">
          <SegmentedControl
            size="xs"
            value={variant}
            onChange={(v) => setVariant(v as AppTableVariant)}
            data={[
              { value: 'list', label: 'List' },
              { value: 'simple', label: 'Simple' },
              { value: 'report', label: 'Report' },
            ]}
          />
          <SegmentedControl
            size="xs"
            value={viewMode}
            onChange={(v) => setViewMode(v as 'auto' | 'table' | 'card')}
            data={[
              { value: 'auto', label: 'Auto' },
              { value: 'table', label: 'Table' },
              { value: 'card', label: 'Cards' },
            ]}
          />
        </Group>
        <Switch
          size="xs"
          label="Simulate 5,000-row cap warning"
          checked={showTruncated}
          onChange={(e) => setShowTruncated(e.currentTarget.checked)}
        />
      </Group>

      <DataGrid<EcommerceOrder>
        tableKey="demo-admin-orders"
        noun="orders"
        variant={variant}
        viewMode={viewMode}
        columns={columns}
        data={variant === 'simple' ? ORDERS.slice(0, 5) : ORDERS}
        stats={variant === 'report' ? stats : undefined}
        truncatedLimit={showTruncated ? 5000 : undefined}
        totalAvailable={showTruncated ? 8420 : undefined}
        export={{ filename: 'orders' }}
        rowStyle={(row) => ({ background: statusTint[row.status] })}
        onRowClick={(row) => setLastAction(`Opened ${row.orderNo}`)}
        rowActions={[
          { label: 'View order', icon: <IconEye size={14} />, onClick: (r) => setLastAction(`Viewing ${r.orderNo}`) },
          {
            label: 'Edit order',
            icon: <IconPencil size={14} />,
            hidden: (r) => r.status === 'Cancelled',
            onClick: (r) => setLastAction(`Editing ${r.orderNo}`),
          },
          {
            label: 'Cancel',
            icon: <IconTrash size={14} />,
            color: 'red',
            hidden: (r) => r.status !== 'Pending',
            onClick: (r) => setLastAction(`Cancelled ${r.orderNo}`),
          },
        ]}
        selection={
          variant === 'list'
            ? {
                toolbar: ({ selectedRows, clearSelection }) => (
                  <Button
                    size="compact-xs"
                    variant="light"
                    onClick={() => {
                      setLastAction(`Marked ${selectedRows.length} order(s) shipped`);
                      clearSelection();
                    }}
                  >
                    Mark shipped
                  </Button>
                ),
              }
            : undefined
        }
        cardView={(row) => (
          <Stack gap={4}>
            <Group justify="space-between" gap="xs" wrap="nowrap">
              <Text size="sm" fw={700} truncate>
                {row.orderNo} · {row.customer}
              </Text>
              <Badge size="xs" variant="light" color={statusColor[row.status]}>
                {row.status}
              </Badge>
            </Group>
            <Group justify="space-between" gap="xs">
              <Text size="xs" c="dimmed">
                {row.city} · {row.vendor} · {row.items} items
              </Text>
              <Text size="sm" fw={600}>
                {formatInr(row.amount)}
              </Text>
            </Group>
          </Stack>
        )}
      />
      {lastAction && (
        <Text size="xs" c="dimmed">
          Last action: {lastAction}
        </Text>
      )}
    </Stack>
  );
}
