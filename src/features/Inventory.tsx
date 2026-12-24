import { CountSwitch } from '../components/ui/CountSwitch';
import { useState } from 'react';
import { NewProduct } from '../components/forms/NewProduct';
import { ProductStatus } from '../components/forms/ProductStatus';
import { ValueLine } from '../components/ui/ValueLine';
import type { Report } from '../lib/contracts';
import { sum, money, date, stock } from '../lib/finance';

export function Inventory({
  products,
  lots,
}: Pick<Report, 'products' | 'lots'>) {
  const [archive, setArchive] = useState(false);
  const visible = products.filter((p) => p.archived === archive);
  const count = products.filter((p) => p.archived).length;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CountSwitch
          label="Статус товаров"
          secondSelected={archive}
          onChange={setArchive}
          options={[
            { label: 'Активные', count: products.length - count },
            { label: 'Архив', count },
          ]}
        />
        <NewProduct onCreated={() => setArchive(false)} />
      </div>
      {!visible.length && (
        <article>
          {archive
            ? 'В архиве пока нет товаров.'
            : 'Нет активных товаров. Создайте новый товар или восстановите товар из архива.'}
        </article>
      )}
      {visible.map((product) => {
        const batches = lots[product.id];
        return (
          <article key={product.id}>
            <div className="between">
              <h2>
                {product.name} · {sum(batches, 'qty')} шт.
              </h2>
              <ProductStatus product={product} />
            </div>
            {archive && <small>В архиве · Новые операции недоступны</small>}
            <div className="my-3 border-t border-slate-100" />
            {batches.map((r) => (
              <ValueLine key={r.id} label={date(r.day)}>
                {r.qty} × {money(r.price)}
              </ValueLine>
            ))}
            <ValueLine label="На конец периода">{stock(batches)}</ValueLine>
          </article>
        );
      })}
    </>
  );
}
