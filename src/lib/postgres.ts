import type { Order, Product } from "./types";

let pgPoolPromise: Promise<import("pg").Pool | null> | null = null;
let pgInitDone = false;

export function isPostgresConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

async function getPgPool(): Promise<import("pg").Pool | null> {
  if (!process.env.DATABASE_URL) return null;
  if (!pgPoolPromise) {
    pgPoolPromise = (async () => {
      const { Pool } = await import("pg");
      const pool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl:
          process.env.DATABASE_URL?.includes("localhost") ||
          process.env.DATABASE_URL?.includes("127.0.0.1")
            ? false
            : { rejectUnauthorized: process.env.PG_ALLOW_SELF_SIGNED !== "1" },
      });
      return pool;
    })();
  }
  const pool = await pgPoolPromise;
  if (pool && !pgInitDone) {
    pgInitDone = true;
    await pool.query(`
      CREATE TABLE IF NOT EXISTS alqasmi_orders_cloud (
        order_number TEXT PRIMARY KEY,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS alqasmi_products_cloud (
        sku TEXT PRIMARY KEY,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
  }
  return pool;
}

export async function syncOrderToCloudPostgres(order: Order): Promise<void> {
  try {
    const pool = await getPgPool();
    if (!pool) return;
    await pool.query(
      `INSERT INTO alqasmi_orders_cloud (order_number, payload, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (order_number)
       DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
      [order.order_number, JSON.stringify(order)]
    );
  } catch (err) {
    console.error("Postgres order mirror error:", err);
  }
}

export async function syncProductToCloudPostgres(product: Product): Promise<void> {
  try {
    const pool = await getPgPool();
    if (!pool) return;
    await pool.query(
      `INSERT INTO alqasmi_products_cloud (sku, payload, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (sku)
       DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()`,
      [product.sku, JSON.stringify(product)]
    );
  } catch (err) {
    console.error("Postgres product mirror error:", err);
  }
}

export async function fetchCloudOrders(): Promise<Order[]> {
  try {
    const pool = await getPgPool();
    if (!pool) return [];
    const res = await pool.query(
      `SELECT payload FROM alqasmi_orders_cloud ORDER BY updated_at DESC`
    );
    return res.rows.map((r: { payload: Order }) => r.payload);
  } catch (err) {
    console.error("Postgres read orders error:", err);
    return [];
  }
}
