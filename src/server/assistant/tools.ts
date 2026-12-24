import type { Answer } from '../../lib/assistant';
import type { Report } from '../../lib/contracts';
import { date, group, money, percent, stock, sum } from '../../lib/finance';
export type Result = Pick<Answer, 'title' | 'text' | 'facts'>;

function sales({ groups }: Report): Result {
  const revenue = sum(groups, 'revenue'),
    profit = sum(groups, 'profit');
  return {
    title: 'Финансовый результат',
    text: groups.length
      ? 'После вычета себестоимости и расходов площадок результат составил ' +
        money(profit) +
        '. Налоги и общие расходы не учтены.'
      : 'За выбранный период продаж нет.',
    facts: [
      ['Выручка', money(revenue)],
      ['Себестоимость FIFO', money(sum(groups, 'cost'))],
      ['Расходы', money(sum(groups, 'fees'))],
      ['Прибыль', money(profit)],
      ['Маржа', percent(profit, revenue)],
    ],
  };
}

function products({ products, groups }: Report): Result {
  const ranked = group(groups, 'product').sort((a, b) => b.profit - a.profit);
  const name = (id: string) => products.find((p) => p.id === id)?.name ?? id;
  const leader = ranked[0];
  return {
    title: 'Прибыль и маржа по товарам',
    text: leader
      ? 'Наибольший результат у «' +
        name(leader.name) +
        '» — ' +
        money(leader.profit) +
        '.'
      : 'Нет продаж для сравнения.',
    facts: ranked.map((r) => [
      name(r.name),
      money(r.profit) + ' · ' + percent(r.profit, r.revenue),
    ]),
  };
}

function markets({ groups }: Report): Result {
  const ranked = group(groups, 'market').sort((a, b) => b.fees - a.fees);
  const name = (id: string) => (id === 'WB' ? 'Wildberries' : id);
  const leader = ranked[0];
  return {
    title: 'Расходы площадок',
    text: leader
      ? 'Самая большая сумма расходов на ' +
        name(leader.name) +
        ' — ' +
        money(leader.fees) +
        '. В таблице указана также доля расходов в выручке каждой площадки.'
      : 'В этом периоде нет продаж.',
    facts: ranked.map((r) => [
      name(r.name),
      money(r.fees) + ' · ' + percent(r.fees, r.revenue),
    ]),
  };
}
function inventory({ lots, products }: Report): Result {
  const all = Object.values(lots).flat();
  return {
    title: 'Остатки на конец периода',
    text:
      'На складе ' +
      sum(all, 'qty') +
      ' шт. на сумму ' +
      stock(all) +
      '. Учтены непроданные партии, включая архивные товары.',
    facts: products.map((p) => [
      p.name + (p.archived ? ' (архив)' : ''),
      sum(lots[p.id], 'qty') + ' шт. · ' + stock(lots[p.id]),
    ]),
  };
}
function restock({ lots, products }: Report): Result {
  const low = products.filter(
    (p) => !p.archived && sum(lots[p.id], 'qty') <= 1,
  );
  return {
    title: 'Проверка запасов',
    text:
      (low.length
        ? 'Проверьте товары с остатком не более одной единицы.'
        : 'У активных товаров нет остатков ниже двух единиц.') +
      ' Это простой порог. Для расчёта заказа нужны сроки поставки и прогноз спроса.',
    facts: low.map((p) => [p.name, sum(lots[p.id], 'qty') + ' шт.']),
  };
}
function margin({ rows }: Report): Result {
  const days = group(
    rows.filter((r) => r.market),
    'day',
  );
  const a = days.at(-2),
    b = days.at(-1);
  let text = 'Для сравнения нужны продажи хотя бы в два разных дня.';
  if (a && b) {
    const delta = (key: 'profit' | 'cost' | 'fees') =>
      100 * (b[key] / b.revenue - a[key] / a.revenue);
    const pp = (v: number) =>
      v.toLocaleString('ru-RU', {
        maximumFractionDigits: 2,
        signDisplay: 'exceptZero',
      }) + ' п. п.';
    text =
      'Изменения за два последних дня с продажами (' +
      date(a.name) +
      ' → ' +
      date(b.name) +
      '). Маржа ' +
      pp(delta('profit')) +
      ', доля себестоимости ' +
      pp(delta('cost')) +
      ', доля расходов ' +
      pp(delta('fees')) +
      '.';
  }
  return {
    title: 'Маржа по дням продаж',
    text,
    facts: days
      .toReversed()
      .map((r) => [date(r.name), percent(r.profit, r.revenue)]),
  };
}
export const tools = { sales, products, markets, inventory, restock, margin };
export type Tool = keyof typeof tools;
export const descriptions: Record<Tool, string> = {
  sales: 'Выручка, прибыль, себестоимость и маржинальность за период',
  products: 'Сравнение прибыли и маржи товаров',
  markets: 'Сравнение расходов маркетплейсов и их доли в выручке',
  inventory: 'Стоимость и количество товарных остатков',
  restock: 'Активные товары с остатком до одной единицы включительно',
  margin: 'Изменения маржи и долей затрат по дням продаж',
};
export function local(question: string, report: Report): Result {
  const q = question.toLowerCase();
  if (/заказ|докуп|закуп|пополн|заканчива/.test(q)) return restock(report);
  if (/склад|остат|запас|заморож/.test(q)) return inventory(report);
  if (/товар|продукт/.test(q)) return products(report);
  if (
    /марж.*(меня|упа|пад|сниз|вырос)|менял|измен|сниз|упа|пад|динамик/.test(q)
  )
    return margin(report);
  if (/расход|площад|маркетплейс|комисси/.test(q)) return markets(report);
  if (/выруч|заработ|прибыл|марж|себестоим|продаж|итог/.test(q))
    return sales(report);
  return {
    title: 'Доступные отчёты',
    text: 'Уточните вопрос о прибыли, товарах, марже, расходах площадок или остатках. Даты задаются фильтром на странице.',
    facts: [],
  };
}
