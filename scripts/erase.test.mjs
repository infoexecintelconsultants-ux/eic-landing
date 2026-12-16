// Erasing one person on request. Run: npm test
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { good, pg, post, rows, snap } from './test-db.mjs';

const { POST: lead } = await import('../app/api/lead/route.ts');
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
