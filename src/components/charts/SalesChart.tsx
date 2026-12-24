import { colors } from './palette';
import type { chartData } from '../../lib/finance';
import { Choice } from '../ui/Choice';
import { ChartSpline, ChartColumn } from 'lucide-react';
import { money } from '../../lib/finance';
import {
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
} from 'recharts';
const series = [
  ['revenue', 'Выручка'],
  ['profit', 'Прибыль'],
];
export function SalesChart({
  data,
  daily,
  setDaily,
}: {
  data: ReturnType<typeof chartData>['data'];
  daily: boolean;
  setDaily: (daily: boolean) => void;
}) {
  const Chart = daily ? BarChart : AreaChart;
  return (
    <article>
      <div className="between">
        <h2>Динамика продаж</h2>
        <Choice
          label="Вид графика"
          value={daily ? 'daily' : 'total'}
          onChange={(value) => setDaily(value === 'daily')}
          options={[
            { value: 'total', label: 'Накопительно', icon: ChartSpline },
            { value: 'daily', label: 'По дням', icon: ChartColumn },
          ]}
        />
      </div>
      <div className="legend">
        {series.map(([key, name], i) => (
          <span key={key}>
            <i style={{ background: colors[i] }} />
            {name}
          </span>
        ))}
      </div>
      <div className="plot">
        {!data.length ? (
          'Нет продаж за период'
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <Chart data={data} margin={{ left: -10, right: 20, top: 10 }}>
              <defs>
                {colors.map((c, i) => (
                  <linearGradient
                    key={c}
                    id={'fill' + i}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor={c} stopOpacity=".24" />
                    <stop offset="100%" stopColor={c} stopOpacity=".01" />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid
                vertical={false}
                strokeDasharray="4 4"
                stroke="#e4e6ef"
              />
              <XAxis
                dataKey="name"
                tickFormatter={(v) => v.slice(0, 5)}
                tickLine={false}
                axisLine={false}
                tickMargin={10}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) =>
                  Intl.NumberFormat('ru', { notation: 'compact' }).format(
                    v / 100,
                  )
                }
              />
              <Tooltip
                formatter={(v) => money(Number(v))}
                contentStyle={{ borderRadius: 12 }}
              />
              {series.map(([key, name], i) =>
                daily ? (
                  <Bar
                    key={key}
                    dataKey={key}
                    name={name}
                    fill={colors[i]}
                    radius={[5, 5, 0, 0]}
                    maxBarSize={34}
                  />
                ) : (
                  <Area
                    key={key}
                    dataKey={key}
                    name={name}
                    strokeWidth={3}
                    stroke={colors[i]}
                    fill={'url(#fill' + i + ')'}
                    dot={{ r: 3, fill: 'white' }}
                    type="monotone"
                  />
                ),
              )}
            </Chart>
          </ResponsiveContainer>
        )}
      </div>
    </article>
  );
}
