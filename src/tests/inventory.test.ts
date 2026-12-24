import { it, expect, afterEach, beforeEach } from 'vitest';
import { movement } from '../lib/contracts';
import { inventory } from '../server/services/inventory';
const create = () => inventory();
let db: ReturnType<typeof create>;
beforeEach(() => {
  db = create();
});
afterEach(() => {
  db.close();
});
it('allocates across two purchase lots and reconciles SQL with FIFO', () => {
  const { rows, groups, lots } = db.report();
  expect(rows[3].parts.map((p) => p.price)).toEqual([80000, 100000]);
  expect(groups.reduce((s, r) => s + r.profit, 0)).toBe(161000);
  expect(
    Object.values(lots)
      .flat()
      .reduce((s, r) => s + r.qty * r.price, 0),
  ).toBe(280000);
});
it('uses earlier stock across marketplaces before filtering', () => {
  expect(
    db.report({ from: '2026-12-06', to: '2026-12-06' }).groups[0].profit,
  ).toBe(20000);
});
it('handles fractional rubles, replays historical costs and rolls back overselling', () => {
  const input = movement.parse({
    day: '2026-12-02',
    market: '',
    product: 'А',
    qty: 1,
    price: 80001,
  });
  db.add(input);
  expect(db.report().rows[4].profit).toBe(84999);
  expect(() => db.add({ ...input, market: 'WB', qty: 3 })).toThrow(
    /Недостаточно/,
  );
  expect(db.report().rows).toHaveLength(7);
  expect(movement.safeParse({ ...input, price: 0.1 }).success).toBe(false);
});
it('keeps new product inventory separate and rejects duplicates and unknown keys', () => {
  const { id } = db.createProduct('Рюкзак City');
  expect(db.report().lots[id]).toEqual([]);
  expect(() => db.createProduct('рюкзак CITY')).toThrow(/существует/);
  const lot = movement.parse({
    day: '2026-12-07',
    market: '',
    product: id,
    qty: 2,
    price: 12345,
  });
  expect(() => db.add({ ...lot, product: 'missing' })).toThrow(/не найден/);
  db.add(lot);
  db.add({ ...lot, qty: 1, market: 'Ozon', price: 15000 });
  const report = db.report();
  expect(report.lots[id][0].qty).toBe(1);
  expect(report.groups.find((r) => r.product === id)?.profit).toBe(2655);
});
it('archives without changing history, stock or financial reports and rejects both movement types', () => {
  const before = db.report();
  const lot = movement.parse({
    day: '2026-12-07',
    market: '',
    product: 'А',
    qty: 1,
    price: 999,
  });
  db.setArchived('А', true);
  for (const market of ['', 'WB', 'Ozon'] as const)
    expect(() => db.add({ ...lot, market })).toThrow(/в архиве/);
  const after = db.report();
  expect(after.products.find((p) => p.id === 'А')?.archived).toBe(true);
  expect(after.rows).toEqual(before.rows);
  expect(after.groups).toEqual(before.groups);
  expect(after.lots).toEqual(before.lots);
  db.add({ ...lot, product: 'Б' });
  db.setArchived('А', false);
  db.add(lot);
  expect(db.report().rows.length).toBe(before.rows.length + 2);
});

it('keeps archived products out of the active catalog when all are archived', () => {
  const original = db.report();
  for (const p of original.products) db.setArchived(p.id, true);
  const archived = db.report();
  expect(archived.products.filter((p) => !p.archived)).toEqual([]);
  expect(archived.rows).toEqual(original.rows);
  const fresh = db.createProduct('Новый товар');
  expect(db.report().products.filter((p) => !p.archived)).toEqual([fresh]);
  db.add(
    movement.parse({
      day: '2026-12-09',
      market: '',
      product: fresh.id,
      qty: 1,
      price: 5000,
    }),
  );
  expect(db.report().lots[fresh.id]).toHaveLength(1);
});
