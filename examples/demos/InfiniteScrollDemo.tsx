import { useState } from 'react';
import { Group, Paper, Stack, Text } from '@mantine/core';
import { DataGrid } from '@kvmb/react-data-grid';
import { employeeColumns } from '../columns';
import { currency, generateEmployees } from '../data';

const everyone = generateEmployees(200);
const PAGE = 40;

/** Loads the next page near the end of the list. The open row stays highlighted; ↑/↓ moves it. */
export default function InfiniteScrollDemo() {
  const [count, setCount] = useState(PAGE);
  const [loading, setLoading] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = everyone.find((e) => e.id === activeId);

  const loadMore = () => {
    setLoading(true);
    // Stands in for a request to your API.
    setTimeout(() => {
      setCount((n) => n + PAGE);
      setLoading(false);
    }, 600);
  };

  return (
    <Group align="stretch" wrap="nowrap">
      <div style={{ flex: 1, minWidth: 0 }}>
        <DataGrid
          data={everyone.slice(0, count)}
          columns={employeeColumns.slice(0, 5)}
          getRowId={(row) => row.id}
          height={400}
          enableVirtualization
          onLoadMore={loadMore}
          hasMore={count < everyone.length}
          loadingMore={loading}
          enableRowNavigation
          activeRowId={activeId}
          onActiveRowChange={setActiveId}
          statusBar
          aria-label="Employees, loaded while scrolling"
        />
      </div>
      <Paper withBorder p="md" w={220} component="section" aria-label="Details">
        {active ? (
          <Stack gap={4}>
            <Text fw={600}>{active.name}</Text>
            <Text size="sm">{active.email}</Text>
            <Text size="sm">{active.role}</Text>
            <Text size="sm">{currency.format(active.salary)}</Text>
          </Stack>
        ) : (
          <Text size="sm">Click a row, or press Enter on it.</Text>
        )}
      </Paper>
    </Group>
  );
}
