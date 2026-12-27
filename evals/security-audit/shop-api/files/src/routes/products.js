import { Router } from 'express';
import { db } from '../db.js';

export const products = Router();

const SORTS = { name: 'name ASC', price: 'price_cents ASC', newest: 'id DESC' };

products.get('/', (req, res) => {
  const order = Object.hasOwn(SORTS, req.query.sort) ? SORTS[req.query.sort] : SORTS.newest;
  const q = `%${String(req.query.q ?? '')}%`;
  res.json(db.prepare(`SELECT * FROM products WHERE name LIKE ? ORDER BY ${order} LIMIT 50`).all(q));
});
