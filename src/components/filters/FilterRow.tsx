import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ActionIcon, Text } from '@mantine/core';
import { IconX } from '@tabler/icons-react';
import type { Column, RowData } from '@tanstack/react-table';
import { useDataGridContext } from '../../core/DataGridProvider';
import { getCellLayoutStyle, type ColumnLayoutItem } from '../../features/pinning/pinning';
import { getColumnQuickFilter, removeFilterNode, setColumnQuickFilter } from '../../features/filtering/filter.model';
import { defaultOperatorByVariant, isEmptyValue, operatorNeedsValue } from '../../features/filtering/filter.operators';
import { getColumnFilterOptions, getColumnFilterVariant } from '../../features/filtering/facets';
import type { FilterOperator, FilterValue } from '../../features/filtering/filter.types';
import { useLatestRef } from '../../hooks/useLatestRef';
import { getColumnLabel } from '../../utils/columns';
import { FilterValueInput } from './FilterValueInput';

const DEBOUNCE = 300;

const isBlank = (value: FilterValue | undefined) => (Array.isArray(value) ? value.every(isEmptyValue) : isEmptyValue(value));

/**
 * Input bound to the column's quick filter, the same condition the header filter popover edits.
 * The operator is the one chosen there, or the default of the column's variant.
 */
function FilterRowInput<TData extends RowData>({ column }: { column: Column<TData, unknown> }) {
  const { table, filterModel, setFilterModel, registry, labels } = useDataGridContext<TData>();
  const variant = getColumnFilterVariant(column);
  const condition = getColumnQuickFilter(filterModel, column.id);
  const operator: FilterOperator = condition?.operator ?? defaultOperatorByVariant[variant];
  const def = registry.get(operator);
  const label = `${labels.filterColumn}: ${getColumnLabel(column)}`;

  // Typing updates the draft at once and the model after a pause; outside changes replace the draft.
  const [draft, setDraft] = useState<FilterValue | undefined>(condition?.value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const modelKey = JSON.stringify(condition?.value ?? null);
  const modelValue = useLatestRef(condition?.value);
  useEffect(() => {
    clearTimeout(timer.current);
    setDraft(modelValue.current);
  }, [modelKey, operator, modelValue]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const apply = (op: FilterOperator, value: FilterValue | undefined) =>
    setFilterModel((prev) => {
      if (operatorNeedsValue(registry.get(op)) && isBlank(value)) {
        const existing = getColumnQuickFilter(prev, column.id);
        return existing ? removeFilterNode(prev, existing.id) : prev;
      }
      return setColumnQuickFilter(prev, column.id, op, value);
    });

  if (variant === 'boolean') {
    const operators = [
      { value: 'isTrue', label: labels.trueLabel },
      { value: 'isFalse', label: labels.falseLabel },
      { value: 'isEmpty', label: registry.get('isEmpty')?.label ?? 'Is empty' },
      { value: 'isNotEmpty', label: registry.get('isNotEmpty')?.label ?? 'Is not empty' },
    ];
    return (
      <FilterValueInput
        kind="select"
        value={condition?.operator ?? null}
        options={operators}
        label={label}
        placeholder={column.columnDef.meta?.filterPlaceholder ?? ''}
        minLabel=""
        maxLabel=""
        onChange={(next) =>
          setFilterModel((prev) => {
            if (typeof next === 'string') return setColumnQuickFilter(prev, column.id, next, undefined);
            const existing = getColumnQuickFilter(prev, column.id);
            return existing ? removeFilterNode(prev, existing.id) : prev;
          })
        }
      />
    );
  }

  // "Is empty", "Last 7 days", …: nothing to type, so show the condition and a way to remove it.
  if (def?.input === 'none' && condition) {
    return (
      <span className="mdg-filter-row-fixed">
        <Text span size="xs" truncate>
          {def.label}
        </Text>
        <ActionIcon
          size="xs"
          variant="subtle"
          color="gray"
          aria-label={`${labels.clearColumnFilter}: ${getColumnLabel(column)}`}
          onClick={() => setFilterModel((prev) => removeFilterNode(prev, condition.id))}
        >
          <IconX size={12} />
        </ActionIcon>
      </span>
    );
  }

  const kind = def?.input ?? 'text';
  const typed = kind === 'text' || kind === 'number' || kind === 'numberRange';
  return (
    <FilterValueInput
      kind={kind}
      value={draft}
      options={kind === 'select' || kind === 'multiSelect' ? getColumnFilterOptions(table, column) : []}
      label={label}
      placeholder={column.columnDef.meta?.filterPlaceholder ?? ''}
      suffix={variant === 'percent' ? '%' : undefined}
      minLabel={labels.valueMin}
      maxLabel={labels.valueMax}
      onChange={(value) => {
        setDraft(value);
        clearTimeout(timer.current);
        if (typed) timer.current = setTimeout(() => apply(operator, value), DEBOUNCE);
        else apply(operator, value);
      }}
    />
  );
}

export interface FilterRowProps {
  layout: ColumnLayoutItem[];
  fill: boolean;
  ariaRowIndex: number;
  className: string;
  cellClassName: string;
  style?: CSSProperties;
}

/** Row of filter inputs below the header (`enableFilterRow`). */
export function FilterRow<TData extends RowData>({ layout, fill, ariaRowIndex, className, cellClassName, style }: FilterRowProps) {
  const { table, labels, isInternalColumn } = useDataGridContext<TData>();
  return (
    <div role="rowgroup" aria-label={labels.filterRow}>
      <div role="row" aria-rowindex={ariaRowIndex} className={className} style={style}>
        {layout.map((item, index) => {
          const column = table.getColumn(item.id);
          const filterable = !!column?.accessorFn && column.columnDef.enableColumnFilter !== false && !isInternalColumn(item.id);
          return (
            <div
              key={item.id}
              role="gridcell"
              aria-colindex={index + 1}
              className={cellClassName}
              data-pinned={item.pinned || undefined}
              data-pinned-edge={item.edge ? item.pinned : undefined}
              style={getCellLayoutStyle(item, fill)}
            >
              {filterable && <FilterRowInput column={column} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
