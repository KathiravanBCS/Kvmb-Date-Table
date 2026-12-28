/** Position in the rendered grid (row model index, visible column index). */
export interface CellPosition {
  row: number;
  col: number;
}

/** A rectangle of cells. `anchor` is where the selection started, `head` is the corner that moves. */
export interface CellRect {
  anchor: CellPosition;
  head: CellPosition;
}

export interface CellBounds {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export function getBounds({ anchor, head }: CellRect): CellBounds {
  return {
    top: Math.min(anchor.row, head.row),
    bottom: Math.max(anchor.row, head.row),
    left: Math.min(anchor.col, head.col),
    right: Math.max(anchor.col, head.col),
  };
}

export function isCellInRects(rects: readonly CellRect[], row: number, col: number): boolean {
  return rects.some((rect) => {
    const b = getBounds(rect);
    return row >= b.top && row <= b.bottom && col >= b.left && col <= b.right;
  });
}

/** Selected column indices of a row as a string (`'2,3,4'`), so memoised rows can compare it cheaply. */
export function getSelectedColumnsKey(rects: readonly CellRect[], row: number): string {
  if (!rects.length) return '';
  const cols = new Set<number>();
  for (const rect of rects) {
    const b = getBounds(rect);
    if (row < b.top || row > b.bottom) continue;
    for (let col = b.left; col <= b.right; col++) cols.add(col);
  }
  return [...cols].sort((a, b) => a - b).join(',');
}

/**
 * Values of the selected cells as rows, ready to be written as tab-separated text.
 * Separate rectangles are placed on the smallest set of rows and columns that holds them; cells in between stay empty.
 */
export function getRangeMatrix(rects: readonly CellRect[], getValue: (row: number, col: number) => unknown): unknown[][] {
  const rows = new Set<number>();
  const cols = new Set<number>();
  for (const rect of rects) {
    const b = getBounds(rect);
    for (let row = b.top; row <= b.bottom; row++) rows.add(row);
    for (let col = b.left; col <= b.right; col++) cols.add(col);
  }
  const sortedCols = [...cols].sort((a, b) => a - b);
  return [...rows]
    .sort((a, b) => a - b)
    .map((row) => sortedCols.map((col) => (isCellInRects(rects, row, col) ? getValue(row, col) : null)));
}
