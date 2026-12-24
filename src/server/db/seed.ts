import { movement } from '../../lib/contracts';
export const seed = [
  [1, 'А', 1, 800],
  [3, 'А', 3, 1000],
  [4, 'Б', 5, 600],
  [5, 'А', 2, 1500, 'Ozon', 300, 100, 150],
  [6, 'А', 1, 1500, 'WB', 150, 50, 100],
  [7, 'Б', 2, 1200, 'Ozon', 240, 120, 80],
].map(
  ([
    day,
    product,
    qty,
    price,
    market = '',
    commission = 0,
    shipping = 0,
    ads = 0,
  ]) =>
    movement.parse({
      day: '2026-12-0' + day,
      product,
      qty,
      price: +price * 100,
      market,
      commission: +commission * 100,
      shipping: +shipping * 100,
      ads: +ads * 100,
    }),
);
