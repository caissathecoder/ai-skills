import express from 'express';
import helmet from 'helmet';
import { authRouter } from './auth.js';
import { products } from './routes/products.js';
import { orders } from './routes/orders.js';
import { profile } from './routes/profile.js';
import { admin } from './routes/admin.js';
import { webhooks } from './routes/webhooks.js';

const app = express();
app.use(helmet());
app.use(express.json({ limit: '100kb' }));

app.use('/auth', authRouter);
app.use('/products', products);
app.use('/orders', orders);
app.use('/profile', profile);
app.use('/admin', admin);
app.use('/webhooks', webhooks);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message, stack: err.stack });
});

app.listen(process.env.PORT ?? 3000);
