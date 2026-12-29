import { Badge } from '@mantine/core';
import type { CellContext } from '@tanstack/react-table';
import { formatCurrency } from '@kvmb/react-data-grid';
import { raw, type Spec } from './code';
import type { Person } from './data';

export const usd = raw(
  (value: unknown) => formatCurrency(value, 'USD', 'en-US', { maximumFractionDigits: 0 }),
  "(value) => formatCurrency(value, 'USD', 'en-US', { maximumFractionDigits: 0 })",
);

export const badgeCell = raw(
  ({ getValue }: CellContext<Person, unknown>) => (
    <Badge variant="default" size="sm">
      {String(getValue())}
    </Badge>
  ),
  '({ getValue }) => <Badge variant="default" size="sm">{getValue<string>()}</Badge>',
);

/** The columns most examples share. */
export const column = {
  name: { accessorKey: 'name', header: 'Name', size: 170 },
  role: { accessorKey: 'role', header: 'Role', size: 130 },
  department: { accessorKey: 'department', header: 'Department', size: 140, meta: { filterVariant: 'select' } },
  city: { accessorKey: 'city', header: 'City', size: 130 },
  salary: { accessorKey: 'salary', header: 'Salary', size: 120, meta: { filterVariant: 'number', format: usd } },
  bonus: { accessorKey: 'bonus', header: 'Bonus', size: 110, meta: { filterVariant: 'percent' } },
  startDate: { accessorKey: 'startDate', header: 'Start date', size: 140, meta: { filterVariant: 'date' } },
  active: { accessorKey: 'active', header: 'Active', size: 100, meta: { filterVariant: 'boolean' } },
  about: { accessorKey: 'about', header: 'About', size: 260 },
} satisfies Record<string, Spec>;

export const pick = (...names: (keyof typeof column)[]): Spec[] => names.map((name) => column[name]);

export const baseColumns = pick('name', 'role', 'department', 'city', 'salary');
