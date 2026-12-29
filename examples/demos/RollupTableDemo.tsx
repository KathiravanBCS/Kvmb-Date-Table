import { useMemo, useState } from 'react';
import { Badge, Group, SegmentedControl, Stack, Text } from '@mantine/core';
import { DataGrid, buildGroupedRollup, buildRollupRoute, type RollupChildColumn, type RollupGroupColumn } from '@kvmb/react-data-grid';

type OrderStatus = 'pending' | 'packed' | 'shipped' | 'delivered';

interface OrderItem {
  sku: string;
  name: string;
  qty: number;
  price: number;
}

interface OrderRecord {
  id: string;
  customer: string;
  city: string;
  categories: Array<{ id: string; label: string }>;
  status: OrderStatus;
  dueDate: string;
  isLate: boolean;
  amount: number;
  items: OrderItem[];
}

const STATUS_GROUPS: RollupGroupColumn[] = [
  { key: 'pending', label: 'Pending' },
  { key: 'packed', label: 'Packed' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
];

const STATUS_COLOR: Record<OrderStatus, string> = {
  pending: 'yellow',
  packed: 'blue',
  shipped: 'violet',
  delivered: 'teal',
};

const SAMPLE_ORDERS: OrderRecord[] = [
  {
    id: 'ORD-401',
    customer: 'Asha Menon',
    city: 'Mumbai',
    categories: [{ id: 'apparel', label: 'Apparel & Silk' }],
    status: 'pending',
    dueDate: '2026-12-20',
    isLate: true,
    amount: 8400,
    items: [
      { sku: 'SLK-11', name: 'Kanchipuram Silk Saree', qty: 1, price: 6900 },
      { sku: 'BLZ-04', name: 'Embroidered Blouse Piece', qty: 1, price: 1500 },
    ],
  },
  {
    id: 'ORD-402',
    customer: 'Rohan Kulkarni',
    city: 'Pune',
    categories: [
      { id: 'apparel', label: 'Apparel & Silk' },
      { id: 'festive', label: 'Festive Gifting' },
    ],
    status: 'packed',
    dueDate: '2026-12-22',
    isLate: true,
    amount: 12200,
    items: [
      { sku: 'KRT-21', name: 'Linen Kurta Set', qty: 2, price: 4600 },
      { sku: 'BOX-09', name: 'Gift Hamper Wrap', qty: 1, price: 3000 },
    ],
  },
  {
    id: 'ORD-403',
    customer: 'Priya Nair',
    city: 'Kochi',
    categories: [{ id: 'apparel', label: 'Apparel & Silk' }],
    status: 'shipped',
    dueDate: '2026-12-30',
    isLate: false,
    amount: 4100,
    items: [{ sku: 'DUP-07', name: 'Organza Dupatta', qty: 2, price: 2050 }],
  },
  {
    id: 'ORD-404',
    customer: 'Vikram Shah',
    city: 'Ahmedabad',
    categories: [{ id: 'apparel', label: 'Apparel & Silk' }],
    status: 'delivered',
    dueDate: '2026-12-18',
    isLate: false,
    amount: 5500,
    items: [{ sku: 'SHW-02', name: 'Merino Wool Shawl', qty: 1, price: 5500 }],
  },
  {
    id: 'ORD-405',
    customer: 'Meera Iyer',
    city: 'Chennai',
    categories: [{ id: 'apparel', label: 'Apparel & Silk' }],
    status: 'pending',
    dueDate: '2026-12-24',
    isLate: true,
    amount: 9300,
    items: [{ sku: 'SRG-14', name: 'Banarasi Brocade Saree', qty: 1, price: 9300 }],
  },
  {
    id: 'ORD-406',
    customer: 'Kabir Verma',
    city: 'Delhi',
    categories: [{ id: 'apparel', label: 'Apparel & Silk' }],
    status: 'packed',
    dueDate: '2026-12-29',
    isLate: false,
    amount: 3200,
    items: [{ sku: 'STF-08', name: 'Cotton Stole Pack', qty: 2, price: 1600 }],
  },
  {
    id: 'ORD-407',
    customer: 'Neha Joshi',
    city: 'Bengaluru',
    categories: [{ id: 'apparel', label: 'Apparel & Silk' }],
    status: 'shipped',
    dueDate: '2027-01-02',
    isLate: false,
    amount: 6400,
    items: [{ sku: 'KRT-30', name: 'Chanderi Tunic', qty: 2, price: 3200 }],
  },
  {
    id: 'ORD-408',
    customer: 'Arjun Rao',
    city: 'Hyderabad',
    categories: [{ id: 'electronics', label: 'Home Electronics' }],
    status: 'pending',
    dueDate: '2026-12-21',
    isLate: true,
    amount: 14900,
    items: [
      { sku: 'BLD-55', name: 'Cold-Press Mixer', qty: 1, price: 11900 },
      { sku: 'JAR-02', name: 'Spare Steel Jar', qty: 1, price: 3000 },
    ],
  },
  {
    id: 'ORD-409',
    customer: 'Sneha Patel',
    city: 'Surat',
    categories: [
      { id: 'electronics', label: 'Home Electronics' },
      { id: 'festive', label: 'Festive Gifting' },
    ],
    status: 'packed',
    dueDate: '2026-12-30',
    isLate: false,
    amount: 7800,
    items: [{ sku: 'KTL-18', name: 'Smart Temperature Kettle', qty: 2, price: 3900 }],
  },
  {
    id: 'ORD-410',
    customer: 'Dev Khanna',
    city: 'Jaipur',
    categories: [{ id: 'electronics', label: 'Home Electronics' }],
    status: 'delivered',
    dueDate: '2026-12-15',
    isLate: false,
    amount: 6200,
    items: [{ sku: 'LMP-06', name: 'Rechargeable Desk Lamp', qty: 2, price: 3100 }],
  },
  {
    id: 'ORD-411',
    customer: 'Ananya Das',
    city: 'Kolkata',
    categories: [{ id: 'electronics', label: 'Home Electronics' }],
    status: 'shipped',
    dueDate: '2026-12-28',
    isLate: false,
    amount: 5100,
    items: [{ sku: 'TMP-01', name: 'Digital Kitchen Scale', qty: 3, price: 1700 }],
  },
  {
    id: 'ORD-412',
    customer: 'Siddharth Bose',
    city: 'Mumbai',
    categories: [{ id: 'festive', label: 'Festive Gifting' }],
    status: 'pending',
    dueDate: '2026-12-23',
    isLate: true,
    amount: 4600,
    items: [
      { sku: 'CND-12', name: 'Sandalwood Candle Trio', qty: 2, price: 1400 },
      { sku: 'TEA-09', name: 'Assam Tea Tin', qty: 1, price: 1800 },
    ],
  },
  {
    id: 'ORD-413',
    customer: 'Divya Shetty',
    city: 'Mangaluru',
    categories: [{ id: 'festive', label: 'Festive Gifting' }],
    status: 'delivered',
    dueDate: '2026-12-19',
    isLate: false,
    amount: 3900,
    items: [{ sku: 'DRY-05', name: 'Roasted Dry Fruit Box', qty: 3, price: 1300 }],
  },
  {
    id: 'ORD-414',
    customer: 'Karan Mehta',
    city: 'Indore',
    categories: [{ id: 'kitchen', label: 'Kitchen & Brass' }],
    status: 'pending',
    dueDate: '2026-12-27',
    isLate: false,
    amount: 6750,
    items: [{ sku: 'BRS-10', name: 'Handcrafted Brass Urli', qty: 1, price: 6750 }],
  },
  {
    id: 'ORD-415',
    customer: 'Isha Kapoor',
    city: 'Chandigarh',
    categories: [{ id: 'kitchen', label: 'Kitchen & Brass' }],
    status: 'delivered',
    dueDate: '2026-12-14',
    isLate: false,
    amount: 4250,
    items: [{ sku: 'BRS-03', name: 'Copper Water Carafe', qty: 2, price: 2125 }],
  },
];

const formatInr = (value: number) => `₹${value.toLocaleString('en-IN')}`;

const childColumns: RollupChildColumn<OrderRecord>[] = [
  {
    key: 'id',
    label: 'Order',
    render: (o) => (
      <Text size="xs" fw={600} ff="monospace">
        {o.id}
      </Text>
    ),
  },
  {
    key: 'customer',
    label: 'Customer',
    render: (o) => (
      <Text size="xs">
        {o.customer}{' '}
        <Text span c="dimmed">
          · {o.city}
        </Text>
      </Text>
    ),
  },
  {
    key: 'status',
    label: 'Status',
    render: (o) => (
      <Group gap={6}>
        <Badge size="xs" variant="light" color={STATUS_COLOR[o.status]}>
          {o.status}
        </Badge>
        {o.isLate && (
          <Badge size="xs" variant="filled" color="red">
            Late
          </Badge>
        )}
      </Group>
    ),
  },
  {
    key: 'dueDate',
    label: 'Due date',
    render: (o) => (
      <Text size="xs" ff="monospace">
        {o.dueDate}
      </Text>
    ),
  },
  {
    key: 'amount',
    label: 'Amount',
    align: 'right',
    render: (o) => (
      <Text size="xs" fw={500}>
        {formatInr(o.amount)}
      </Text>
    ),
  },
];

export default function RollupTableDemo() {
  const [viewMode, setViewMode] = useState<'auto' | 'table' | 'card'>('auto');
  const [simState, setSimState] = useState<'ready' | 'loading' | 'error' | 'empty'>('ready');
  const [lastRoute, setLastRoute] = useState<string | null>(null);

  const result = useMemo(
    () =>
      buildGroupedRollup(simState === 'empty' ? [] : SAMPLE_ORDERS, {
        groups: STATUS_GROUPS,
        getGroups: (order) => order.categories,
        getStatus: (order) => order.status,
        isLate: (order) => order.isLate,
        closedStatuses: ['delivered'],
        getAmount: (order) => order.amount,
        sortChildren: (a, b) => Number(b.isLate) - Number(a.isLate) || a.dueDate.localeCompare(b.dueDate),
        buildRoute: (group) => buildRollupRoute('/admin/orders', group.id),
      }),
    [simState],
  );

  return (
    <Stack gap="sm">
      <Group justify="space-between" wrap="wrap" gap="xs">
        <SegmentedControl
          size="xs"
          value={simState}
          onChange={(v) => setSimState(v as 'ready' | 'loading' | 'error' | 'empty')}
          data={[
            { value: 'ready', label: 'Data' },
            { value: 'loading', label: 'Loading' },
            { value: 'error', label: 'Error' },
            { value: 'empty', label: 'Empty' },
          ]}
        />
        <SegmentedControl
          size="xs"
          value={viewMode}
          onChange={(v) => setViewMode(v as 'auto' | 'table' | 'card')}
          data={[
            { value: 'auto', label: 'Auto (720px)' },
            { value: 'table', label: 'Table' },
            { value: 'card', label: 'Cards' },
          ]}
        />
      </Group>

      <DataGrid<OrderRecord>
        variant="rollup"
        data={result}
        title="Orders by category & status"
        subtitle="One component with props — click any count cell to drill down."
        label="Orders rollup by category and status"
        entityLabel="Category"
        totalLabel="Orders"
        amountLabel="Value"
        noun="orders"
        formatAmount={formatInr}
        heatTint
        exportCsv="orders-rollup.csv"
        cardsBelow={720}
        viewMode={viewMode}
        loading={simState === 'loading'}
        error={simState === 'error' ? new Error('Could not reach /api/orders/rollup (HTTP 503)') : null}
        onRetry={() => setSimState('ready')}
        getChildStatus={(o) => o.status}
        isChildLate={(o) => o.isLate}
        isChildOpen={(o) => o.status !== 'delivered'}
        childColumns={childColumns}
        renderChildDetail={(order) => (
          <Stack gap={4} pl="md" py={4}>
            <Text size="xs" fw={600} c="dimmed">
              Line items ({order.items.length})
            </Text>
            {order.items.map((item) => (
              <Group key={item.sku} justify="space-between" gap="xs">
                <Text size="xs">
                  <Text span ff="monospace" c="dimmed">
                    {item.sku}
                  </Text>{' '}
                  {item.name} × {item.qty}
                </Text>
                <Text size="xs" ff="monospace">
                  {formatInr(item.qty * item.price)}
                </Text>
              </Group>
            ))}
          </Stack>
        )}
        onViewAll={(route) => setLastRoute(route)}
      />

      {lastRoute && (
        <Text size="xs" c="dimmed">
          Would navigate to:{' '}
          <Badge size="xs" variant="light">
            {lastRoute}
          </Badge>
        </Text>
      )}
    </Stack>
  );
}
