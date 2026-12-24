import { SalesChart } from '../components/charts/SalesChart';
import { ExpenseChart } from '../components/charts/ExpenseChart';
import { chartData } from '../lib/finance';
import type { Row } from '../lib/contracts';
import { useState } from 'react';
export function Charts({ sales, rows }: { sales: Row[]; rows: Row[] }) {
  const [daily, setDaily] = useState(false);
  const { fees, parts, data } = chartData(sales, rows, daily);

  return (
    <div className="charts grid grid-cols-1 min-[901px]:grid-cols-[1.9fr_1fr] gap-2.5 min-[721px]:gap-[18px]">
      <SalesChart
        data={sales.length ? data : []}
        daily={daily}
        setDaily={setDaily}
      />
      <ExpenseChart fees={fees} parts={parts} />
    </div>
  );
}
