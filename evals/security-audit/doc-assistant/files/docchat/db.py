import psycopg2
import psycopg2.extras

from . import config


def query(sql, params=()):
    with psycopg2.connect(config.DATABASE_URL) as conn:
        with conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor) as cur:
            cur.execute(sql, params)
            return cur.fetchall() if cur.description else []
