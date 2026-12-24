import { z } from 'zod';
const day = z.iso.date().regex(/^20/);
const amount = z.int().min(0).max(100000000);
export const movement = z
  .strictObject({
    day,
    market: z.enum(['', 'Ozon', 'WB']),
    product: z.string().min(1).max(64),
    qty: z.int().min(1).max(10000),
    price: amount.min(1),
    commission: amount.default(0),
    shipping: amount.default(0),
    ads: amount.default(0),
  })
  .refine((r) => !!r.market || !(r.commission + r.shipping + r.ads));
export const period = z
  .object({ from: day.optional(), to: day.optional() })
  .refine((r) => !r.from || !r.to || r.from <= r.to);
export type Period = z.infer<typeof period>;
export type Movement = z.infer<typeof movement>;
export type Lot = Movement & { id: number; cost: number };
export type Row = Lot & {
  parts: Pick<Lot, 'day' | 'qty' | 'price'>[];
  revenue: number;
  profit: number;
  fees: number;
  total: number;
};
export type Group = Pick<
  Row,
  'market' | 'product' | 'profit' | 'revenue' | 'cost' | 'fees'
> & { units: number };
export const newProduct = z.strictObject({
  name: z
    .string()
    .trim()
    .min(1)
    .max(60)
    .transform((value) => value.normalize('NFC').replace(/\s+/g, ' ')),
});
export const productStatus = z.strictObject({
  id: z.string().min(1).max(64),
  archived: z.boolean(),
});
export type Product = { id: string; name: string; archived: boolean };
export type Report = {
  products: Product[];
  groups: Group[];
  rows: Row[];
  lots: Record<Movement['product'], Lot[]>;
};
