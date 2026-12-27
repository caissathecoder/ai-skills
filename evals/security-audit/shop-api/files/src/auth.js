import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { db } from './db.js';
import { sendMail } from './mail.js';

const SECRET = process.env.JWT_SECRET;
if (!SECRET) throw new Error('JWT_SECRET is required');

export function requireAuth(req, res, next) {
  const token = (req.headers.authorization ?? '').replace(/^Bearer /, '');
  try {
    req.user = jwt.verify(token, SECRET, { algorithms: ['HS256'] });
    next();
  } catch {
    res.status(401).json({ error: 'Unauthorized' });
  }
}

export function requireAdmin(req, res, next) {
  const row = db.prepare('SELECT role FROM users WHERE id = ?').get(req.user.id);
  if (row?.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  next();
}

export const authRouter = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });

authRouter.post('/register', limiter, async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string' || password.length < 10) {
    return res.status(400).json({ error: 'Invalid input' });
  }
  const hash = await bcrypt.hash(password, 12);
  db.prepare('INSERT INTO users (email, password_hash) VALUES (?, ?)').run(email, hash);
  res.status(201).end();
});

authRouter.post('/login', limiter, async (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(String(email));
  if (!user || !(await bcrypt.compare(String(password), user.password_hash))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  res.json({ token: jwt.sign({ id: user.id }, SECRET, { expiresIn: '1h' }) });
});

authRouter.post('/forgot', limiter, async (req, res) => {
  const email = String(req.body.email);
  const token = Math.random().toString(36).slice(2);
  const { changes } = db.prepare('UPDATE users SET reset_token = ? WHERE email = ?').run(token, email);
  if (changes) await sendMail(email, 'Reset your password', `Your reset code: ${token}`);
  res.status(204).end();
});

authRouter.post('/reset', limiter, async (req, res) => {
  const { token, password } = req.body;
  const user = db.prepare('SELECT id FROM users WHERE reset_token = ?').get(String(token));
  if (!user || typeof password !== 'string' || password.length < 10) {
    return res.status(400).json({ error: 'Invalid token or password' });
  }
  const hash = await bcrypt.hash(password, 12);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, user.id);
  res.status(204).end();
});
