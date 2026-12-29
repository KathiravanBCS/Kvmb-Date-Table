import type { CSSProperties, ReactNode } from 'react';
import { flexRender, type Header, type RowData, type Table } from '@tanstack/react-table';
import type { ColumnLayoutItem } from '../../features/pinning/pinning';
import { getCellLayoutStyle } from '../../features/pinning/pinning';
import { getColumnAlign } from '../../utils/columns';

export interface GridFooterProps<TData extends RowData> {
  table: Table<TData>;
  layout: ColumnLayoutItem[];
  fill: boolean;
  ariaRowIndex: number;
  className: string;
  cellClassName: string;
  style?: CSSProperties;
  cellStyle?: CSSProperties;
}

export function hasFooter<TData extends RowData>(table: Table<TData>): boolean {
  return table.getAllLeafColumns().some((c) => c.columnDef.footer);
}

export function GridFooter<TData extends RowData>({
  table,
  layout,
  fill,
  ariaRowIndex,
  className,
  cellClassName,
  style,
  cellStyle,
}: GridFooterProps<TData>) {
  const footerGroups = table.getFooterGroups();
  const leafFooters = footerGroups[0]?.headers ?? [];
  const byColumn = new Map<string, Header<TData, unknown>>(leafFooters.map((h) => [h.column.id, h]));
  // Header ids for leaf footers live in the deepest footer group.
  for (const h of footerGroups.flatMap((g) => g.headers)) if (!byColumn.has(h.column.id)) byColumn.set(h.column.id, h);

  return (
    <div role="rowgroup" className="mdg-tfoot">
      <div role="row" aria-rowindex={ariaRowIndex} className={className} style={style}>
        {layout.map((item, colIndex) => {
          const column = table.getColumn(item.id);
          const header = byColumn.get(item.id);
          let content: ReactNode = null;
          if (column && header && column.columnDef.footer) {
            content = flexRender(column.columnDef.footer, header.getContext());
          }
          return (
            <div
              key={item.id}
              role="gridcell"
              aria-colindex={colIndex + 1}
              className={
                column?.columnDef.meta?.footerClassName ? `${cellClassName} ${column.columnDef.meta.footerClassName}` : cellClassName
              }
              data-align={column ? getColumnAlign(column) : undefined}
              data-pinned={item.pinned || undefined}
              data-pinned-edge={item.edge ? item.pinned : undefined}
              style={{ ...getCellLayoutStyle(item, fill), ...cellStyle, ...column?.columnDef.meta?.footerStyle }}
            >
              <div className="mdg-cell-content">{content}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
