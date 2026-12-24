import type { Row, Group, Lot } from './contracts';
export const sum = <K extends string>(rows: Record<K, number>[], key: K) =>
  rows.reduce((s, r) => s + r[key], 0);
export const stock = (list: Lot[]) =>
  money(list.reduce((s, r) => s + r.qty * r.price, 0));
export function group<
  T extends Pick<Group, 'profit' | 'fees' | 'revenue' | 'cost'>,
  K extends keyof T,
>(rows: T[], key: K) {
  return Array.from(
    Map.groupBy(rows, (r) => String(r[key])),
    ([name, list]) => ({
      name,
      profit: sum(list, 'profit'),
      revenue: sum(list, 'revenue'),
      fees: sum(list, 'fees'),
      cost: sum(list, 'cost'),
    }),
  );
}
export const money = (v: number) =>
  (v / 100).toLocaleString('ru-RU', { maximumFractionDigits: 2 }) + ' ₽';
export const percent = (n: number, d: number) =>
  d
    ? ((100 * n) / d).toLocaleString('ru-RU', { maximumFractionDigits: 2 }) +
      '%'
    : '—';
export const date = (d: string) => d.split('-').reverse().join('.');

export function compare(groups: Group[], key: 'product' | 'market') {
  const items = group(groups, key).sort((a, b) => b.profit - a.profit);
  const [a, b] = items;
  const insight =
    key === 'product' &&
    b &&
    a.revenue &&
    b.revenue &&
    a.profit > b.profit &&
    a.profit / a.revenue < b.profit / b.revenue;
  return { items, a, b, insight };
}

export function overview(groups: Group[], rows: Row[]) {
  const revenue = sum(groups, 'revenue'),
    profit = sum(groups, 'profit'),
    fees = sum(groups, 'fees');
  const sales = rows.filter((r) => r.market);
  return { revenue, profit, fees, sales };
}

export function chartData(sales: Row[], rows: Row[], daily: boolean) {
  const totals = group(sales, 'day');
  const byDay = new Map(totals.map((t) => [t.name, t]));
  const running = { profit: 0, revenue: 0 };
  const data = [...new Set(rows.map((r) => r.day))].map((day) => {
    const value = byDay.get(day) || { profit: 0, revenue: 0 };
    running.profit += value.profit;
    running.revenue += value.revenue;
    return { ...(daily ? value : running), name: date(day) };
  });
  const fees = sum(sales, 'fees');
  const parts = (['commission', 'shipping', 'ads'] as const).map((k, i) => ({
    name: ['Комиссия', 'Логистика', 'Реклама'][i],
    value: sum(sales, k),
  }));
  return { fees, parts, data };
}
