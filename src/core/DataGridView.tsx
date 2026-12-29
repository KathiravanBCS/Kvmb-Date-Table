import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { Loader, LoadingOverlay, useMantineTheme, useStyles, type Factory } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import type { Row, RowData } from '@tanstack/react-table';
import { useDataGridContext } from './DataGridProvider';
import type { DataGridProps, DataGridStatusBar, DataGridStylesNames } from './grid.types';
import { DataGridToolbar } from '../components/toolbar/Toolbar';
import { GridStatusBar } from '../components/footer/GridStatusBar';
import { GridHeader } from '../components/header/GridHeader';
import { GridBody } from '../components/body/GridBody';
import { GridFooter, hasFooter } from '../components/footer/GridFooter';
import { GridPagination } from '../components/pagination/GridPagination';
import { GridCardList } from '../components/cards/GridCardList';
import { EmptyState, ErrorState, SkeletonRows } from '../components/overlays/GridStates';
import { computeColumnLayout } from '../features/pinning/pinning';
import { ColumnManagerPanel } from '../components/toolbar/ColumnManager';
import { FilterRow } from '../components/filters/FilterRow';
import { FullscreenButton } from '../features/fullscreen/FullscreenButton';
import { GridContextMenu, type ContextMenuTarget } from '../features/context-menu/GridContextMenu';
import { selectRowRange } from '../features/selection/selectRowRange';
import { useLoadMore } from '../features/infinite-scroll/useLoadMore';
import { ownsElement, useGridNavigation } from '../features/keyboard/useGridNavigation';
import { GridDndProvider } from '../features/drag-drop/GridDndProvider';
import type { RowHandlers } from '../components/rows/GridRow';
import { getExportValue } from '../export/shared';
import { toCsv } from '../export/csv';
import { writeClipboardText } from '../export/clipboard';
import { useLatestRef } from '../hooks/useLatestRef';
import type { GridEditing } from '../features/editing/useGridEditing';

export type DataGridFactory = Factory<{
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Mantine factory payload is shared by every row type
  props: DataGridProps<any>;
  stylesNames: DataGridStylesNames;
}>;

const classes: Record<DataGridStylesNames, string> = {
  root: 'mdg-root',
  toolbar: 'mdg-toolbar',
  statusBar: 'mdg-statusbar',
  scrollArea: 'mdg-scroll',
  table: 'mdg-table',
  header: 'mdg-thead',
  headerRow: 'mdg-tr mdg-header-row',
  headerCell: 'mdg-th',
  filterRow: 'mdg-tr mdg-filter-row',
  body: 'mdg-tbody',
  row: 'mdg-tr',
  cell: 'mdg-td',
  footer: 'mdg-tr mdg-footer-row',
  footerCell: 'mdg-td mdg-tf',
  pagination: 'mdg-pagination',
  cardList: 'mdg-card-list',
  card: 'mdg-card',
  emptyState: 'mdg-state mdg-empty',
  errorState: 'mdg-state mdg-error',
};

let warnedVirtualization = false;

const toCssSize = (v: number | string | undefined) => (typeof v === 'number' ? `${v}px` : v);

export interface DataGridViewProps {
  /**
   * Status bar below the rows (inside the card). Overrides the grid's `statusBar` prop.
   * `true` shows the default texts, an object overrides either side, a function renders the whole bar.
   */
  statusBar?: DataGridStatusBar;
}

interface DataGridViewInnerProps extends DataGridViewProps {
  /** `DataGrid` renders the built-in toolbar inside the root; `DataGridView` never does. */
  showToolbar: boolean;
}

