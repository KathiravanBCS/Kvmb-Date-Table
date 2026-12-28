/** Percent columns hold ratios (`0.068`) and are filtered in percent units (`6.8`). Rounding hides floating point noise. */
export function toPercentUnits(value: unknown): unknown {
  if (value === null || value === undefined || value === '') return value;
  const n = Number(value);
  return Number.isFinite(n) ? Number((n * 100).toPrecision(12)) : value;
}

/** Inverse of {@link toPercentUnits}. */
export function fromPercentUnits(value: number): number {
  return Number((value / 100).toPrecision(12));
}
