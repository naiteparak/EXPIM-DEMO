import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Period, Report } from '../lib/contracts';
export function useReport(range: Period) {
  return useQuery({
    queryKey: ['report', range],
    queryFn: async ({ signal }): Promise<Report> => {
      const params = new URLSearchParams();
      if (range.from) params.set('from', range.from);
      if (range.to) params.set('to', range.to);
      const res = await fetch('/api/report?' + params, { signal });
      if (!res.ok) throw Error('Не удалось получить отчёт');
      return res.json();
    },
  });
}
export function useCreateOperation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (values: Record<string, string>) => {
      const payload: Record<string, string | number> = {
        ...values,
        qty: Number(values.qty),
      };
      for (const k of ['commission', 'shipping', 'ads', 'price']) {
        const [whole, fraction = ''] = Number(values[k] || 0)
          .toFixed(2)
          .split('.');
        payload[k] = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
      }
      const res = await fetch('/api/operations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        if (res.status === 409)
          await client.invalidateQueries({ queryKey: ['report'] });
        throw Error((await res.json()).error);
      }
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ['report'] }),
  });
}
