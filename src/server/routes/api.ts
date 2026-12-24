import { questionSchema } from '../../lib/assistant';
import { answer, modelConfig, AssistantError } from '../assistant/openai';
import express from 'express';
import {
  movement,
  period,
  newProduct,
  productStatus,
} from '../../lib/contracts';
import type { inventory } from '../services/inventory';
export function api(db: ReturnType<typeof inventory>) {
  const router = express.Router();
  router.get('/mode', (_req, res) =>
    res.json({ demo: process.env.DB === ':memory:', online: !!modelConfig() }),
  );
  router.post(
    '/assistant',
    express.json({ limit: '8kb' }),
    async (req, res) => {
      if (
        !req.is('application/json') ||
        req.get('origin') !== 'http://' + req.get('host')
      )
        return res.sendStatus(403);
      const input = questionSchema.safeParse(req.body);
      if (!input.success)
        return res
          .status(400)
          .json({ error: 'Проверьте вопрос и выбранные даты' });
      const report = db.report(input.data.range);
      try {
        res.json(await answer(input.data, report));
      } catch (error) {
        if (error instanceof AssistantError)
          return res.status(502).json({ error: error.message });
        throw error;
      }
    },
  );
  router.get('/report', (req, res) => {
    const range = period.safeParse(req.query);
    if (!range.success)
      return res.status(400).json({ error: 'Проверьте даты' });
    res.json(db.report(range.data));
  });
  router.post(
    ['/operations', '/products', '/products/status'],
    express.json({ limit: '4kb' }),
    (req, res) => {
      if (
        !req.is('application/json') ||
        req.get('origin') !== 'http://' + req.get('host')
      )
        return res.sendStatus(403);
      try {
        if (req.path === '/products/status') {
          const status = productStatus.safeParse(req.body);
          if (!status.success)
            return res.status(400).json({ error: 'Проверьте статус товара' });
          db.setArchived(status.data.id, status.data.archived);
          return res.json({ ok: true });
        }
        if (req.path === '/products') {
          const product = newProduct.safeParse(req.body);
          if (!product.success)
            return res
              .status(400)
              .json({ error: 'Введите название до 60 символов' });
          return res.status(201).json(db.createProduct(product.data.name));
        }
        const result = movement.safeParse(req.body);
        if (!result.success)
          return res.status(400).json({ error: 'Проверьте данные операции' });
        db.add(result.data);
        res.status(201).json({ ok: true });
      } catch (error) {
        if (error instanceof RangeError)
          return res.status(409).json({ error: error.message });
        throw error;
      }
    },
  );
  return router;
}
