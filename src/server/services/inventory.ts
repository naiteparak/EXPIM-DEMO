import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { eq, lte, sql } from 'drizzle-orm';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { events, products } from '../db/schema';
import { seed } from '../db/seed';
import { allocate } from './fifo';
import type { Group, Movement, Period, Report } from '../../lib/contracts';
export function inventory(path = ':memory:') {
  const sqlite = new Database(path);
  sqlite.exec(`CREATE TABLE IF NOT EXISTS events (
 id INTEGER PRIMARY KEY,day TEXT NOT NULL,product TEXT NOT NULL,qty INTEGER NOT NULL,price INTEGER NOT NULL,market TEXT NOT NULL,commission INTEGER NOT NULL,shipping INTEGER NOT NULL,ads INTEGER NOT NULL,cost INTEGER NOT NULL DEFAULT 0)`);
  const db = drizzle(sqlite);
  sqlite.exec(
    'CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, name TEXT NOT NULL, normalized TEXT NOT NULL UNIQUE)',
  );
  function saveProduct(name: string, id: string = randomUUID()) {
    const product = { id, name, archived: false };
    const created = db
      .insert(products)
      .values({ ...product, normalized: name.toLocaleLowerCase('ru') })
      .onConflictDoNothing()
      .run();
    if (!created.changes)
      throw new RangeError('Товар с таким названием уже существует');
    return product;
  }
  sqlite
    .transaction(() => {
      if (
        !sqlite
          .prepare(
            "SELECT 1 FROM pragma_table_info('products') WHERE name='archived'",
          )
          .get()
      ) {
        sqlite.exec(
          'ALTER TABLE products ADD COLUMN archived INTEGER NOT NULL DEFAULT 0',
        );
      }
      if (!db.select().from(products).limit(1).get()) {
        saveProduct('Термокружка Nord', 'А');
        saveProduct('Бутылка для воды Aqua', 'Б');
      }
    })
    .immediate();
  const catalog = () =>
    db
      .select({
        id: products.id,
        name: products.name,
        archived: products.archived,
      })
      .from(products)
      .all();

  const summary = sqlite.prepare<[string, string], Group>(
    readFileSync(new URL('../db/report.sql', import.meta.url), 'utf8'),
  );
  function replay(end = '2099-12-31', items = catalog()) {
    return allocate(
      db
        .select()
        .from(events)
        .where(lte(events.day, end))
        .orderBy(events.day, sql`${events.market} <> ''`, events.id)
        .all(),
      new Map(items.map((p) => [p.id, p.name])),
    );
  }
  const insert = sqlite.transaction((batch: Movement[]) => {
    for (const row of batch) {
      const product = db
        .select()
        .from(products)
        .where(eq(products.id, row.product))
        .get();
      if (!product) throw new RangeError('Товар не найден');
      if (product.archived)
        throw new RangeError(
          'Товар «' + product.name + '» в архиве. Новые операции недоступны.',
        );
    }
    db.insert(events).values(batch).run();
    for (const row of replay().rows)
      if (row.market)
        db.update(events)
          .set({ cost: row.cost })
          .where(eq(events.id, row.id))
          .run();
  });
  if (!db.select().from(events).limit(1).get()) insert(seed);
  return {
    createProduct: (name: string) => saveProduct(name),
    setArchived: (id: string, archived: boolean) => {
      const result = db
        .update(products)
        .set({ archived })
        .where(eq(products.id, id))
        .run();
      if (!result.changes) throw new RangeError('Товар не найден');
    },
    add: (row: Movement) => insert.immediate([row]),
    close: () => sqlite.close(),
    report({ from = '2000-01-01', to = '2099-12-31' }: Period = {}): Report {
      const items = catalog();
      const { rows, lots } = replay(to, items);
      return {
        products: items,
        rows: rows.filter((row) => row.day >= from),
        lots,
        groups: summary.all(from, to),
      };
    },
  };
}
