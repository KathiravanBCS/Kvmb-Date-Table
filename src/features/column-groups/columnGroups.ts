import type { ColumnDef, RowData } from '@tanstack/react-table';

/** Collapsed state per column group id. Groups that are not listed use `meta.defaultCollapsed`. */
export type CollapsedColumnGroups = Record<string, boolean>;

/** The id TanStack Table gives a column definition. */
export function getColumnDefId<TData extends RowData>(def: ColumnDef<TData, unknown>): string {
  const { id, accessorKey, header } = def as { id?: string; accessorKey?: unknown; header?: unknown };
  if (id) return id;
  if (typeof accessorKey === 'string' || typeof accessorKey === 'number') return String(accessorKey).replaceAll('.', '_');
  return typeof header === 'string' ? header : '';
}

function childDefs<TData extends RowData>(def: ColumnDef<TData, unknown>): ColumnDef<TData, unknown>[] | undefined {
  return (def as { columns?: ColumnDef<TData, unknown>[] }).columns;
}

/** Ids of every group with `meta.collapsible`, with its initial state. */
export function getCollapsibleGroups<TData extends RowData>(defs: readonly ColumnDef<TData, unknown>[]): CollapsedColumnGroups {
  const out: CollapsedColumnGroups = {};
  const visit = (list: readonly ColumnDef<TData, unknown>[]) => {
    for (const def of list) {
      const children = childDefs(def);
      if (!children) continue;
      if (def.meta?.collapsible) out[getColumnDefId(def)] = !!def.meta.defaultCollapsed;
      visit(children);
    }
  };
  visit(defs);
  return out;
}

/** Leaf column ids hidden because of the collapsed / expanded state of the group they belong to. */
export function getGroupHiddenColumns<TData extends RowData>(
  defs: readonly ColumnDef<TData, unknown>[],
  collapsed: CollapsedColumnGroups,
): Set<string> {
  const hidden = new Set<string>();

  /** Returns the leaf ids below `list`. `groupCollapsed` is undefined outside collapsible groups. */
  const visit = (list: readonly ColumnDef<TData, unknown>[], groupCollapsed: boolean | undefined): string[] => {
    const leaves: string[] = [];
    for (const def of list) {
      const children = childDefs(def);
      const id = getColumnDefId(def);
      const collapsible = !!children && !!def.meta?.collapsible;
      // A plain nested group passes the state on to its columns unless it sets `visibleWhen` itself.
      const passThrough = !!children && !collapsible && !def.meta?.visibleWhen;
      const own = children
        ? visit(children, collapsible ? (collapsed[id] ?? !!def.meta?.defaultCollapsed) : passThrough ? groupCollapsed : undefined)
        : [id];
      if (groupCollapsed !== undefined && !passThrough) {
        if (!isShown(def, groupCollapsed)) own.forEach((leaf) => hidden.add(leaf));
      }
      // A group with nothing left to show would lose its header, and with it the button to expand it again.
      if (collapsible && own.length && own.every((leaf) => hidden.has(leaf))) {
        const suppressedByParent = groupCollapsed !== undefined && !isShown(def, groupCollapsed);
        if (!suppressedByParent) hidden.delete(own[0]);
      }
      leaves.push(...own);
    }
    return leaves;
  };

  visit(defs, undefined);
  return hidden;
}

function isShown<TData extends RowData>(def: ColumnDef<TData, unknown>, groupCollapsed: boolean): boolean {
  const when = def.meta?.visibleWhen ?? 'expanded';
  return when === 'always' || (when === 'collapsed') === groupCollapsed;
}

/** Initial pinning declared with `meta.pinned`. */
export function getPinnedFromMeta<TData extends RowData>(
  defs: readonly ColumnDef<TData, unknown>[],
): { left?: string[]; right?: string[] } {
  const out: { left?: string[]; right?: string[] } = {};
  const visit = (list: readonly ColumnDef<TData, unknown>[], inherited: 'left' | 'right' | undefined) => {
    for (const def of list) {
      const side = def.meta?.pinned ?? inherited;
      const children = childDefs(def);
      if (children) visit(children, side);
      else if (side) (out[side] ??= []).push(getColumnDefId(def));
    }
  };
  visit(defs, undefined);
  return out;
}
