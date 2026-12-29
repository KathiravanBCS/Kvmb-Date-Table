import {
  Fragment,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type RefObject,
  type SetStateAction,
} from 'react';
import { ActionIcon, Code, CopyButton, SegmentedControl, Select, Slider, Switch, Text, TextInput, Tooltip } from '@mantine/core';
import { CodeHighlight } from '@mantine/code-highlight';
import { IconCheck, IconCopy, IconRefresh } from '@tabler/icons-react';
import { DataGrid, type DataGridApi, type DataGridStandardProps } from '@kvmb/react-data-grid';
import { type Raw, indent, raw, toAttributes, toCode, unwrap, type Spec } from './code';
import { baseColumns } from './columns';
import { people, type Person } from './data';
import dataCode from './data.ts?raw';

type Value = string | number | boolean;

export interface Control<T extends Value = Value> {
  kind: 'switch' | 'choice' | 'slider' | 'text';
  label: string;
  initial: T;
  /** One sentence that says what the reader will see change. */
  help?: string;
  /** What the control changes in the code. Defaults to the control's key; `null` hides it. */
  prop?: string | null;
  options?: readonly { value: string; label: string }[];
  min?: number;
  max?: number;
  step?: number;
}

type Extra = Pick<Control, 'prop'>;

export const toggle = (label: string, initial: boolean, help?: string, extra?: Extra): Control<boolean> => ({
  kind: 'switch',
  label,
  initial,
  help,
  ...extra,
});

export function choice<const T extends string>(
  label: string,
  options: readonly T[] | Record<T, string>,
  initial: NoInfer<T>,
  help?: string,
  extra?: Extra,
): Control<T> {
  const list = Array.isArray(options)
    ? (options as readonly T[]).map((value) => ({ value, label: value }))
    : Object.entries(options as Record<T, string>).map(([value, text]) => ({ value, label: text as string }));
  return { kind: 'choice', label, initial, help, options: list, ...extra };
}

export const slider = (label: string, range: [number, number, number], initial: number, help?: string, extra?: Extra): Control<number> => ({
  kind: 'slider',
  label,
  initial,
  help,
  min: range[0],
  max: range[1],
  step: range[2],
  ...extra,
});

