import { Assistant } from './features/Assistant';
import { useMode } from './hooks/assistant';
import { Catalog } from './hooks/catalog';
import { useState } from 'react';

import { Header, tabs } from './components/Header';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { Dashboard } from './features/Dashboard';
import { Forms } from './features/Forms';
import { date } from './lib/finance';
import { Button } from './components/ui/button';
import { useReport } from './hooks/reports';
import type { Period } from './lib/contracts';
export function App() {
  const [page, setPage] = useState(0);
  const [range, setRange] = useState<Period>({});
  const [mode, setMode] = useState<'add' | 'period' | null>(null);
  const { data: modeInfo } = useMode();
  const { error, data } = useReport(range);
  const change = (r: Period) => {
    setRange({ from: r.from || undefined, to: r.to || undefined });
    setMode(null);
  };
  const label =
    [range.from && 'с ' + date(range.from), range.to && 'по ' + date(range.to)]
      .filter(Boolean)
      .join(' ') || 'Весь период';
  return (
    <Catalog value={data?.products ?? []}>
      <Header page={page} setPage={setPage} add={() => setMode('add')} />{' '}
      <main className="wrap">
        <section className="between">
          <h1>{page ? tabs[page][0] : 'Финансовый обзор'}</h1>
          <div className="report-actions">
            {modeInfo && (
              <Assistant range={range} onlineAvailable={modeInfo.online} />
            )}
            <Button variant="outline" onClick={() => setMode('period')}>
              <CalendarDays size={17} />
              {label}
              <ChevronDown size={16} />
            </Button>
          </div>
        </section>
        {modeInfo?.demo && (
          <div className="demo-notice">
            Демо EXPIM · Изменения сохраняются до перезапуска. Рабочая база не
            используется.
          </div>
        )}
        {error ? (
          <span role="alert">{error.message}</span>
        ) : data ? (
          <Dashboard page={page} data={data} />
        ) : (
          'Загрузка…'
        )}
      </main>
      {mode && (
        <Forms
          mode={mode}
          range={range}
          close={() => setMode(null)}
          last={data?.rows.at(-1)?.day}
          onRange={change}
          onSave={(day) =>
            change(
              day < (range.from || '') || day > (range.to || '2099-12-31')
                ? {}
                : { ...range },
            )
          }
        />
      )}
    </Catalog>
  );
}
