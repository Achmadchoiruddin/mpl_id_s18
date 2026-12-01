import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config({ path: ['.env.local', '.env'] });

const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT || 5432),
  database: process.env.PGDATABASE || 'mpl_id_s18',
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('connect', () => {
  console.log('Terhubung ke database PostgreSQL.');
});

pool.on('error', (err) => {
  console.error('Kesalahan idle client PostgreSQL:', err);
});

export async function query(text, params) {
  const start = Date.now();
  try {
    const result = await pool.query(text, params);
    const duration = Date.now() - start;
    if (duration > 500) {
      console.log(`Query lambat (${duration}ms): ${text.substring(0, 200)}`);
    }
    return result;
  } catch (error) {
    console.error('Kesalahan query PostgreSQL:', error.message);
    throw error;
  }
}

export async function getClient() {
  return pool.connect();
}

export async function closePool() {
  await pool.end();
}

export default pool;