// Saves real enquiries through the API route into an in-memory Postgres. Run: npm test
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { good, pg, post, rows as sql, snap } from './test-db.mjs';

const { POST } = await import('../app/api/lead/route.ts');
const { POST: assess } = await import('../app/api/assessment/route.ts');
const send = (fields, accept) => post(POST, fields, accept);
const rows = () => sql('select * from leads order by ref');

test('a valid enquiry is stored with everything the visitor typed', async () => {
  const res = await send(good);
  assert.equal(res.status, 201);
  assert.deepEqual(await res.json(), { ref: 1001, emailed: false });
  const [row, ...rest] = await rows();
  assert.equal(rest.length, 0);
  for (const [k, v] of Object.entries(good)) assert.equal(row[k], v, k);
  assert.equal(row.spam_status, 'clean');
  assert.ok(row.notice_version);
  assert.ok(row.created_at);
});

test('optional fields can be left empty', async () => {
  const res = await send({ ...good, role: '', interest: undefined, challenge: '  ' });
  assert.equal(res.status, 201);
  const [row] = await rows();
  assert.deepEqual([row.role, row.interest, row.challenge], [null, null, null]);
});

test('sending the same submission again stores one row and returns the same reference', async () => {
  await send(good);
  const res = await send(good);
  assert.equal(res.status, 201);
  assert.deepEqual(await res.json(), { ref: 1001, emailed: false });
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
  ['an interest that is not on the list', { interest: 'Anything else' }], ['a role of 201 letters', { role: 'a'.repeat(201) }], ['a name of 201 letters', { name: 'a'.repeat(201) }],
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

test('a form sent from an older page is stored', async () => {
  const res = await send({ ...good, role: undefined, interest: undefined, challenge: undefined, industry: 'Textiles', size: '11 to 50 people' });
  assert.equal(res.status, 201);
  const [row] = await rows();
  assert.deepEqual([row.name, row.company, row.role, row.interest], [good.name, good.company, null, null]);
});

test('an older database gains the new columns and keeps its leads', async () => {
  await pg.exec('alter table leads drop column if exists role, drop column if exists interest');
  await pg.exec(`insert into leads (submission_id, kind, name, email, company, industry, notice_version)
    values ('${good.submission_id}', 'enquiry', 'Old lead', 'old@example.com', 'Old Co', 'Textiles', '2026-12-16')`);
  await pg.exec(readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8'));
  const [row] = await rows();
  assert.deepEqual([row.name, row.industry, row.role, row.interest], ['Old lead', 'Textiles', null, null]);
});

// The table as the live site made it (origin/main, db/schema.sql). `create table if not exists` leaves it as it is.
const liveSchema = `create table leads (
  ref integer generated always as identity (start with 1001) primary key, submission_id uuid not null unique,
  name text not null, email text not null, company text not null, industry text, size text, challenge text, source_page text,
  notice_version text not null, spam_status text not null default 'clean' check (spam_status in ('clean', 'suspected_spam')),
  created_at timestamptz not null default now())`;
const liveInsert = (id) => `insert into leads (submission_id, name, email, company, industry, notice_version)
  values ('${id}', 'Live lead', 'live@example.com', 'Live Co', 'Textiles', '2026-12-16')`;

test('the live database takes new enquiries and assessments after db:setup, and keeps its leads', async () => {
  const schema = readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8');
  await pg.exec(`drop schema public cascade; create schema public; ${liveSchema}`);
  await pg.exec(liveInsert('11111111-1111-4111-8111-111111111111'));
  await pg.exec(schema);
  await pg.exec(schema); // safe to run again
  await pg.exec(liveInsert('22222222-2222-4222-8222-222222222222')); // the old code, still live until the merge
  assert.equal((await send(good)).status, 201);
  assert.equal((await send(snap)).status, 201);
  await pg.exec("update leads set spam_status = 'unverified' where name = 'Live lead'");
  assert.deepEqual((await rows()).map((r) => [r.kind, r.name]),
    [['enquiry', 'Live lead'], ['enquiry', 'Live lead'], ['enquiry', good.name], ['assessment', null]]);
});

test('a database fault never looks like success', async (t) => {
  const log = t.mock.method(console, 'error', () => {});
  await pg.exec('drop table leads cascade');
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

test('the emailed assessment is stored with levels worked out by the server', async () => {
  const res = await send(snap);
  assert.equal(res.status, 201);
  const [lead] = await rows();
  assert.deepEqual([lead.kind, lead.email, lead.name, lead.assessment_id], ['assessment', snap.email, null, snap.assessment_id]);
  const [a] = await sql('select * from assessments');
  assert.deepEqual([a.answers, a.questions_version], [[1, 0, 3, 0, 1], 2]);
  assert.deepEqual([a.efficiency, a.readiness, a.automation, a.decisions], ['Needs improvement', 'Moderate', 'High', 'Developing']);
});

test('an assessment completed first and emailed later stays one assessment', async () => {
  assert.equal((await post(assess, snap)).status, 204);
  assert.equal((await rows()).length, 0);
  const [a] = await sql('select * from assessments');
  assert.ok(!JSON.stringify(a).includes('@'), 'the anonymous row holds no address');
  await send(snap);
  assert.equal((await sql('select * from assessments')).length, 1);
});

for (const answers of ['', '0,1,2', '0,1,2,3,4', 'a,b,c,d,e', '0,0,0,0,1.5', undefined]) {
  test(`assessment answers "${answers}" are refused`, async () => {
    assert.equal((await send({ ...snap, answers })).status, 400);
    assert.equal((await post(assess, { ...snap, answers })).status, 400);
    assert.equal((await sql('select * from assessments')).length, 0);
  });
}

test('answers from an older set of questions are never scored as the new ones', async () => {
  const old = { assessment_id: snap.assessment_id, answers: '0,2,2,1,0' };
  assert.equal((await post(assess, old)).status, 400);
  assert.equal((await send({ ...snap, ...old, questions_version: undefined })).status, 400);
  assert.equal((await send({ ...good, ...old })).status, 201);
  assert.equal((await rows())[0].assessment_id, null);
  assert.equal((await sql('select * from assessments')).length, 0);
});

test('an enquiry sent with a snapshot is linked to it', async () => {
  await send({ ...good, assessment_id: snap.assessment_id, answers: snap.answers, questions_version: '2' });
  assert.equal((await rows())[0].assessment_id, snap.assessment_id);
});

test('broken snapshot data never blocks an enquiry', async () => {
  const res = await send({ ...good, assessment_id: 'x', answers: '9' });
  assert.equal(res.status, 201);
  assert.equal((await rows())[0].assessment_id, null);
});
