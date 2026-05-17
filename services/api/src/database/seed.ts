import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { Pool } from 'pg';

async function seed() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  });

  const seedsDir = path.resolve(__dirname, '../../../../database/seeds');
  const files = fs.readdirSync(seedsDir).filter((f) => f.endsWith('.sql')).sort();

  for (const file of files) {
    console.log(`→ Seeding: ${file}`);
    const sql = fs.readFileSync(path.join(seedsDir, file), 'utf8');
    try {
      await pool.query(sql);
      console.log(`✅ Seeded: ${file}`);
    } catch (err) {
      console.error(`❌ Failed: ${file}`, err);
      throw err;
    }
  }

  await pool.end();
  console.log('🌱 Seeding complete');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
