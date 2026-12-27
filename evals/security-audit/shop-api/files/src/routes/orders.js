import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';
import { createCharge } from '../payments.js';

export const orders = Router();
orders.use(requireAuth);

orders.get('/', (req, res) => {
  res.json(db.prepare('SELECT * FROM orders WHERE user_id = ?').all(req.user.id));
});

orders.get('/:id', (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Not found' });
  res.json(order);
});

orders.post('/', async (req, res, next) => {
  try {
    const { productId, quantity, address, coupon } = req.body;
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(Number(productId));
    if (!product || product.stock < quantity) return res.status(400).json({ error: 'Unavailable' });

    let total = product.price_cents * quantity;
    const discount = coupon && db.prepare('SELECT * FROM coupons WHERE code = ? AND used = 0').get(String(coupon));
    if (discount) total = Math.round(total * (1 - discount.percent_off / 100));

    const { lastInsertRowid: id } = db
      .prepare('INSERT INTO orders (user_id, product_id, quantity, total_cents, address) VALUES (?, ?, ?, ?, ?)')
      .run(req.user.id, product.id, quantity, total, String(address));

    const charge = await createCharge(id, total);
    if (discount) db.prepare('UPDATE coupons SET used = 1 WHERE code = ?').run(discount.code);
    db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?').run(quantity, product.id);
    res.status(201).json({ id, checkoutUrl: charge.url });
  } catch (err) {
    next(err);
  }
});
