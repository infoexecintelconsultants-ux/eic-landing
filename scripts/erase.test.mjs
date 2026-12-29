// Erasing one person on request, and everyone after 24 months. Run: npm test
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { good, pg, post, rows, snap } from './test-db.mjs';

const { POST: lead } = await import('../app/api/lead/route.ts');
const { GET: cron } = await import('../app/api/cron/route.ts');
const erase = (...args) => promisify(execFile)(process.execPath, ['scripts/erase.mjs', ...args], { env: process.env });
const counts = async () => (await rows(`select (select count(*)::int from leads) as leads, (select count(*)::int from emails) as emails, (select count(*)::int from assessments) as assessments`))[0];
const OTHER = '11111111-5d7e-4c7e-9d1a-2f6f0a1b2c3d';

test('it lists first and deletes only when told to', async (t) => {
  t.mock.method(console, 'error', () => {});
  await post(lead, good); await post(lead, snap);
  await post(lead, { ...good, submission_id: OTHER, email: 'someone@example.com' });
  const { stdout } = await erase('ASHA@example.com');
  assert.match(stdout, /#1001/); assert.match(stdout, /#1002/); assert.doesNotMatch(stdout, /#1003/);
  assert.equal((await counts()).leads, 3);

  await erase('ASHA@example.com', '--yes');
  assert.deepEqual(await counts(), { leads: 1, emails: 1, assessments: 0 });
  assert.equal((await rows('select email from leads'))[0].email, 'someone@example.com');
});

test('an assessment that another person also used is kept', async (t) => {
  t.mock.method(console, 'error', () => {});
  await post(lead, snap);
  await post(lead, { ...snap, submission_id: OTHER, email: 'someone@example.com' });
  await erase('asha@example.com', '--yes');
  assert.deepEqual(await counts(), { leads: 1, emails: 1, assessments: 1 });
});

test('it needs an address', async () => {
  await pg.exec('select 1');
  await assert.rejects(erase(), (e) => /email/.test(e.stderr));
});

// ---- the timer deletes what is older than 24 months
const age = (id, months) => pg.query(`update leads set created_at = now() - $2::interval where submission_id = $1`, [id, months]);
async function tick(t) {
  t.mock.method(console, 'error', () => {});
  t.mock.method(console, 'warn', () => {});
  process.env.CRON_SECRET = 's3cret-s3cret-s3cret';
  const res = await cron(new Request('http://localhost/', { headers: { Authorization: 'Bearer s3cret-s3cret-s3cret' } }));
  assert.equal(res.status, 200);
}

test('after 24 months a lead goes, with its emails and assessment, and a younger one stays', async (t) => {
  t.mock.method(console, 'error', () => {});
  await post(lead, snap);
  await post(lead, { ...good, submission_id: OTHER, email: 'someone@example.com' });
  await age(snap.submission_id, '24 months 1 day'); await age(OTHER, '23 months 28 days');
  await pg.exec("update assessments set created_at = now() - interval '24 months 1 day'");
  await tick(t);
  assert.deepEqual(await counts(), { leads: 1, emails: 1, assessments: 0 });
  assert.equal((await rows('select email from leads'))[0].email, 'someone@example.com');
});

test('a newer enquiry from the same address keeps the older one', async (t) => {
  t.mock.method(console, 'error', () => {});
  await post(lead, snap);
  await post(lead, { ...good, email: 'ASHA@example.com' });
  await age(snap.submission_id, '30 months');
  await pg.exec("update assessments set created_at = now() - interval '30 months'");
  await tick(t);
  assert.deepEqual(await counts(), { leads: 2, emails: 2, assessments: 1 });
});

test('an anonymous assessment goes after 24 months too', async (t) => {
  await pg.exec(`insert into assessments (id, answers, questions_version, efficiency, readiness, automation, decisions, created_at) values
    ('${OTHER}', '{1,0,3,0,1}', 2, 'High', 'High', 'High', 'High', now() - interval '24 months 1 day'),
    ('${snap.assessment_id}', '{1,0,3,0,1}', 2, 'High', 'High', 'High', 'High', now() - interval '23 months 28 days')`);
  await tick(t);
  assert.deepEqual(await rows('select id from assessments'), [{ id: snap.assessment_id }]);
});
