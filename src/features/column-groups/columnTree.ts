import type { Column, RowData } from '@tanstack/react-table';
import { getColumnLabel } from '../../utils/columns';

/** Entry of the column manager: a column, or a top-level column group with its columns. */
export interface ColumnTreeNode<TData extends RowData> {
  /** Unique among all entries (`group:<id>` for groups). */
  key: string;
  label: string;
  group: boolean;
  columns: Column<TData, unknown>[];
}

function topLevelParent<TData extends RowData>(column: Column<TData, unknown>): Column<TData, unknown> | undefined {
  let parent = column.parent;
  while (parent?.parent) parent = parent.parent;
  return parent;
}

/** Groups columns (in display order) under their top-level column group, at the position of its first column. */
export function buildColumnTree<TData extends RowData>(columns: readonly Column<TData, unknown>[]): ColumnTreeNode<TData>[] {
  const nodes = new Map<string, ColumnTreeNode<TData>>();
  for (const column of columns) {
    const parent = topLevelParent(column);
    const key = parent ? `group:${parent.id}` : column.id;
    const node = nodes.get(key);
    if (node) node.columns.push(column);
    else nodes.set(key, { key, label: getColumnLabel(parent ?? column), group: !!parent, columns: [column] });
  }
  return [...nodes.values()];
}

/** Keeps columns whose label contains `search`; a matching group keeps all its columns. */
export function filterColumnTree<TData extends RowData>(nodes: ColumnTreeNode<TData>[], search: string): ColumnTreeNode<TData>[] {
  const query = search.trim().toLowerCase();
  if (!query) return nodes;
  return nodes.flatMap((node) => {
    if (node.label.toLowerCase().includes(query)) return [node];
    const columns = node.columns.filter((c) => getColumnLabel(c).toLowerCase().includes(query));
    return node.group && columns.length ? [{ ...node, columns }] : [];
  });
}

function move<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/**
 * Column order after dragging entry `active` onto entry `over`. Columns stay inside their group, so grouped headers
 * are never split. Returns `null` when the move is not allowed.
 */
export function moveInColumnTree<TData extends RowData>(nodes: ColumnTreeNode<TData>[], active: string, over: string): string[] | null {
  const indexOf = (key: string) => nodes.findIndex((n) => n.key === key);
  const flatten = (list: ColumnTreeNode<TData>[]) => list.flatMap((n) => n.columns.map((c) => c.id));
  const groupOf = (id: string) => nodes.findIndex((n) => n.group && n.columns.some((c) => c.id === id));

  const from = indexOf(active);
  if (from >= 0) {
    const to = indexOf(over) >= 0 ? indexOf(over) : groupOf(over);
    return to < 0 || to === from ? null : flatten(move(nodes, from, to));
  }
  const group = groupOf(active);
  if (group < 0 || group !== groupOf(over)) return null;
  const { columns } = nodes[group];
  const a = columns.findIndex((c) => c.id === active);
  const b = columns.findIndex((c) => c.id === over);
  if (a === b || columns[a].parent?.id !== columns[b].parent?.id) return null;
  return flatten(nodes.map((n, i) => (i === group ? { ...n, columns: move(columns, a, b) } : n)));
}
