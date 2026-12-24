import { it, expect, vi, afterEach } from 'vitest';
import { inventory } from '../server/services/inventory';
import { answer } from '../server/assistant/openai';
import { examples } from '../lib/questions';
import { tools } from '../server/assistant/tools';
const db = inventory();
const config = { model: 'mock', key: 'mock' };
const query = { question: examples[0], range: {}, online: false };
afterEach(() => vi.unstubAllGlobals());
it('checks the complete demo and all six local reports without a network', async () => {
  const fetch = vi.fn();
  vi.stubGlobal('fetch', fetch);
  const report = db.report();
  expect(report.rows).toHaveLength(6);
  expect(tools.sales(report).facts.map((f) => f[1].replace(/\s/g, ''))).toEqual(
    ['6900₽', '4000₽', '1290₽', '1610₽', '23,33%'],
  );
  const answers = await Promise.all(
    examples.map((question) => answer({ ...query, question }, report, config)),
  );
  expect(new Set(answers.map((a) => a.title)).size).toBe(6);
  expect(answers.every((a) => a.facts.length)).toBe(true);
  expect(fetch).not.toHaveBeenCalled();
});
it('keeps the selected range and server figures through a simulated tool call', async () => {
  const range = { from: '2026-12-06', to: '2026-12-06' };
  const report = db.report(range);
  const mock = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({
        output: [
          { type: 'reasoning', encrypted_content: 'mock-context' },
          {
            type: 'function_call',
            call_id: 'call_1',
            name: 'sales',
            arguments: '{}',
          },
        ],
      }),
    )
    .mockResolvedValueOnce(
      Response.json({
        output: [
          {
            type: 'message',
            content: [{ type: 'output_text', text: 'Итог за день' }],
          },
        ],
      }),
    );
  vi.stubGlobal('fetch', mock);
  const result = await answer(
    { ...query, range, online: true },
    report,
    config,
  );
  expect(result.mode).toBe('openai');
  expect(result.facts[3][1]).toBe('200 ₽');
  const next = JSON.parse(mock.mock.calls[1][1].body);
  expect(next.input[1].encrypted_content).toBe('mock-context');
  expect(next.input[3].output).toContain('200 ₽');
});
it('rejects unapproved tool calls and reports failure without changing data', async () => {
  const before = db.report();
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(
      Response.json({
        output: [
          {
            type: 'function_call',
            name: 'delete',
            arguments: '{}',
            call_id: 'call_2',
          },
        ],
      }),
    ),
  );
  await expect(
    answer({ ...query, online: true }, before, config),
  ).rejects.toThrow(/разрешённый отчёт/);
  expect(db.report()).toEqual(before);
});

it.each([
  [401, 'invalid_api_key', 'Ключ отклонён'],
  [429, 'credit_balance_exhausted', 'Баланс OpenAI API исчерпан'],
  [429, 'insufficient_quota', 'баланс'],
  [404, 'model_not_found', 'OPENAI_MODEL'],
] as const)(
  'reports provider status %i without leaking response text',
  async (status, code, label) => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          Response.json(
            { error: { code, message: 'private text' } },
            { status },
          ),
        ),
    );
    const result = answer({ ...query, online: true }, db.report(), config);
    await expect(result).rejects.toThrow(label);
    await expect(result).rejects.not.toThrow('private text');
  },
);
