import { useProductName } from '../hooks/catalog';
import { Choice } from '../components/ui/Choice';
import { Boxes, Store } from 'lucide-react';
import { Lightbulb } from 'lucide-react';
import { useState } from 'react';
import { money, percent, compare } from '../lib/finance';
import type { Group } from '../lib/contracts';
export function ReportTable({ groups }: { groups: Group[] }) {
  const productName = useProductName();

  const [key, setKey] = useState<'product' | 'market'>('product');
  const { items, a, b, insight } = compare(groups, key);
  return (
    <article>
      <div className="between">
        <h2>Эффективность</h2>
        <Choice<'product' | 'market'>
          label="Группировка"
          value={key}
          onChange={setKey}
          options={[
            { value: 'product', label: 'По товарам', icon: Boxes },
            { value: 'market', label: 'По площадкам', icon: Store },
          ]}
        />
      </div>
      {Boolean(insight) && (
        <aside>
          <Lightbulb size={18} />«{productName(a.name)}» лидирует по прибыли (
          {money(a.profit)}), а «{productName(b.name)}» — по маржинальности (
          {percent(b.profit, b.revenue)} против {percent(a.profit, a.revenue)}).
        </aside>
      )}
      {!items.length
        ? 'Нет продаж'
        : items.map((r) => (
            <div className="row" key={r.name}>
              <b>
                {key === 'product'
                  ? productName(r.name)
                  : r.name === 'WB'
                    ? 'Wildberries'
                    : r.name}
              </b>
              {[
                ['Выручка', money(r.revenue)],
                ['Себестоимость', money(r.cost)],
                ['Расходы', money(r.fees)],
                ['Прибыль', money(r.profit)],
                ['Маржа', percent(r.profit, r.revenue)],
              ].map(([label, value]) => (
                <span key={label}>
                  <small>{label}</small>
                  {value}
                </span>
              ))}
            </div>
          ))}
    </article>
  );
}
