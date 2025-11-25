import { TiDBServerlessDialect } from '@tidbcloud/kysely';
import { Kysely } from 'kysely';

const url = process.env.DATABASE_URL;

if (!url) {
  throw new Error('DATABASE_URL is required to connect to TiDB.');
}

const db = new Kysely({
  dialect: new TiDBServerlessDialect({
    url,
  }),
});

export default db;
