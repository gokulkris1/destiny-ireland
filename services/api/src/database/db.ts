import { Pool } from 'pg';

function resolveSslConfig(): false | { rejectUnauthorized: boolean } {
  const url = process.env.DATABASE_URL ?? '';
  const sslDisabled = /sslmode=disable/i.test(url);
  if (sslDisabled) return false;
  if (process.env.NODE_ENV === 'production') return { rejectUnauthorized: false };
  return false;
}

export const db = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
  ssl: resolveSslConfig(),
});

db.on('error', (err) => {
  console.error('Unexpected DB pool error', err);
});

// Test connection on startup without crashing the service.
db.query('SELECT 1').then(() => {
  console.log('✅ PostgreSQL connected');
}).catch((err) => {
  console.error('❌ PostgreSQL connection failed:', err.message);
});
