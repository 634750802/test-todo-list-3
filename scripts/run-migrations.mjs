import fs from 'node:fs/promises';
import path from 'node:path';
import { connect } from '@tidbcloud/serverless';

const loadEnv = async () => {
  if (process.env.DATABASE_URL) return;

  const envPath = path.join(process.cwd(), '.env.local');
  try {
    const raw = await fs.readFile(envPath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      if (!line || line.trim().startsWith('#') || !line.includes('=')) continue;
      const [key, ...rest] = line.split('=');
      const value = rest.join('=');
      if (!process.env[key] && value) {
        process.env[key] = value;
      }
    }
  } catch {
    console.warn('No .env.local found and DATABASE_URL not set; migrations may fail.');
  }
};

const ensureMigrationsTable = async (conn) => {
  await conn.execute(
    `
    CREATE TABLE IF NOT EXISTS migrations (
      id VARCHAR(255) NOT NULL PRIMARY KEY,
      executed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `
  );
};

const runMigrations = async () => {
  await loadEnv();
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not set; cannot run migrations.');
  }

  const migrationsDir = path.join(process.cwd(), 'migrations');
  const files = (await fs.readdir(migrationsDir)).filter((file) =>
    file.endsWith('.sql')
  );
  files.sort();

  if (files.length === 0) {
    console.log('No migration files found.');
    return;
  }

  const conn = connect({ url: databaseUrl });
  await ensureMigrationsTable(conn);

  const executedRows = await conn.execute('SELECT id FROM migrations');
  const executed = new Set(executedRows.rows?.map((row) => row.id) ?? []);

  for (const file of files) {
    if (executed.has(file)) {
      console.log(`Skipping ${file} (already executed)`);
      continue;
    }

    const sql = await fs.readFile(path.join(migrationsDir, file), 'utf8');
    const statements = sql
      .split(';')
      .map((part) => part.trim())
      .filter(Boolean);

    console.log(`Running migration ${file}...`);

    for (const statement of statements) {
      await conn.execute(statement);
    }

    await conn.execute('INSERT INTO migrations (id) VALUES (?)', [file]);
    console.log(`Completed ${file}`);
  }
};

runMigrations().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
