import fs from 'fs';
import path from 'path';
import type { Pool } from 'pg';

async function tableExists(pool: Pool, tableName: string): Promise<boolean> {
  const result = await pool.query(`SELECT to_regclass($1) AS table_name`, [`public.${tableName}`]);
  return !!result.rows[0]?.table_name;
}

export async function bootstrapDatabase(pool: Pool): Promise<void> {
  const hasUniversities = await tableExists(pool, 'universities');
  const hasCourses = await tableExists(pool, 'courses');

  console.log(`[Bootstrap] Checking tables: universities=${hasUniversities}, courses=${hasCourses}`);

  if (hasUniversities && hasCourses) {
    console.log('[Bootstrap] All required tables exist, skipping migration');
    return;
  }

  // Try multiple possible paths for database directory
  let migrationsDir = path.resolve(process.cwd(), '../../database/migrations');
  let seedsDir = path.resolve(process.cwd(), '../../database/seeds');

  if (!fs.existsSync(migrationsDir)) {
    // Fallback: try from /app root
    migrationsDir = path.resolve('/app/database/migrations');
    seedsDir = path.resolve('/app/database/seeds');
  }

  if (!fs.existsSync(migrationsDir)) {
    throw new Error(`[Bootstrap] Migrations directory not found at ${migrationsDir} or ${path.resolve(process.cwd(), '../../database/migrations')}`);
  }

  console.log(`[Bootstrap] Using migrations dir: ${migrationsDir}`);
  console.log(`[Bootstrap] Using seeds dir: ${seedsDir}`);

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

  const migrationFiles = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();
  console.log(`[Bootstrap] Found ${migrationFiles.length} migration files: ${migrationFiles.join(', ')}`);

  for (const file of migrationFiles) {
    if (applied.has(file)) {
      console.log(`[Bootstrap] Skipping already-applied migration: ${file}`);
      continue;
    }

    console.log(`[Bootstrap] Applying migration: ${file}`);
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (filename) VALUES ($1)', [file]);
      await client.query('COMMIT');
      console.log(`[Bootstrap] ✅ Successfully applied: ${file}`);
    } catch (err) {
      await client.query('ROLLBACK');
      console.error(`[Bootstrap] ❌ Failed to apply ${file}:`, err instanceof Error ? err.message : String(err));
      throw err;
    } finally {
      client.release();
    }
  }

  if (fs.existsSync(seedsDir)) {
    const seedFiles = fs.readdirSync(seedsDir).filter((f) => f.endsWith('.sql')).sort();
    console.log(`[Bootstrap] Found ${seedFiles.length} seed files: ${seedFiles.join(', ')}`);
    for (const file of seedFiles) {
      console.log(`[Bootstrap] Applying seed: ${file}`);
      const sql = fs.readFileSync(path.join(seedsDir, file), 'utf8');
      try {
        await pool.query(sql);
        console.log(`[Bootstrap] ✅ Successfully seeded: ${file}`);
      } catch (err) {
        console.error(`[Bootstrap] ⚠️  Seed ${file} failed (continuing):`, err instanceof Error ? err.message : String(err));
      }
    }
  }

  console.log('[Bootstrap] ✅ Database bootstrap complete');
}