export const textInput = (label: string, initial: string, help?: string, extra?: Extra): Control<string> => ({
  kind: 'text',
  label,
  initial,
  help,
  ...extra,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- controls of different value types share one record
type Controls = Record<string, Control<any>>;
type Values<C extends Controls> = { [K in keyof C]: C[K] extends Control<infer T> ? T : never };

export interface PlaygroundContext<S> {
  /** Shows a line below the table, e.g. for events. */
  log: (message: string) => void;
  /** One piece of React state for controlled examples. */
  state: S;
  setState: Dispatch<SetStateAction<S>>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- examples use different row types
  api: RefObject<DataGridApi<any> | null>;
}

export interface PlaygroundProps<C extends Controls, S> {
  controls: C;
  /** Grid props. Rendered and printed as code. */
  props: (values: Values<C>, ctx: PlaygroundContext<S>) => Spec;
  columns?: Spec[] | ((values: Values<C>, ctx: PlaygroundContext<S>) => Spec[]);
  /** Rows. Defaults to eight people from `data.ts`. */
  data?: Raw | ((values: Values<C>, ctx: PlaygroundContext<S>) => Raw);
  /** Row type name in the code. */
  rowType?: string;
  initialState?: S;
  /** Columns are the topic: print them in Demo.tsx instead of in their own tab. */
  inlineColumns?: boolean;
  /** Extra import lines of the example. */
  imports?: (values: Values<C>) => (string | false)[];
  /** Named imports from the grid package besides `DataGrid`. */
  gridImports?: (values: Values<C>) => (string | false)[];
  /** Code between the columns and the component. */
  outside?: (values: Values<C>) => string;
  /** Code inside the component, before `return`. */
  setup?: (values: Values<C>) => string;
  /** Live content above the table, and its code. */
  above?: (ctx: PlaygroundContext<S>, values: Values<C>) => ReactNode;
  aboveCode?: (values: Values<C>) => string;
  /** Recreate the table when a control changes, for props that are only read once (`default…`). */
  remount?: boolean;
  /** Shown below the table until the first event. */
  hint?: string;
  title?: string;
  /** Further source files the example needs. */
  files?: { name: string; code: string }[];
  /** Type name of the column list. Default `ColumnDef`. */
  columnType?: string;
  /** Replaces the plain `<DataGrid>`: the live element and the code inside `return`. */
  custom?: { render: (props: Partial<DataGridStandardProps<Person>>, values: Values<C>) => ReactNode; code: (values: Values<C>) => string };
  /** Wrapper around the live table. */
  frame?: (grid: ReactNode, values: Values<C>) => ReactNode;
}

const DATA = raw(people, 'people');

export function Playground<C extends Controls, S = undefined>(config: PlaygroundProps<C, S>) {
  const { controls, title = 'Try it' } = config;
  const initialValues = () => Object.fromEntries(Object.entries(controls).map(([key, c]) => [key, c.initial])) as Values<C>;
  const [values, setValues] = useState(initialValues);
  const [state, setState] = useState(config.initialState as S);
  const [message, setMessage] = useState<string | null>(null);
  const [run, setRun] = useState(0);
  const [tab, setTab] = useState(0);
  const api = useRef<DataGridApi<unknown>>(null);
  const log = useCallback((text: string) => setMessage(text), []);
  const ctx = useMemo<PlaygroundContext<S>>(() => ({ log, state, setState, api }), [log, state]);

  const { props: getProps, columns: columnsOption = baseColumns, data: dataOption = DATA } = config;
  // The config functions are written inline and only depend on the values and the state.
  /* eslint-disable react-hooks/exhaustive-deps */
  const columnSpecs = useMemo(() => (typeof columnsOption === 'function' ? columnsOption(values, ctx) : columnsOption), [values, ctx]);
  const data = useMemo(() => (typeof dataOption === 'function' ? dataOption(values, ctx) : dataOption), [values, ctx]);
  const props = useMemo(() => getProps(values, ctx), [values, ctx]);
  const liveColumns = useMemo(() => unwrap<DataGridStandardProps<Person>['columns']>(columnSpecs), [toCode(columnSpecs), run]);
  /* eslint-enable react-hooks/exhaustive-deps */
  const liveProps = useMemo(() => unwrap<Partial<DataGridStandardProps<Person>>>(props), [props]);

  const files = [
    { name: 'Demo.tsx', code: demoCode(config, values, columnSpecs, data, props) },
    ...(config.inlineColumns ? [] : [{ name: 'columns.tsx', code: columnsFile(columnSpecs, config) }]),
    ...(config.files ?? []).map((f) => ({ name: f.name, code: f.code.trim() })),
    ...(config.rowType ? [] : [{ name: 'data.ts', code: dataCode.trim() }]),
  ];
  // A control that cannot change the code right now (it needs another option first) is disabled.
  const inert = useMemo(() => {
    const print = (next: Values<C>) => {
      const nextColumns = typeof columnsOption === 'function' ? columnsOption(next, ctx) : columnsOption;
      const nextData = typeof dataOption === 'function' ? dataOption(next, ctx) : dataOption;
      return demoCode({ ...config, inlineColumns: true }, next, nextColumns, nextData, getProps(next, ctx));
    };
    const current = print(values);
    return Object.keys(controls).filter(
      (key) =>
        controls[key].prop !== null &&
        alternatives(controls[key], values[key]).every((value) => print({ ...values, [key]: value }) === current),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the config is written inline and only depends on the values and the state
  }, [values, ctx]);
  const file = files[Math.min(tab, files.length - 1)];

  const gridKey = config.remount ? `${run}|${JSON.stringify(values)}` : String(run);
  const gridProps = {
    'aria-label': title,
    ...liveProps,
    data: data.value as Person[],
    columns: liveColumns,
    apiRef: api as RefObject<DataGridApi<Person> | null>,
  };
  const table = config.custom ? (
    <Fragment key={gridKey}>{config.custom.render(gridProps, values)}</Fragment>
  ) : (
    <DataGrid<Person> key={gridKey} {...gridProps} />
  );

  const reset = () => {
    setValues(initialValues());
    setState(config.initialState as S);
    setMessage(null);
    setRun((n) => n + 1);
  };

  const footer = message ?? config.hint;

  return (
    <div className="docs-demo docs-playground">
      <div className="docs-demo-header">
        <Text size="sm" fw={600}>
          {title}
        </Text>
        <Tooltip label="Reset this example" withArrow>
          <ActionIcon variant="default" size="md" onClick={reset} aria-label={`Reset example: ${title}`}>
            <IconRefresh size={15} />
          </ActionIcon>
        </Tooltip>
      </div>

      <div className="docs-play-controls" role="group" aria-label={`Controls: ${title}`}>
        {Object.entries(controls).map(([key, control]) => (
          <ControlInput
            key={key}
            name={key}
            control={control}
            value={values[key]}
            disabled={inert.includes(key)}
            onChange={(value) => setValues((prev) => ({ ...prev, [key]: value }))}
          />
        ))}
      </div>

      <div className="docs-play-preview">
        {config.above && <div className="docs-play-above">{config.above(ctx, values)}</div>}
        {config.frame ? config.frame(table, values) : table}
        {footer && (
          <Text size="xs" className="docs-play-log" role="status">
            {footer}
          </Text>
        )}
      </div>

      <div className="docs-demo-code-wrap">
        <div className="docs-demo-file-tabs" role="tablist" aria-label={`Code: ${title}`}>
          {files.map((f, index) => (
            <button
              key={f.name}
              type="button"
              role="tab"
              aria-selected={f === file}
              data-active={f === file || undefined}
              className="docs-demo-file-tab"
              onClick={() => setTab(index)}
            >
              {f.name}
            </button>
          ))}
          <div className="docs-demo-file-tabs-spacer" />
          <CopyButton value={file.code} timeout={1800}>
            {({ copied, copy }) => (
              <Tooltip label={copied ? 'Copied' : `Copy ${file.name}`} withArrow>
                <ActionIcon
                  variant="subtle"
                  size="sm"
                  color={copied ? 'teal' : 'gray'}
                  onClick={copy}
                  aria-label={`Copy ${file.name}`}
                  mr={8}
                >
                  {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
                </ActionIcon>
              </Tooltip>
            )}
          </CopyButton>
        </div>
        <CodeHighlight className="docs-demo-code docs-play-code" code={file.code} language="tsx" withCopyButton={false} />
      </div>
    </div>
  );
}

/** Other values a control can take, to see whether it has an effect. */
function alternatives({ kind, options = [], min = 0, max = 0 }: Control, value: Value): Value[] {
  if (kind === 'switch') return [!value];
  if (kind === 'slider') return [min, max].filter((v) => v !== value);
  if (kind === 'text') return [`${String(value)}x`];
  return options.map((o) => o.value).filter((v) => v !== value);
}

function ControlInput({
  name,
  control,
  value,
  disabled,
  onChange,
}: {
  name: string;
  control: Control;
  value: Value;
  disabled: boolean;
  onChange: (value: Value) => void;
}) {
  const id = useId();
  const prop = control.prop === undefined ? name : control.prop;
  const label = (
    <span className="docs-play-label">
      <span id={id}>{control.label}</span>
      {prop && <Code fz={11}>{prop}</Code>}
    </span>
  );
  const help = control.help && <span className="docs-play-help">{control.help}</span>;

  if (control.kind === 'switch') {
    return (
      <div className="docs-play-control">
        <Switch
          size="sm"
          disabled={disabled}
          checked={value as boolean}
          onChange={(e) => onChange(e.currentTarget.checked)}
          label={label}
          aria-labelledby={id}
        />
        {help}
      </div>
    );
  }

  const options = control.options ?? [];
  // Segments need room: longer lists become a select.
  const compact = options.length <= 6 && options.reduce((sum, o) => sum + o.label.length + 3, 0) <= 42;
  return (
    <div className="docs-play-control">
      {label}
      {control.kind === 'choice' && compact && (
        <SegmentedControl
          size="xs"
          disabled={disabled}
          value={String(value)}
          onChange={onChange}
          data={[...options]}
          aria-labelledby={id}
        />
      )}
      {control.kind === 'choice' && !compact && (
        <Select
          size="xs"
          disabled={disabled}
          value={String(value)}
          onChange={(next) => next !== null && onChange(next)}
          data={[...options]}
          allowDeselect={false}
          aria-labelledby={id}
        />
      )}
      {control.kind === 'slider' && (
        <Slider
          size="sm"
          disabled={disabled}
          min={control.min}
          max={control.max}
          step={control.step}
          value={value as number}
          onChange={onChange}
          thumbProps={{ 'aria-labelledby': id }}
        />
      )}
      {control.kind === 'text' && (
        <TextInput
          size="xs"
          disabled={disabled}
          value={String(value)}
          onChange={(e) => onChange(e.currentTarget.value)}
          aria-labelledby={id}
        />
      )}
      {help}
    </div>
  );
}

const MANTINE = ['Badge', 'Button', 'Card', 'Group', 'NumberInput', 'Progress', 'Rating', 'Select', 'Stack', 'Text', 'TextInput', 'Title'];
const mantineImport = (code: string) => {
  const names = MANTINE.filter((name) => new RegExp(`<${name}\\b`).test(code));
  return names.length ? `import { ${names.join(', ')} } from '@mantine/core';` : '';
};

const HELPERS = ['formatCurrency', 'formatDate', 'formatNumber', 'formatPercent', 'LinkCell'];
const usedHelpers = (code: string) => HELPERS.filter((name) => new RegExp(`\\b${name}\\b`).test(code));

const isGridType = (columnType: string) => columnType !== 'ColumnDef';

function columnsFile(columns: Spec[], { rowType = 'Person', columnType = 'ColumnDef' }: { rowType?: string; columnType?: string }) {
  const code = `export const columns: ${columnType}<${rowType}>[] = ${columnsCode(columns)};`;
  const grid = [...usedHelpers(code), ...(isGridType(columnType) ? [`type ${columnType}`] : [])];
  const imports = [
    mantineImport(code),
    !isGridType(columnType) && `import type { ${columnType} } from '@tanstack/react-table';`,
    grid.length && `import { ${grid.join(', ')} } from '@kvmb/react-data-grid';`,
    `import type { ${rowType} } from './data';`,
  ].filter(Boolean);
  return `${imports.join('\n')}\n\n${code}`;
}

/** Names in the examples that stand for code of the reader's app. */
const YOURS = ['sendEmail', 'openPerson', 'editPerson', 'openEditor', 'openForm', 'showMessage', 'loadPeople', 'PersonDetails', 'api'];

/** One column per line, whatever its length. */
const columnsCode = (columns: Spec[]) => `[\n${columns.map((c) => `  ${indent(toCode(c), 2)},`).join('\n')}\n]`;

function demoCode<C extends Controls, S>(
  config: PlaygroundProps<C, S>,
  values: Values<C>,
  columns: Spec[],
  data: Raw,
  props: Spec,
): string {
  const rowType = config.rowType ?? 'Person';
  const columnType = config.columnType ?? 'ColumnDef';
  const inline = config.inlineColumns && columns.length ? `const columns: ${columnType}<${rowType}>[] = ${columnsCode(columns)};` : '';
  const outside = config.outside?.(values).trim();
  const setup = config.setup?.(values).trim();
  const above = config.aboveCode?.(values).trim();
  const attributes = [`data={${data.code}}`, 'columns={columns}', ...toAttributes(props)];
  const grid = config.custom?.code(values).trim() ?? `<DataGrid\n${attributes.map((line) => `  ${indent(line, 2)}`).join('\n')}\n/>`;
  const body = above ? `<>\n  ${indent(above, 2)}\n  ${indent(grid, 2)}\n</>` : grid;

  const everything = [inline, outside, setup, body].filter(Boolean).join('\n');
  const uses = (name: string) => new RegExp(`(?<![\\w.'"])${name}\\b`).test(everything);
  const hooks = ['useCallback', 'useEffect', 'useMemo', 'useRef', 'useState'].filter(uses);
  const tanstack = ['ColumnDef', 'ExpandedState', 'PaginationState', 'RowSelectionState', 'SortingState', 'VisibilityState'].filter(uses);
  // As a value, not as a word in a text or a URL.
  const fromData = ['people', 'manyPeople', 'makePeople'].filter((name) =>
    new RegExp(`[{(]${name}[)}.(,]|[=:?] ${name}\\b`).test(everything),
  );
  const extra = (config.imports?.(values) ?? []).filter(Boolean);
  const gridNames = new Set([
    ...(/<DataGrid\b/.test(everything) ? ['DataGrid'] : []),
    ...usedHelpers(everything),
    ...(config.inlineColumns && isGridType(columnType) ? [`type ${columnType}`] : []),
    ...(config.gridImports?.(values) ?? []).filter((n) => n !== false),
  ]);
  const dataNames = [...fromData, ...(uses(rowType) && !outside?.includes(`interface ${rowType}`) ? [`type ${rowType}`] : [])];

  const imports = [
    hooks.length && `import { ${hooks.join(', ')} } from 'react';`,
    mantineImport(everything),
    tanstack.length && `import type { ${tanstack.join(', ')} } from '@tanstack/react-table';`,
    `import { ${[...gridNames].join(', ')} } from '@kvmb/react-data-grid';`,
    ...extra,
    !config.inlineColumns && uses('columns') && "import { columns } from './columns';",
    dataNames.length && `import { ${dataNames.join(', ')} } from './data';`,
  ]
    .filter(Boolean)
    .sort((a, b) => Number(String(b).endsWith("'react';")) - Number(String(a).endsWith("'react';")));

  const yours = YOURS.filter((name) => new RegExp(`(?<![\\w/'])${name}\\b(?!:)`).test(everything));

  return [
    imports.join('\n'),
    yours.length && `// From your own app: ${yours.join(', ')}`,
    outside,
    inline,
    `export function Demo() {\n${setup ? `  ${indent(setup, 2)}\n\n` : ''}  return (\n    ${indent(body, 4)}\n  );\n}`,
  ]
    .filter(Boolean)
    .join('\n\n');
}
