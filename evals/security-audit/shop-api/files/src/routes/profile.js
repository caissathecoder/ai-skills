import { Router } from 'express';
import _ from 'lodash';
import { db } from '../db.js';
import { requireAuth } from '../auth.js';

export const profile = Router();
profile.use(requireAuth);

const get = (id) => db.prepare('SELECT id, email, name, address, role FROM users WHERE id = ?').get(id);

profile.get('/', (req, res) => res.json(get(req.user.id)));

profile.patch('/', (req, res) => {
  const next = _.merge(get(req.user.id), req.body);
  db.prepare('UPDATE users SET email = ?, name = ?, address = ?, role = ? WHERE id = ?')
    .run(next.email, next.name, next.address, next.role, req.user.id);
  res.json(get(req.user.id));
});

profile.post('/avatar', async (req, res, next) => {
  try {
    const image = await fetch(String(req.body.url));
    const bytes = Buffer.from(await image.arrayBuffer());
    db.prepare('UPDATE users SET avatar = ? WHERE id = ?').run(bytes, req.user.id);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

profile.get('/avatar', (req, res) => {
  const { avatar } = db.prepare('SELECT avatar FROM users WHERE id = ?').get(req.user.id);
  res.type('image/png').send(avatar);
});
