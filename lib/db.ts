import { attachDatabasePool } from '@vercel/functions';
import { Pool } from 'pg';

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 2,
  idleTimeoutMillis: 5000,
  // three tries must fit inside the 15 s the form waits
  connectionTimeoutMillis: 3500,
  query_timeout: 3500,
});
// without a listener, a dropped idle connection would crash the function
pool.on('error', (e) => console.error('database: idle connection lost:', e.message));
attachDatabasePool(pool);
