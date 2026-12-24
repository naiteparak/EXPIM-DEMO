import { NewProduct } from './NewProduct';
import type { Product } from '../../lib/contracts';
import { useState } from 'react';
import { PackagePlus, ShoppingBag } from 'lucide-react';
import { Choice } from '../ui/Choice';
import { DateField } from './DateField';
function AmountField({ name, label }: { name: string; label: string }) {
  const price = name === 'price';
  return (
    <label>
      {label}
      <input
        type="number"
        name={name}
        required
        min={price ? 0.01 : 0}
        step="0.01"
        max="1000000"
        inputMode="decimal"
        defaultValue={price ? '' : 0}
      />
    </label>
  );
}
const operations = [
  { value: '', label: 'Поступление', icon: PackagePlus },
  { value: 'Ozon', label: 'Продажа · Ozon', icon: ShoppingBag },
  { value: 'WB', label: 'Продажа · Wildberries', icon: ShoppingBag },
];
export function MovementFields({
  last,
  products,
  selected,
  onSelect,
}: {
  last?: string;
  products: Product[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  const [market, setMarket] = useState('');
  if (!products.length)
    return (
      <>
        <span>
          Нет активных товаров. Создайте товар или восстановите его на вкладке
          «Склад».
        </span>
        <NewProduct onCreated={onSelect} />
      </>
    );
  const available = products.some((p) => p.id === selected);
  return (
    <>
      <Choice
        label="Операция"
        name="market"
        value={market}
        onChange={setMarket}
        options={operations}
      />
      <DateField
        label="Дата"
        name="day"
        initial={last || '2026-12-07'}
        required
      />
      <Choice
        label="Товар"
        name="product"
        value={available ? selected : ''}
        onChange={onSelect}
        options={products.map((p) => ({ value: p.id, label: p.name }))}
      />
      {!available && <span role="alert">Выберите активный товар.</span>}
      <NewProduct onCreated={onSelect} />
      <label>
        Количество
        <input
          type="number"
          name="qty"
          min="1"
          max="10000"
          defaultValue={1}
          required
        />
      </label>
      <AmountField name="price" label="Цена за единицу, ₽" />
      {market && (
        <>
          <b>Расходы на всю продажу, ₽</b>
          <AmountField name="commission" label="Комиссия" />
          <AmountField name="shipping" label="Логистика" />
          <AmountField name="ads" label="Реклама" />
        </>
      )}
    </>
  );
}