/** @internal The grid itself (header, body, footer, status bar, pagination). Reads everything from the nearest `DataGridRoot`. */
export function DataGridViewInner<TData extends RowData>({ showToolbar, statusBar: statusBarProp }: DataGridViewInnerProps) {
  const ctx = useDataGridContext<TData>();
  const props = ctx.props;
  const { table, features, labels, editing, density, rowHeight } = ctx;

  const getStyles = useStyles<DataGridFactory>({
    name: 'DataGrid',
    classes,
    props,
    className: props.className,
    style: props.style,
    classNames: props.classNames,
    styles: props.styles,
  });

  const scrollRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  // ---------------------------------------------------------------- layout
  const columns = [...table.getLeftVisibleLeafColumns(), ...table.getCenterVisibleLeafColumns(), ...table.getRightVisibleLeafColumns()];
  const layoutKey = columns.map((c) => `${c.id}:${c.getSize()}:${c.getIsPinned() || ''}`).join('|');
  const layout = useMemo(
    () => computeColumnLayout(columns.map((c) => ({ id: c.id, size: c.getSize(), pinned: c.getIsPinned() }))),
    // layoutKey captures every input of the layout.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [layoutKey],
  );
  const columnIds = useMemo(() => layout.map((l) => l.id), [layout]);
  const totalWidth = layout.reduce((sum, l) => sum + l.size, 0);
  const fill = (props.layoutMode ?? 'fill') === 'fill';

  // ---------------------------------------------------------------- rows
  const rows = table.getRowModel().rows;
  const theme = useMantineTheme();
  const bp = props.cardBreakpoint ?? 'sm';
  const cardMediaQuery =
    typeof bp === 'number'
      ? `(max-width: ${bp}px)`
      : bp in theme.breakpoints
        ? `(max-width: ${theme.breakpoints[bp as keyof typeof theme.breakpoints]})`
        : `(max-width: ${bp})`;
  const matchesCardBreakpoint = useMediaQuery(cardMediaQuery, false, { getInitialValueInEffect: false });
  const hasRenderCard = !!props.renderCard;
  const viewMode = props.viewMode ?? (hasRenderCard ? 'auto' : 'table');
  const showCards = hasRenderCard && (viewMode === 'card' || (viewMode === 'auto' && matchesCardBreakpoint));

  const virtualize = !showCards && features.virtualization && (props.height !== undefined || props.maxHeight !== undefined);
  if (!showCards && features.virtualization && !virtualize && !warnedVirtualization) {
    warnedVirtualization = true;
    console.warn('[DataGrid] enableVirtualization requires a `height` or `maxHeight`; rendering all rows.');
  }

  // Proxy that always reads the latest editing state; keeps memoised rows from
  // re-rendering on every unrelated edit while still seeing fresh values.
  const editingRef = useLatestRef(editing);
  const editingProxy = useMemo(
    () => new Proxy({} as GridEditing<TData>, { get: (_, key) => editingRef.current[key as keyof GridEditing<TData>] }),
    [editingRef],
  );
  const editVersion = (features.editing ? 1 : 0) + (editing.mode === 'row' ? 2 : 0) + (props.isRowEditable ? 4 : 0);

  // ---------------------------------------------------------------- navigation
  const scrollToIndexRef = ctx.scrollToIndexRef;
  const registerScrollToIndex = useCallback(
    (fn: (index: number) => void) => {
      scrollToIndexRef.current = fn;
    },
    [scrollToIndexRef],
  );
  const { cellSelection, announce, api } = ctx;
  const copy = async (write: () => Promise<unknown>) => {
    try {
      await write();
      announce(labels.copied);
    } catch (error) {
      announce(labels.copyFailed);
      props.onExportError?.(error);
    }
  };
  const copyRow = (row: Row<TData>) => {
    const cells = columns.filter((c) => !ctx.isInternalColumn(c.id));
    void copy(() => writeClipboardText(toCsv([cells.map((c) => getExportValue(row, c))], { delimiter: '\t' })));
  };
  const viewportRows = typeof props.height === 'number' ? Math.max(1, Math.floor(props.height / rowHeight) - 1) : 10;
  const nav = useGridNavigation<TData>({
    enabled: features.keyboardNavigation,
    gridRef,
    table,
    rows,
    columnIds,
    editing: editingProxy,
    selectionEnabled: features.selection,
    multiSelect: props.selectionMode !== 'single',
    scrollToRow: (index) => scrollToIndexRef.current?.(index),
    pageRows: viewportRows,
    editTrigger: props.editTrigger ?? 'doubleClick',
    cellSelection,
    rowNavigation: features.rowNavigation,
    onRowCursorMove: (row) => {
      if (props.activeRowId !== null && props.activeRowId !== undefined) props.onActiveRowChange?.(row.id, row);
    },
    onRowOpen: props.onActiveRowChange ? (row) => props.onActiveRowChange?.(row.id, row) : undefined,
    onCopy: cellSelection.rects.length ? () => void copy(cellSelection.copy) : features.rowNavigation ? copyRow : undefined,
  });
  ctx.focusCellRef.current = (rowIndex, colIndex) => nav.moveTo({ row: rowIndex, col: colIndex });

  // ---------------------------------------------------------------- row handlers (stable)
  const latest = useLatestRef({
    props,
    nav,
    editing: editingProxy,
    features,
    rows,
    columnIds,
    table,
    cellSelection,
    anchor: ctx.selectionAnchorRef,
  });
  const handlers = useMemo<RowHandlers<TData>>(
    () => ({
      onRowClick: (row: Row<TData>, event: MouseEvent<HTMLDivElement>) => {
        const { props: p, features: f, editing: e } = latest.current;
        const target = event.target as HTMLElement;
        p.onRowClick?.(row, event);
        const onControl = !!target.closest('button, input, a, [role="checkbox"], .mdg-editor');
        if (!onControl) p.onActiveRowChange?.(row.id, row);
        if (f.selection && p.selectOnRowClick && row.getCanSelect() && !onControl) {
          if (p.selectionMode === 'single') row.toggleSelected(true);
          else selectRowRange(latest.current.table, latest.current.anchor, row, !row.getIsSelected(), event.shiftKey);
        }
        if (f.editing && (p.editTrigger ?? 'doubleClick') === 'click') {
          const cell = target.closest<HTMLElement>('[data-column-id]');
          const columnId = cell?.dataset.columnId;
          if (columnId && e.isCellEditable(row, columnId) && !target.closest('.mdg-editor')) e.startEditing(row.id, columnId);
        }
      },
      onRowDoubleClick: (row: Row<TData>, event: MouseEvent<HTMLDivElement>) => {
        const { props: p, features: f, editing: e } = latest.current;
        p.onRowDoubleClick?.(row, event);
        if (!f.editing || (p.editTrigger ?? 'doubleClick') !== 'doubleClick') return;
        const target = event.target as HTMLElement;
        const columnId = target.closest<HTMLElement>('[data-column-id]')?.dataset.columnId;
        if (columnId && e.isCellEditable(row, columnId)) e.startEditing(row.id, columnId);
      },
      onTabNavigate: (rowIndex, colIndex, direction) => latest.current.nav.editNext(rowIndex, colIndex, direction),
      onEditorExit: (rowIndex, colIndex, reason) => {
        const down = reason === 'commit' && latest.current.props.moveDownOnEnter && latest.current.props.editMode !== 'row';
        const next = { row: Math.min(rowIndex + (down ? 1 : 0), latest.current.rows.length - 1), col: colIndex };
        latest.current.nav.moveTo(next);
        latest.current.cellSelection.start(next);
      },
      renderDetailPanel: props.renderDetailPanel
        ? (row) => latest.current.props.renderDetailPanel?.({ row, table: latest.current.table })
        : undefined,
      getRowClassName: props.getRowClassName ? (row) => latest.current.props.getRowClassName?.(row) : undefined,
      getRowStyle: props.getRowStyle ? (row) => latest.current.props.getRowStyle?.(row) : undefined,
      canDragRow: props.canDragRow ? (row) => latest.current.props.canDragRow?.(row) ?? true : undefined,
    }),
    [latest, !!props.renderDetailPanel, !!props.getRowClassName, !!props.getRowStyle, !!props.canDragRow], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // ---------------------------------------------------------------- styles
  const s = (name: DataGridStylesNames) => getStyles(name);
  const cellStyles = { row: s('row'), cell: s('cell'), body: s('body') };
  const classKey = `${cellStyles.row.className}|${cellStyles.cell.className}|${cellStyles.body.className}`;
  const rowClassNames = useMemo(
    () => ({
      row: cellStyles.row.className,
      cell: cellStyles.cell.className,
      body: cellStyles.body.className,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [classKey],
  );
  const rowStyleKey = JSON.stringify([props.styles?.row, props.styles?.cell]);
  const rowStyles = useMemo(
    () => ({ row: cellStyles.row.style, cell: cellStyles.cell.style }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rowStyleKey],
  );

  // A coarse version that forces memoised rows to re-render when consumer render inputs change.
  const renderVersionRef = useRef({ columns: props.columns, data: props.data, version: 0, density, locale: props.locale });
  if (
    renderVersionRef.current.columns !== props.columns ||
    renderVersionRef.current.density !== density ||
    renderVersionRef.current.locale !== props.locale
  ) {
    renderVersionRef.current = {
      columns: props.columns,
      data: props.data,
      version: renderVersionRef.current.version + 1,
      density,
      locale: props.locale,
    };
  }
  const renderVersion = renderVersionRef.current.version;

  // ---------------------------------------------------------------- announcements
  const filteredCount = table.getFilteredRowModel().rows.length;
  const announceRef = useLatestRef(ctx.announce);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (!props.manualFiltering) announceRef.current(labels.rowsAnnouncement(filteredCount));
  }, [filteredCount, announceRef, labels, props.manualFiltering]);

  // ---------------------------------------------------------------- active row
  const { activeRowId } = props;
  const rowsRef = useLatestRef(rows);
  useEffect(() => {
    if (activeRowId === null || activeRowId === undefined) return;
    const index = rowsRef.current.findIndex((r) => r.id === activeRowId);
    if (index >= 0) scrollToIndexRef.current?.(index);
  }, [activeRowId, rowsRef, scrollToIndexRef]);

  // ---------------------------------------------------------------- infinite scroll
  const hasHeight = props.height !== undefined || props.maxHeight !== undefined || ctx.fullscreen;
  const onScroll = useLoadMore({
    scrollRef,
    enabled: !!props.onLoadMore && (props.hasMore ?? true) && !features.pagination && hasHeight && !props.error,
    loading: !!props.loading || !!props.loadingMore,
    rowCount: props.data.length,
    threshold: props.loadMoreThreshold ?? 200,
    onLoadMore: props.onLoadMore,
  });

  // ---------------------------------------------------------------- pointer: cell ranges & context menu
  const [menuTarget, setMenuTarget] = useState<ContextMenuTarget | null>(null);
  const closeMenu = useCallback(() => setMenuTarget(null), []);
  /** The body cell under an event, unless it belongs to a nested grid. */
  const findCell = (target: EventTarget) => {
    const cell = target instanceof Element ? target.closest<HTMLElement>('[data-row-index][data-col-index]') : null;
    if (!cell || !ownsElement(gridRef.current, cell)) return null;
    const position = { row: Number(cell.dataset.rowIndex), col: Number(cell.dataset.colIndex) };
    return position.row >= 0 ? { ...position, cell } : null;
  };
  const dragging = useRef(false);
  const onCellMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    dragging.current = false;
    if (event.button !== 0 || (event.target as Element).closest('button, input, textarea, a, [role="checkbox"], .mdg-editor')) return;
    const position = findCell(event.target);
    if (!position) return;
    if (event.shiftKey) cellSelection.extend(position);
    else cellSelection.start(position, event.ctrlKey || event.metaKey);
    dragging.current = true;
  };
  const onCellMouseOver = (event: MouseEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    if (event.buttons !== 1) {
      dragging.current = false;
      return;
    }
    const position = findCell(event.target);
    if (position) cellSelection.extend(position);
  };
  const onContextMenu = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest('input, textarea, a[href], .mdg-editor')) return; // keep the browser's menu
    const position = findCell(event.target);
    const row = position && rows[position.row];
    if (!position || !row) return;
    event.preventDefault();
    if (cellSelection.enabled && !cellSelection.isSelected(position)) cellSelection.start(position);
    // The keyboard menu key reports no pointer position.
    const rect = position.cell.getBoundingClientRect();
    const pointer = event.clientX !== 0 || event.clientY !== 0;
    setMenuTarget({
      x: pointer ? event.clientX : rect.left + 8,
      y: pointer ? event.clientY : rect.bottom,
      rowId: row.id,
      columnId: columnIds[position.col],
      rowIndex: position.row,
      colIndex: position.col,
    });
  };

  // ---------------------------------------------------------------- full screen
  const rootRef = useRef<HTMLDivElement>(null);
  const { fullscreen } = ctx;
  useEffect(() => {
    if (!fullscreen) return;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    // On the document, so that Escape also works while nothing inside the grid has focus.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      const target = event.target as HTMLElement;
      if (target !== document.body && !rootRef.current?.contains(target)) return; // a menu or dialog above the grid
      if (target.closest('input, textarea, [aria-expanded="true"]')) return;
      api.setFullscreen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = overflow;
    };
  }, [fullscreen, api]);

  // ---------------------------------------------------------------- derived render state
  const loading = !!props.loading;
  const showSkeleton = loading && rows.length === 0 && !props.error;
  const showEmpty = !loading && !props.error && rows.length === 0;
  const headerRowCount = Math.max(1, table.getHeaderGroups().length) + (features.filterRow ? 1 : 0);
  const pagination = table.getState().pagination;
  const ariaRowOffset = headerRowCount + 1 + (features.pagination ? pagination.pageIndex * pagination.pageSize : 0);
  const totalRows = props.manualPagination && props.rowCount !== undefined ? props.rowCount : table.getPrePaginationRowModel().rows.length;
  const showFooter = props.showFooter ?? hasFooter(table);
  const sortableColumns = features.ordering && table.getHeaderGroups().length === 1;
  const sortableRows = features.rowDragging;
  const panelOpened = features.hiding && ctx.columnManager.variant === 'panel' && ctx.columnManagerOpened;
  const useDnd = sortableColumns || sortableRows;
  const preFilteredCount = table.getCoreRowModel().rows.length;
  const statusBar = statusBarProp ?? props.statusBar;
  const statusFilteredRows = props.manualFiltering || props.manualPagination ? totalRows : filteredCount;

  const rootStyles = s('root');
  const scrollStyles = s('scrollArea');
  const tableStyles = s('table');
  const headerStyles = { header: s('header'), headerRow: s('headerRow'), headerCell: s('headerCell') };

  const gridAriaLabel = props['aria-label'];
  // Hierarchical rows (`getSubRows`) follow the treegrid pattern (aria-level, aria-expanded).
  const tree = !!props.getSubRows;
  const treeColumnId = props.getSubRows ? (props.treeColumnId ?? columnIds.find((id) => !ctx.isInternalColumn(id))) : undefined;
  const interactive = features.selection || features.editing || features.keyboardNavigation;
  const tableElement = (
    <div
      ref={gridRef}
      role={interactive ? (tree ? 'treegrid' : 'grid') : 'table'}
      aria-label={gridAriaLabel}
      aria-labelledby={props['aria-labelledby']}
      aria-rowcount={headerRowCount + totalRows + (showFooter ? 1 : 0)}
      aria-colcount={layout.length}
      aria-multiselectable={features.selection && props.selectionMode !== 'single' ? true : undefined}
      aria-busy={loading || undefined}
      className={tableStyles.className}
      style={{ ...tableStyles.style, minWidth: totalWidth }}
      onKeyDown={nav.onKeyDown}
      onMouseDown={features.cellSelection ? onCellMouseDown : undefined}
      onMouseOver={features.cellSelection ? onCellMouseOver : undefined}
      onContextMenu={features.contextMenu ? onContextMenu : undefined}
      onFocus={(e) => nav.syncFromElement(e.target)}
    >
      <div ref={headerRef} className="mdg-thead-wrap" data-sticky={(props.stickyHeader ?? true) || undefined}>
        <GridHeader<TData>
          table={table}
          layout={layout}
          fill={fill}
          focusedCol={nav.focused.row === -1 ? nav.focused.col : -1}
          sortableColumns={sortableColumns}
          classNames={{
            header: headerStyles.header.className,
            headerRow: headerStyles.headerRow.className,
            headerCell: headerStyles.headerCell.className,
          }}
          styles={{ header: headerStyles.header.style, headerRow: headerStyles.headerRow.style, headerCell: headerStyles.headerCell.style }}
          sticky={props.stickyHeader ?? true}
        />
        {features.filterRow && (
          <FilterRow<TData>
            layout={layout}
            fill={fill}
            ariaRowIndex={headerRowCount}
            className={s('filterRow').className}
            style={s('filterRow').style}
            cellClassName={rowClassNames.cell}
          />
        )}
      </div>
      {props.error ? (
        <div role="rowgroup" className={rowClassNames.body}>
          {props.renderError ? (
            <div role="row" className={s('errorState').className}>
              <div role="gridcell" className="mdg-state-cell">
                {props.renderError(props.error)}
              </div>
            </div>
          ) : (
            <ErrorState
              error={props.error}
              labels={labels}
              onRetry={props.onRetry}
              className={s('errorState').className}
              style={s('errorState').style}
            />
          )}
        </div>
      ) : showSkeleton ? (
        <div role="rowgroup" className={rowClassNames.body}>
          <SkeletonRows
            count={props.skeletonRows ?? 8}
            layout={layout}
            fill={fill}
            rowClassName={rowClassNames.row}
            cellClassName={rowClassNames.cell}
          />
        </div>
      ) : showEmpty ? (
        <div role="rowgroup" className={rowClassNames.body}>
          {props.renderEmpty ? (
            <div role="row" className={s('emptyState').className}>
              <div role="gridcell" className="mdg-state-cell">
                {props.renderEmpty({ filtered: preFilteredCount > 0 })}
              </div>
            </div>
          ) : (
            <EmptyState
              filtered={preFilteredCount > 0}
              labels={labels}
              className={s('emptyState').className}
              style={s('emptyState').style}
            />
          )}
        </div>
      ) : (
        <GridBody<TData>
          rows={rows}
          ariaRowOffset={ariaRowOffset}
          layout={layout}
          layoutKey={layoutKey}
          fill={fill}
          focused={nav.focused}
          getSelectedCells={cellSelection.getRowKey}
          activeRowId={activeRowId}
          locale={props.locale}
          striped={!!props.striped}
          wrap={!!props.wrapText}
          editing={editingProxy}
          editVersion={editVersion}
          labels={labels}
          handlers={handlers}
          classNames={rowClassNames}
          styles={{ body: cellStyles.body.style }}
          rowStyles={rowStyles}
          virtualize={virtualize}
          scrollRef={scrollRef}
          headerRef={headerRef}
          rowHeight={rowHeight}
          dynamicRowHeight={!!props.dynamicRowHeight || !!props.wrapText || !!props.renderDetailPanel}
          overscan={ctx.overscan}
          sortableRows={sortableRows}
          dragDisabled={ctx.rowDragDisabled || editing.active !== null}
          renderVersion={renderVersion}
          tree={tree}
          treeColumnId={treeColumnId}
          registerScrollToIndex={registerScrollToIndex}
        />
      )}
      {showFooter && !props.error && (
        <GridFooter<TData>
          table={table}
          layout={layout}
          fill={fill}
          ariaRowIndex={headerRowCount + totalRows + 1}
          className={s('footer').className}
          cellClassName={s('footerCell').className}
          style={s('footer').style}
          cellStyle={s('footerCell').style}
        />
      )}
    </div>
  );

  const rootVars = {
    '--dg-row-height': `${rowHeight}px`,
    '--dg-height': toCssSize(props.height),
    '--dg-max-height': toCssSize(props.maxHeight),
  } as CSSProperties;

  return (
    <>
      <div
        ref={rootRef}
        className={rootStyles.className}
        style={{ ...rootVars, ...rootStyles.style }}
        data-density={density}
        data-striped={props.striped || undefined}
        data-with-column-borders={props.withColumnBorders || undefined}
        data-with-row-borders={(props.withRowBorders ?? true) || undefined}
        data-with-border={(props.withBorder ?? true) || undefined}
        data-hover={(props.highlightOnHover ?? true) || undefined}
        data-wrap={props.wrapText || undefined}
        data-virtualized={virtualize || undefined}
        data-layout={fill ? 'fill' : 'fixed'}
        data-fullscreen={fullscreen || undefined}
        data-cell-selection={features.cellSelection || undefined}
        data-row-navigation={features.rowNavigation || undefined}
        data-view-mode={showCards ? 'card' : 'table'}
      >
        {showToolbar && features.toolbar && <DataGridToolbar<TData> className={s('toolbar').className} style={s('toolbar').style} />}
        {/* Without the built-in toolbar the button to leave full screen has to come from here. */}
        {fullscreen && (!showToolbar || !features.toolbar || !!props.renderToolbar) && (
          <div className="mdg-fullscreen-bar">
            <FullscreenButton<TData> />
          </div>
        )}
        <div className="mdg-main" data-panel={panelOpened ? ctx.columnManager.position : undefined}>
          <div className="mdg-viewport">
            <div
              ref={scrollRef}
              className={scrollStyles.className}
              style={{
                ...scrollStyles.style,
                ...(fullscreen ? {} : { height: toCssSize(props.height), maxHeight: toCssSize(props.maxHeight) }),
              }}
              data-has-height={hasHeight || undefined}
              onScroll={props.onLoadMore ? onScroll : undefined}
            >
              {showCards ? (
                <GridCardList<TData>
                  rows={rows}
                  loading={loading}
                  showSkeleton={showSkeleton}
                  showEmpty={showEmpty}
                  preFilteredCount={preFilteredCount}
                  className={s('cardList').className}
                  style={s('cardList').style}
                  cardClassName={s('card').className}
                  cardStyle={s('card').style}
                  emptyClassName={s('emptyState').className}
                  emptyStyle={s('emptyState').style}
                  errorClassName={s('errorState').className}
                  errorStyle={s('errorState').style}
                />
              ) : useDnd ? (
                <GridDndProvider table={table} data={props.data} onRowReorder={props.onRowReorder}>
                  {tableElement}
                </GridDndProvider>
              ) : (
                tableElement
              )}
            </div>
            {props.loadingMore && (
              <div className="mdg-loading-more" role="status">
                <Loader size="xs" aria-hidden />
                {labels.loadingMore}
              </div>
            )}
            {statusBar && (
              <GridStatusBar
                config={statusBar}
                labels={labels}
                info={{ totalRows, filteredRows: statusFilteredRows, visibleRows: rows.length, isVirtualized: virtualize }}
                className={s('statusBar').className}
                style={s('statusBar').style}
              />
            )}
            <LoadingOverlay
              visible={loading && !showSkeleton}
              zIndex={6}
              overlayProps={{ blur: 0, backgroundOpacity: 0.35 }}
              loaderProps={{ size: 'sm' }}
            />
          </div>
          {panelOpened && <ColumnManagerPanel<TData> />}
        </div>
        {features.contextMenu && <GridContextMenu<TData> target={menuTarget} onClose={closeMenu} />}
        {features.pagination && <GridPagination<TData> className={s('pagination').className} style={s('pagination').style} />}
        <div className="mdg-sr-only" aria-live="polite" aria-atomic="true" role="status">
          {ctx.announcement}
        </div>
      </div>
    </>
  );
}

export type { DataGridProps };

/**
 * Renders only the grid (header, body, footer, status bar, pagination) with no toolbar.
 * Must be rendered under a `DataGridRoot`; put toolbar controls anywhere else under the same root.
 */
export function DataGridView<TData extends RowData>(props: DataGridViewProps) {
  return <DataGridViewInner<TData> {...props} showToolbar={false} />;
}
