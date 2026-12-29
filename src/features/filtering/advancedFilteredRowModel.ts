import { createRow, getFilteredRowModel, memo, type Row, type RowData, type RowModel, type Table } from '@tanstack/react-table';
import type { FilterGroup } from './filter.types';
import type { FilterOperatorRegistry } from './filter.operators';
import { toPercentUnits } from './percent';
import { evaluateFilterNode, pruneFilterModel } from './filter.model';

export interface AdvancedFilterSource {
  /** Returns the current model; identity changes trigger recomputation. */
  getModel: () => FilterGroup | null;
  getRegistry: () => FilterOperatorRegistry;
  /** Returns true when multi-term global search should run here (false when a custom `globalFilterFn` is supplied). */
  useMultiTermGlobalSearch?: () => boolean;
}

function stringifyForSearch(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.map(stringifyForSearch).join(' ');
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'object') return '';
  return String(value);
}

/**
 * Wraps TanStack's filtered row model (column filters) and additionally applies
 * multi-term global search (every whitespace-separated term must match at least one
 * searchable column) and the advanced AND/OR filter model. Parents of matching sub-rows are kept.
 *
 * Plugged in through the `getFilteredRowModel` table option, so sorting,
 * selection ("select all filtered") and pagination all see the filtered result.
 */
export function getAdvancedFilteredRowModel<TData extends RowData>(
  source: AdvancedFilterSource,
): (table: Table<TData>) => () => RowModel<TData> {
  return (table) => {
    const base = getFilteredRowModel<TData>()(table);
    return memo(
      () =>
        [
          base(),
          source.getModel(),
          source.getRegistry(),
          table.options.manualFiltering,
          table.getState().globalFilter as string | undefined,
          source.useMultiTermGlobalSearch?.() ?? true,
        ] as const,
      (rowModel, model, registry, manual, rawGlobalFilter, useMultiTerm) => {
        if (manual) return rowModel;
        const pruned = model ? pruneFilterModel(model, registry) : null;
        const terms = useMultiTerm
          ? String(rawGlobalFilter ?? '')
              .trim()
              .toLowerCase()
              .split(/\s+/)
              .filter(Boolean)
          : [];
        if (!pruned && terms.length === 0) return rowModel;

        const searchableColumnIds =
          terms.length > 0
            ? table
                .getAllLeafColumns()
                .filter((col) => col.getCanGlobalFilter())
                .map((col) => col.id)
            : [];

        const matchesGlobalSearch = (row: Row<TData>) => {
          if (terms.length === 0) return true;
          if (searchableColumnIds.length === 0) return false;
          // Single-term fast path avoids joining all column values.
          if (terms.length === 1) {
            const term = terms[0];
            for (const colId of searchableColumnIds) {
              try {
                if (stringifyForSearch(row.getValue(colId)).toLowerCase().includes(term)) return true;
              } catch {
                // Ignore columns whose accessor throws on this row shape.
              }
            }
            return false;
          }
          // Multi-term path: every whitespace-separated term must match somewhere in the row.
          let haystack = '';
          for (const colId of searchableColumnIds) {
            try {
              const text = stringifyForSearch(row.getValue(colId));
              if (text) haystack += ` ${text}`;
            } catch {
              // Ignore columns whose accessor throws on this row shape.
            }
          }
          const lower = haystack.toLowerCase();
          return terms.every((term) => lower.includes(term));
        };

        const matchesModel = (row: Row<TData>) => {
          if (!pruned) return true;
          return evaluateFilterNode(pruned, {
            registry,
            original: row.original,
            getValue: (field) => {
              // Unknown fields (e.g. a hidden server-only field) are treated as undefined.
              try {
                const value = row.getValue(field);
                return table.getColumn(field)?.columnDef.meta?.filterVariant === 'percent' ? toPercentUnits(value) : value;
              } catch {
                return undefined;
              }
            },
          });
        };

        const matches = (row: Row<TData>) => matchesGlobalSearch(row) && matchesModel(row);

        const flatRows: Row<TData>[] = [];
        const rowsById: Record<string, Row<TData>> = {};

        const filterRows = (rows: Row<TData>[]): Row<TData>[] => {
          const out: Row<TData>[] = [];
          for (const row of rows) {
            let subRows = row.subRows;
            if (subRows?.length) subRows = filterRows(subRows);
            const keep = matches(row) || (subRows?.length ?? 0) > 0;
            if (!keep) continue;
            if (subRows !== row.subRows) {
              // Clone (like TanStack's own filtering) so the core row keeps its full sub-rows.
              const copy = createRow(table, row.id, row.original, row.index, row.depth, undefined, row.parentId);
              copy.subRows = subRows;
              out.push(copy);
              flatRows.push(copy);
              rowsById[copy.id] = copy;
            } else {
              out.push(row);
              flatRows.push(row);
              rowsById[row.id] = row;
            }
          }
          return out;
        };

        const rows = filterRows(rowModel.rows);
        return { rows, flatRows, rowsById };
      },
      { key: 'getAdvancedFilteredRowModel', debug: () => false },
    );
  };
}
