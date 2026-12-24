import { useProductName } from '../../hooks/catalog';
import { Layers, ReceiptText } from 'lucide-react';
import type { Row } from '../../lib/contracts';
import { money, date, percent } from '../../lib/finance';
import { ValueLine } from '../ui/ValueLine';

function SaleDetails({ row }: { row: Row }) {
  return (
    <>
      <h3>
        <ReceiptText size={17} />
        Расчёт прибыли
      </h3>
      <ValueLine label="Выручка">{money(row.revenue)}</ValueLine>
      <ValueLine label="Себестоимость FIFO">−{money(row.cost)}</ValueLine>
      <ValueLine label="Расходы площадки">
        {row.fees ? '−' : ''}
        {money(row.fees)}
      </ValueLine>
      <div className="tx-fees">
        <ValueLine label="Комиссия">{money(row.commission)}</ValueLine>
        <ValueLine label="Логистика">{money(row.shipping)}</ValueLine>
        <ValueLine label="Реклама">{money(row.ads)}</ValueLine>
      </div>
      <div className="tx-sum">
        <ValueLine label="Прибыль">
          <span className="result" data-loss={row.profit < 0}>
            {money(row.profit)}
          </span>
        </ValueLine>
      </div>
      <h3>
        <Layers size={17} />
        Партии FIFO
      </h3>
      {row.parts.map((lot, index) => (
        <ValueLine key={index} label={date(lot.day)}>
          {lot.qty} × {money(lot.price)}
        </ValueLine>
      ))}
    </>
  );
}
export function Breakdown({ row }: { row: Row }) {
  const productName = useProductName();

  return (
    <div className="breakdown">
      <div className="tx-hero">
        <div className="between">
          <strong>
            {productName(row.product)} ·{' '}
            {row.market === 'WB' ? 'Wildberries' : row.market || 'Склад'}
          </strong>
          <span>{date(row.day)}</span>
        </div>
        <small>{row.market ? 'Прибыль' : 'Стоимость партии'}</small>
        <div className="tx-total">
          {money(row.market ? row.profit : row.total)}
        </div>
        {row.market && <span>Маржа {percent(row.profit, row.revenue)}</span>}
      </div>
      <ValueLine label={row.market ? 'Продано' : 'Получено'}>
        {row.qty} × {money(row.price)}
      </ValueLine>
      {row.market ? (
        <SaleDetails row={row} />
      ) : (
        <ValueLine label="Номер операции">№ {row.id}</ValueLine>
      )}
    </div>
  );
}
