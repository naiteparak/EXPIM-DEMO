import type { Lot, Row, Report } from '../../lib/contracts';
import { total, plus, net } from './money';

export function allocate(events: Lot[], names: Map<string, string>) {
  const lots: Report['lots'] = Object.fromEntries(
    Array.from(names.keys(), (id) => [id, []]),
  );
  const rows: Row[] = events.map((event) => {
    const queue = lots[event.product];
    const parts: Row['parts'] = [];
    const gross = total(event.price, event.qty);
    let cost = 0;
    if (!event.market) queue.push({ ...event });
    else {
      let left = event.qty;
      while (left > 0) {
        const lot = queue[0];
        if (!lot)
          throw new RangeError(
            'Недостаточно товара «' +
              names.get(event.product) +
              '»' +
              ' на ' +
              event.day,
          );
        const qty = Math.min(left, lot.qty);
        parts.push({ day: lot.day, qty, price: lot.price });
        cost = plus(cost, total(lot.price, qty));
        left -= qty;
        lot.qty -= qty;
        if (!lot.qty) queue.shift();
      }
    }
    const revenue = event.market ? gross : 0;
    const fees = plus(event.commission, plus(event.shipping, event.ads));
    return {
      ...event,
      total: gross,
      parts,
      cost,
      revenue,
      fees,
      profit: net(revenue, cost, fees),
    };
  });
  return { rows, lots };
}
