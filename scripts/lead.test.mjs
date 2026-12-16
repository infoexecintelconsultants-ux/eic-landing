// Saves real enquiries through the API route into an in-memory Postgres. Run: npm test
import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';

const pg = new PGlite();
const server = new PGLiteSocketServer({ db: pg, port: 5599, host: '127.0.0.1', maxConnections: 5 });
process.env.DATABASE_URL = 'postgres://postgres:postgres@127.0.0.1:5599/postgres';
const { POST } = await import('../app/api/lead/route.ts');
const { pool } = await import('../lib/db.ts');
const schema = readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8');

before(async () => { await server.start(); });
beforeEach(async () => { await pg.exec('drop table if exists leads'); await pg.exec(schema); });
after(async () => { await pool.end(); await server.stop(); await pg.close(); });

const good = {
  submission_id: '0b7c9f0e-5d7e-4c7e-9d1a-2f6f0a1b2c3d', name: 'Asha Rao', email: 'asha@example.com', company: 'Rao Textiles',
  industry: 'Textiles', size: '11 to 50 people', challenge: 'Orders are tracked by hand.', source_page: '/v2?utm_source=linkedin',
};
const send = (fields, accept = 'application/json') => {
  const body = new FormData();
  for (const [k, v] of Object.entries(fields)) if (v !== undefined) body.set(k, v);
  return POST(new Request('http://localhost/api/lead', { method: 'POST', body, headers: { Accept: accept } }));
};
const rows = async () => (await pg.query('select * from leads order by ref')).rows;

test('a valid enquiry is stored with everything the visitor typed', async () => {
  const res = await send(good);
  assert.equal(res.status, 201);
  assert.deepEqual(await res.json(), { ref: 1001 });
  const [row, ...rest] = await rows();
  assert.equal(rest.length, 0);
  for (const [k, v] of Object.entries(good)) assert.equal(row[k], v, k);
  assert.equal(row.spam_status, 'clean');
  assert.ok(row.notice_version);
  assert.ok(row.created_at);
});

test('optional fields can be left empty', async () => {
  const res = await send({ ...good, industry: '', size: undefined, challenge: '  ' });
  assert.equal(res.status, 201);
  const [row] = await rows();
  assert.deepEqual([row.industry, row.size, row.challenge], [null, null, null]);
});

test('sending the same submission again stores one row and returns the same reference', async () => {
  await send(good);
  const res = await send(good);
  assert.equal(res.status, 201);
  assert.deepEqual(await res.json(), { ref: 1001 });
  assert.equal((await rows()).length, 1);
});

test('two sends at the same moment store one row', async () => {
  const both = await Promise.all([send(good), send(good)]);
  assert.deepEqual(both.map((r) => r.status), [201, 201]);
  assert.equal((await rows()).length, 1);
});

for (const [why, change] of [
  ['no name', { name: '   ' }], ['no company', { company: '' }], ['no email', { email: undefined }],
  ['an email without a domain ending', { email: 'asha@example' }], ['two lines in the email', { email: 'a@b.com\nbcc:c@d.com' }],
  ['a size that is not on the list', { size: '9 people' }], ['a name of 201 letters', { name: 'a'.repeat(201) }],
  ['a challenge of 5001 letters', { challenge: 'a'.repeat(5001) }], ['a malformed submission id', { submission_id: 'x' }],
]) {
  test(`${why} is refused with a reason and not stored`, async () => {
    const res = await send({ ...good, ...change });
    assert.equal(res.status, 400);
    assert.ok((await res.json()).error);
    assert.equal((await rows()).length, 0);
  });
}

test('a body that is not a form is refused', async () => {
  const res = await POST(new Request('http://localhost/api/lead', { method: 'POST', body: '{"name":1}', headers: { 'content-type': 'application/json' } }));
  assert.equal(res.status, 400);
});

test('a filled trap field is stored and flagged, not lost', async () => {
  const res = await send({ ...good, leave_empty: 'http://spam.example' });
  assert.equal(res.status, 201);
  assert.equal((await rows())[0].spam_status, 'suspected_spam');
});

test('a line break inside the challenge is kept', async () => {
  await send({ ...good, challenge: 'One\r\nTwo' });
  assert.equal((await rows())[0].challenge, 'One\nTwo');
});

test('a database fault never looks like success', async (t) => {
  const log = t.mock.method(console, 'error', () => {});
  await pg.exec('drop table leads');
  const res = await send(good);
  assert.equal(res.status, 503);
  assert.ok((await res.json()).error);
  assert.ok(log.mock.callCount() > 0, 'the fault is logged');
  assert.doesNotMatch(JSON.stringify(log.mock.calls.map((c) => c.arguments.map(String))), /asha@example/, 'without personal data');
});

test('a brief database fault is retried', async (t) => {
  t.mock.method(console, 'error', () => {});
  await pg.exec('alter table leads rename to leads_away');
  const pending = send(good);
  await new Promise((r) => setTimeout(r, 150));
  await pg.exec('alter table leads_away rename to leads');
  assert.equal((await pending).status, 201);
});

test('without scripts the visitor still gets a readable page', async () => {
  const { submission_id, ...noId } = good;
  const res = await send(noId, 'text/html');
  assert.equal(res.status, 201);
  assert.match(res.headers.get('content-type'), /text\/html/);
  assert.match(await res.text(), /1001/);
  assert.equal((await rows()).length, 1);
});
