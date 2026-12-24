import { useState } from 'react';
import { colors } from './palette';
import type { chartData } from '../../lib/finance';
import { Cell, Pie, PieChart } from 'recharts';
import { money, percent } from '../../lib/finance';
import './expenses.css';

export function ExpenseChart({
  fees,
  parts,
}: Pick<ReturnType<typeof chartData>, 'fees' | 'parts'>) {
  const [preview, setPreview] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const active = fees ? (preview ?? selected) : null;
  const part = active === null ? null : parts[active];
  function toggle(index: number) {
    setPreview(null);
    setSelected((current) => (current === index ? null : index));
  }
  function reset() {
    setPreview(null);
    setSelected(null);
  }
  return (
    <article
      onKeyDown={(event) => {
        if (event.key === 'Escape') reset();
      }}
    >
      <h2>Структура расходов</h2>
      <div className="expense-donut" onPointerLeave={() => setPreview(null)}>
        <PieChart width={166} height={166} accessibilityLayer={false}>
          <Pie
            data={fees ? parts : [{ value: 1 }]}
            dataKey="value"
            innerRadius={59}
            outerRadius={78}
            paddingAngle={2}
            cornerRadius={5}
            startAngle={90}
            endAngle={-270}
            rootTabIndex={-1}
            onMouseEnter={(_, index) => {
              if (fees && matchMedia('(hover: hover)').matches)
                setPreview(index);
            }}
            onMouseLeave={() => setPreview(null)}
            onClick={(_, index) => {
              if (fees) toggle(index);
            }}
          >
            {parts.map((p, i) => (
              <Cell
                key={p.name}
                fill={fees ? colors[i] : '#eee'}
                opacity={active === null || active === i ? 1 : 0.42}
              />
            ))}
          </Pie>
        </PieChart>
        <div className="expense-center" key={part?.name ?? 'total'}>
          <small>{part?.name ?? 'Всего'}</small>
          <strong>{money(part?.value ?? fees)}</strong>
          {part && <small>{percent(part.value, fees)}</small>}
        </div>
      </div>
      {parts.map((p, i) => (
        <button
          type="button"
          className="expense-line"
          key={p.name}
          aria-pressed={selected === i}
          data-active={active === i}
          disabled={!fees}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') setPreview(i);
          }}
          onPointerLeave={() => setPreview(null)}
          onFocus={(e) => {
            if (e.currentTarget.matches(':focus-visible')) setPreview(i);
          }}
          onBlur={() => setPreview(null)}
          onClick={() => toggle(i)}
        >
          <span>
            <i style={{ background: colors[i] }} />
            {p.name}
          </span>
          <small>{percent(p.value, fees)}</small>
          <b>{money(p.value)}</b>
        </button>
      ))}
    </article>
  );
}
