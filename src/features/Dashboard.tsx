import { Inventory } from './Inventory';
import { Wallet, Receipt, TrendingUp, Package } from 'lucide-react';
import { ReportTable } from './ReportTable';
import { History } from './History';
import { Charts } from './Charts';
import { stock, sum, money, percent, overview } from '../lib/finance';
import type { Report } from '../lib/contracts';
export function Dashboard({ data, page }: { data: Report; page: number }) {
  const { groups, rows, lots } = data;
  if (page === 1) return <History rows={rows} />;
  const inventory = Object.values(lots).flat();

  if (page === 2) return <Inventory products={data.products} lots={lots} />;
  const { revenue, profit, fees, sales } = overview(groups, rows);
  const cards = [
    ['Прибыль', money(profit), 'Маржа ' + percent(profit, revenue), TrendingUp],
    [
      'Выручка',
      money(revenue),
      'Продано ' + sum(groups, 'units') + ' шт.',
      Wallet,
    ],
    ['Расходы', money(fees), percent(fees, revenue) + ' от выручки', Receipt],
    [
      'На складе',
      stock(inventory),
      sum(inventory, 'qty') + ' шт. в остатке',
      Package,
    ],
  ] as const;
  return (
    <>
      <div className="cards grid grid-cols-2 min-[901px]:grid-cols-4 gap-2.5 min-[721px]:gap-[18px]">
        {cards.map(([name, value, note, Icon]) => (
          <article key={name}>
            <div className="between">
              {name}
              <Icon size={18} />
            </div>
            <strong>{value}</strong>
            <small>{note}</small>
          </article>
        ))}
      </div>
      <Charts sales={sales} rows={rows} />
      <ReportTable groups={groups} />
      <History rows={sales} />
    </>
  );
}
