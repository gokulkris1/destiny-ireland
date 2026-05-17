import { Pool } from 'pg';

export const db = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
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
