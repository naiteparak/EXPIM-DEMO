import { useProductName } from '../../hooks/catalog';
import { ChevronRight, PackagePlus, ShoppingBag } from 'lucide-react';
import { Panel } from '../ui/Panel';
import type { Row } from '../../lib/contracts';
import { date, money } from '../../lib/finance';
import { Breakdown } from './Breakdown';
import './transactions.css';

export function Transaction({ row }: { row: Row }) {
  const productName = useProductName();

  const Icon = row.market ? ShoppingBag : PackagePlus;
  return (
    <Panel
      drawer
      title={row.market ? 'Детали продажи' : 'Детали поступления'}
      trigger={
        <button className="transaction">
          <span className="tx-icon" data-market={row.market}>
            <Icon size={19} />
          </span>
          <span className="tx-info">
            <strong>{productName(row.product)}</strong>
            <span className="tx-tag" data-market={row.market}>
              {row.market || 'Поступление'}
            </span>
            <small>
              {date(row.day)} · {row.qty} × {money(row.price)}
            </small>
          </span>
          <span className="tx-result">
            <small>{row.market ? 'Прибыль' : 'Стоимость'}</small>
            <strong
              className={row.market ? 'result' : ''}
              data-loss={row.profit < 0}
            >
              {money(row.market ? row.profit : row.total)}
            </strong>
          </span>
          <ChevronRight size={18} />
        </button>
      }
    >
      <Breakdown row={row} />
    </Panel>
  );
}
