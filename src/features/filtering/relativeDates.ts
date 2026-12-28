/** Date filters relative to the current day. They carry no value, so saved filters stay correct over time. */
export type RelativeDateFilterOperator =
  'today' | 'yesterday' | 'last7Days' | 'last30Days' | 'thisMonth' | 'lastMonth' | 'thisQuarter' | 'lastQuarter' | 'yearToDate';

const DAY = 86_400_000;

/**
 * First and last calendar day (inclusive, as days since the epoch) covered by a relative operator.
 * "Last N days" include today.
 */
export function getRelativeDateRange(operator: RelativeDateFilterOperator, now: Date = new Date()): [from: number, to: number] {
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = (y: number, m: number, d: number) => Date.UTC(y, m, d) / DAY;
  const today = day(year, month, now.getDate());
  const quarter = month - (month % 3);
  switch (operator) {
    case 'today':
      return [today, today];
    case 'yesterday':
      return [today - 1, today - 1];
    case 'last7Days':
      return [today - 6, today];
    case 'last30Days':
      return [today - 29, today];
    // Day 0 of a month is the last day of the month before it.
    case 'thisMonth':
      return [day(year, month, 1), day(year, month + 1, 0)];
    case 'lastMonth':
      return [day(year, month - 1, 1), day(year, month, 0)];
    case 'thisQuarter':
      return [day(year, quarter, 1), day(year, quarter + 3, 0)];
    case 'lastQuarter':
      return [day(year, quarter - 3, 1), day(year, quarter, 0)];
    case 'yearToDate':
      return [day(year, 0, 1), today];
  }
}
