import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { Pool } from 'pg';

async function migrate() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  });

  const migrationsDir = path.resolve(__dirname, '../../../../database/migrations');
  const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();

  // Create migrations bookkeeping table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id SERIAL PRIMARY KEY,
      filename TEXT UNIQUE NOT NULL,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  const applied = new Set(
    (await pool.query('SELECT filename FROM schema_migrations')).rows.map((r: { filename: string }) => r.filename)
  );

  for (const file of files) {
    if (applied.has(file)) {
      console.log(`✔ Already applied: ${file}`);
      continue;
    }
    console.log(`→ Applying: ${file}`);
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (filename) VALUES ($1)', [file]);
      await client.query('COMMIT');
      console.log(`✅ Applied: ${file}`);
    } catch (err) {
      await client.query('ROLLBACK');
      console.error(`❌ Failed: ${file}`, err);
      throw err;
    } finally {
      client.release();
    }
  }

  await pool.end();
  console.log('🎉 All migrations applied');
}

migrate().catch((err) => {
  console.error(err);
  process.exit(1);
});
