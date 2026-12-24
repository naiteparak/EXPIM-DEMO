import type { Row } from '../lib/contracts';
import { Transaction } from '../components/operations/Transaction';
export function History({ rows }: { rows: Row[] }) {
  return (
    <article>
      <div className="between">
        <h2>Детализация операций</h2>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
          {rows.length}
        </span>
      </div>
      {!rows.length && 'Нет операций'}
      {rows.toReversed().map((row) => (
        <Transaction key={row.id} row={row} />
      ))}
    </article>
  );
}
