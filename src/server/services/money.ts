import { dinero, add, multiply, subtract, toSnapshot } from 'dinero.js';
const currency = { code: 'RUB', base: 10, exponent: 2 } as const;
const rub = (amount: number) => dinero({ amount, currency });
export const total = (price: number, qty: number) =>
  toSnapshot(multiply(rub(price), qty)).amount;
export const plus = (a: number, b: number) =>
  toSnapshot(add(rub(a), rub(b))).amount;
export const net = (revenue: number, cost: number, fees: number) =>
  toSnapshot(subtract(rub(revenue), add(rub(cost), rub(fees)))).amount;
