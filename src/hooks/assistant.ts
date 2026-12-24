import { useQuery, useMutation } from '@tanstack/react-query';
import type { Question, Answer } from '../lib/assistant';

export function useMode() {
  return useQuery({
    queryKey: ['mode'],
    queryFn: async (): Promise<{ demo: boolean; online: boolean }> => {
      const res = await fetch('/api/mode');
      if (!res.ok) throw Error();
      return res.json();
    },
  });
}
export function useAsk() {
  return useMutation({
    mutationFn: async (input: Question): Promise<Answer> => {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (!res.ok) {
        const result = await res.json().catch(() => null);
        throw Error(
          result?.error || 'Не удалось получить отчёт. Проверьте соединение.',
        );
      }
      return res.json();
    },
  });
}
