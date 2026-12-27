import { Router } from 'express';
import { db } from '../db.js';

export const webhooks = Router();

webhooks.post('/payments', (req, res) => {
  const { type, orderId } = req.body;
  if (type === 'charge.succeeded') {
    db.prepare("UPDATE orders SET status = 'paid' WHERE id = ?").run(Number(orderId));
  }
  res.status(204).end();
});
