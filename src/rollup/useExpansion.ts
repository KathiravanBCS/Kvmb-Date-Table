import { useCallback, useState } from 'react';
import type { RollupExpansionState } from './rollup.types';

export interface UseExpansionReturn {
  expanded: RollupExpansionState | null;
  /** Opens a row with `filter` (defaults to `defaultFilter`), or closes it if already open. */
  toggleRow: (key: string, filter?: string) => void;
  /** Opens a row directly on a specific filter (e.g. clicking a status count cell). */
  openCell: (key: string, filter: string) => void;
  /** Changes the active filter chip inside the currently expanded row. */
  setFilter: (filter: string) => void;
  /** Closes any currently open row. */
  collapse: () => void;
  /** Convenience helper checking whether a row key is open. */
  isOpen: (key: string) => boolean;
}

/**
 * Layer 3 expansion state hook for `RollupTable`.
 * Holds which single row is open and which filter chip is active inside its panel.
 */
export function useExpansion(defaultFilter = 'OPEN'): UseExpansionReturn {
  const [expanded, setExpanded] = useState<RollupExpansionState | null>(null);

  const toggleRow = useCallback(
    (key: string, filter?: string) => {
      setExpanded((current) =>
        current?.key === key ? null : { key, filter: filter ?? defaultFilter },
      );
    },
    [defaultFilter],
  );

  const openCell = useCallback((key: string, filter: string) => {
    setExpanded({ key, filter });
  }, []);

  const setFilter = useCallback((filter: string) => {
    setExpanded((current) => (current ? { ...current, filter } : current));
  }, []);

  const collapse = useCallback(() => {
    setExpanded(null);
  }, []);

  const isOpen = useCallback(
    (key: string) => expanded?.key === key,
    [expanded],
  );

  return { expanded, toggleRow, openCell, setFilter, collapse, isOpen };
}

export interface RollupFilterAccessors<TChild> {
  getStatus: (child: TChild) => string;
  isLate: (child: TChild) => boolean;
  isOpen: (child: TChild) => boolean;
}

/**
 * Pure filter function switching on `'ALL'`, `'OPEN'`, `'LATE'`, or a status key.
 */
export function filterRollupChildren<TChild>(
  children: readonly TChild[],
  filter: string,
  accessors: RollupFilterAccessors<TChild>,
): TChild[] {
  switch (filter) {
    case 'ALL':
      return [...children];
    case 'OPEN':
      return children.filter(accessors.isOpen);
    case 'LATE':
      return children.filter(accessors.isLate);
    default:
      return children.filter((child) => accessors.getStatus(child) === filter);
  }
}
