import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireAdmin } from '../auth.js';

export const admin = Router();
admin.use(requireAuth);

admin.get('/orders', requireAdmin, (req, res) => {
  res.json(db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 200').all());
});

admin.post('/products', requireAdmin, (req, res) => {
  const { name, priceCents, stock } = req.body;
  db.prepare('INSERT INTO products (name, price_cents, stock) VALUES (?, ?, ?)').run(name, priceCents, stock);
  res.status(201).end();
});

admin.get('/customers/export', (req, res) => {
  const rows = db.prepare('SELECT email, name, address FROM users').all();
  res.type('text/csv').send(rows.map((r) => [r.email, r.name, r.address].join(',')).join('\n'));
});
