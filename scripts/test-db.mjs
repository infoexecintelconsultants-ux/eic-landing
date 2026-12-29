// An in-memory Postgres for the tests, with the real tables. Import it before anything that uses lib/db.ts.
import { after, before, beforeEach } from 'node:test';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

const port = await new Promise((r) => { const s = createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => r(port)); }); });
export const pg = new PGlite();
const server = new PGLiteSocketServer({ db: pg, port, host: '127.0.0.1', maxConnections: 5 });
process.env.DATABASE_URL = `postgres://postgres:postgres@127.0.0.1:${port}/postgres`;
const { pool } = await import('../lib/db.ts');
const schema = readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8');

before(() => server.start());
beforeEach(async () => {
  for (const k of ['RESEND_API_KEY', 'RESEND_WEBHOOK_SECRET', 'EMAIL_FROM', 'LEAD_ALERT_TO', 'CHAT_WEBHOOK_URL', 'CHAT_ID', 'CRON_SECRET', 'HEARTBEAT_URL']) delete process.env[k];
  await pg.exec(`drop schema public cascade; create schema public; ${schema}`);
});
after(async () => { await pool.end(); await server.stop(); await pg.close(); });

export const rows = async (sql, params) => (await pg.query(sql, params)).rows;

export const good = {
  submission_id: '0b7c9f0e-5d7e-4c7e-9d1a-2f6f0a1b2c3d', name: 'Asha Rao', email: 'asha@example.com', company: 'Rao Textiles',
  role: 'Operations head', interest: 'Not sure yet', challenge: 'Orders are tracked by hand.', source_page: '/v2?utm_source=linkedin',
};
export const snap = {
  kind: 'assessment', submission_id: 'b1c2d3e4-5d7e-4c7e-9d1a-2f6f0a1b2c3d', email: 'asha@example.com',
  assessment_id: 'a5c9f0e1-5d7e-4c7e-9d1a-2f6f0a1b2c3d', answers: '1,0,3,0,1', questions_version: '2', source_page: '/',
};
export const post = (handler, fields, accept = 'application/json') => {
  const body = new FormData();
  for (const [k, v] of Object.entries(fields)) if (v !== undefined) body.set(k, v);
  return handler(new Request('http://localhost/', { method: 'POST', body, headers: { Accept: accept } }));
};
