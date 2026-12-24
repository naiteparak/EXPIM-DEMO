import { Catalog } from '../hooks/catalog';
import React, { useState, useContext } from 'react';
import { Panel } from '../components/ui/Panel';
import { DateField } from '../components/forms/DateField';
import { MovementFields } from '../components/forms/MovementFields';
import { useCreateOperation } from '../hooks/reports';
import type { Period } from '../lib/contracts';
import { Button } from '../components/ui/button';
export function Forms({
  mode,
  close,
  range,
  onRange,
  onSave,
  last,
}: {
  mode: 'add' | 'period';
  close: () => void;
  range: Period;
  onRange: (r: Period) => void;
  onSave: (day: string) => void;
  last?: string;
}) {
  const [error, setError] = useState('');
  const { mutateAsync, isPending: busy } = useCreateOperation();
  const period = mode === 'period';
  const active = useContext(Catalog).filter((p) => !p.archived);
  const [selected, setSelected] = useState(active[0]?.id ?? '');
  const unavailable = !period && !active.some((p) => p.id === selected);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (unavailable) return;
    const values = Object.fromEntries(new FormData(e.currentTarget)) as Record<
      string,
      string
    >;
    if (period) {
      if (values.from && values.to && values.from > values.to)
        return setError('Проверьте порядок дат');
      return onRange(values);
    }
    try {
      await mutateAsync(values);
      onSave(values.day);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка');
    }
  }
  return (
    <Panel title={period ? 'Период отчёта' : 'Новая операция'} onClose={close}>
      <form onSubmit={submit}>
        {period ? (
          <>
            <DateField
              label="Начало"
              month={last}
              name="from"
              initial={range.from}
            />
            <DateField
              label="Конец"
              month={last}
              name="to"
              initial={range.to}
            />
            <Button variant="outline" type="button" onClick={() => onRange({})}>
              Весь период
            </Button>
          </>
        ) : (
          <MovementFields
            last={last}
            products={active}
            selected={selected}
            onSelect={(id) => {
              setSelected(id);
              setError('');
            }}
          />
        )}
        {error && <span role="alert">{error}</span>}
        <Button className="primary" disabled={busy || unavailable}>
          {period ? 'Применить' : 'Сохранить'}
        </Button>
      </form>
    </Panel>
  );
}
