import Database from 'better-sqlite3';

export const db = new Database(process.env.DB_PATH ?? 'shop.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY, email TEXT UNIQUE, password_hash TEXT,
    name TEXT, address TEXT, role TEXT DEFAULT 'customer',
    reset_token TEXT, avatar BLOB
  );
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY, name TEXT, price_cents INTEGER, stock INTEGER
  );
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY, user_id INTEGER, product_id INTEGER, quantity INTEGER,
    total_cents INTEGER, address TEXT, status TEXT DEFAULT 'pending'
  );
  CREATE TABLE IF NOT EXISTS coupons (
    code TEXT PRIMARY KEY, percent_off INTEGER, used INTEGER DEFAULT 0
  );
`);
