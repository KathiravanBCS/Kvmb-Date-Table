import type { ColumnDef } from '@tanstack/react-table';
import { DataGrid } from '@kvmb/react-data-grid';
import { generateStatusByMonth, inr, PROPOSAL_STATUSES, tone, type MonthStatusRow, type ProposalStatus } from '../recipes';

const data = generateStatusByMonth();

const color: Partial<Record<ProposalStatus, Parameters<typeof tone>[0]>> = { win: 'green', lost: 'red', sent: 'blue' };
const title = (s: ProposalStatus) => s.toUpperCase();

function numberColumn(status: ProposalStatus, kind: 'Count' | 'Amount'): ColumnDef<MonthStatusRow> {
  const tint = color[status];
  const key = `${status}${kind}` as const;
  return {
    accessorKey: key,
    header: title(status),
    size: kind === 'Count' ? 76 : 120,
    meta: {
      align: 'right',
      format: kind === 'Amount' ? inr : undefined,
      cellStyle: tint ? { color: tone(tint), fontWeight: 600 } : undefined,
      footerStyle: tint ? { color: tone(tint) } : undefined,
    },
    footer: ({ table }) => {
      const total = table.getFilteredRowModel().rows.reduce((sum, r) => sum + Number(r.original[key] ?? 0), 0);
      return kind === 'Amount' ? inr(total) : total;
    },
  };
}

const columns: ColumnDef<MonthStatusRow>[] = [
  { accessorKey: 'month', header: 'FY month', size: 120, enableSorting: false, footer: () => 'Totals' },
  { id: 'count', header: 'Status count', columns: PROPOSAL_STATUSES.map((s) => numberColumn(s, 'Count')) },
  { id: 'amount', header: 'Status amount (INR)', columns: PROPOSAL_STATUSES.map((s) => numberColumn(s, 'Amount')) },
];

export default function StatusByMonthDemo() {
  return (
    <DataGrid<MonthStatusRow>
      data={data}
      columns={columns}
      getRowId={(r) => r.id}
      withColumnBorders
      striped
      enableSorting={false}
      enableHiding={false}
      enableToolbar={false}
      showFooter
      aria-label="Proposal status by financial-year month"
    />
  );
}
