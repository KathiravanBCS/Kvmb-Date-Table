import type { MouseEvent, ReactNode } from 'react';
import { Anchor, Text } from '@mantine/core';
import type { CellContext, ColumnDef, RowData } from '@tanstack/react-table';

export interface LinkCellProps {
  /** Renders an `<a>`. Without it the link is a `<button>` that only calls `onClick`. */
  href?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** Opens `href` in a new tab. */
  newTab?: boolean;
  disabled?: boolean;
  children: ReactNode;
}

/** Link for use inside a cell. Clicking it does not trigger the grid's row click. */
export function LinkCell({ href, onClick, newTab, disabled, children }: LinkCellProps) {
  const title = typeof children === 'string' ? children : undefined;
  if (disabled) {
    return (
      <Text span inherit className="mdg-muted" title={title}>
        {children}
      </Text>
    );
  }
  const handleClick = (event: MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    onClick?.(event);
  };
  if (href !== undefined) {
    return (
      <Anchor
        href={href}
        target={newTab ? '_blank' : undefined}
        rel={newTab ? 'noopener noreferrer' : undefined}
        inherit
        className="mdg-link"
        title={title}
        onClick={handleClick}
      >
        {children}
      </Anchor>
    );
  }
  return (
    <Anchor component="button" type="button" inherit className="mdg-link" title={title} onClick={handleClick}>
      {children}
    </Anchor>
  );
}

/** `Omit` that keeps the members of a union apart (`accessorKey` or `accessorFn` columns). */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export type LinkColumnOptions<TData extends RowData> = DistributiveOmit<ColumnDef<TData, unknown>, 'cell' | 'columns'> & {
  /** Link target of a row. */
  href?: (row: TData) => string;
  /** Click handler, e.g. for client-side routing. Call `event.preventDefault()` to keep the browser from following `href`. */
  onClick?: (row: TData, event: MouseEvent<HTMLElement>) => void;
  newTab?: boolean | ((row: TData) => boolean);
  isDisabled?: (row: TData) => boolean;
  /** Link text. Defaults to the cell value. */
  renderLabel?: (context: CellContext<TData, unknown>) => ReactNode;
};

/** Builds a column whose cells are links. Accepts every other column option (`accessorKey`, `header`, `size`, `meta`, …). */
export function createLinkColumn<TData extends RowData>(options: LinkColumnOptions<TData>): ColumnDef<TData, unknown> {
  const { href, onClick, newTab, isDisabled, renderLabel, ...column } = options;
  return {
    ...column,
    cell: (context: CellContext<TData, unknown>) => {
      const value = context.getValue();
      const label = renderLabel ? renderLabel(context) : value === null || value === undefined ? '' : String(value);
      if (label === '' || label === null || label === undefined) return null;
      const row = context.row.original;
      return (
        <LinkCell
          href={href?.(row)}
          onClick={onClick ? (event) => onClick(row, event) : undefined}
          newTab={typeof newTab === 'function' ? newTab(row) : newTab}
          disabled={isDisabled?.(row)}
        >
          {label}
        </LinkCell>
      );
    },
  } as ColumnDef<TData, unknown>;
}
