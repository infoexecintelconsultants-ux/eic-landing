// The bot check: it may stop an email to the visitor, never the lead. Run: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { good, post, rows } from './test-db.mjs';

const { POST: lead } = await import('../app/api/lead/route.ts');
const { GET: cron } = await import('../app/api/cron/route.ts');

// lib/plain-fetch.ts keeps the fetch it finds when it loads; the bot check replaces window.fetch later
let plain = () => { throw new Error('not expected'); };
const realFetch = globalThis.fetch;
globalThis.fetch = (...a) => plain(...a);
let visit = 0; // a fresh module for each test, as in a fresh page
const page = async () => (await import(`../lib/send-lead.ts?${++visit}`)).sendLead;
await import('../lib/plain-fetch.ts');
globalThis.fetch = realFetch;

// On Vercel the platform gives each request a context; this stands in for it, and `verdict` for Vercel's answer.
function onVercel(t, verdict) {
  const CONTEXT = Symbol.for('@vercel/request-context');
  Object.assign(process.env, { NODE_ENV: 'production', EMAIL_FROM: 'EIC <hello@notify.example.in>', LEAD_ALERT_TO: 'team@example.in', CHAT_WEBHOOK_URL: 'https://chat.example/hook' });
  globalThis[CONTEXT] = { get: () => ({ headers: { 'x-vercel-oidc-token': 'token', 'x-is-human': '{}' }, url: 'http://localhost/api/lead', mutateResponseHeadersBeforeFlush() {}, waitUntil() {} }) };
  t.after(() => { delete process.env.NODE_ENV; delete globalThis[CONTEXT]; });
  const chat = [];
  t.mock.method(console, 'error', () => {});
  t.mock.method(console, 'warn', () => {});
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (String(url).startsWith('https://api.vercel.com/')) return verdict();
    chat.push(JSON.parse(init.body).text);
    return new Response('ok');
  });
  return chat;
}
const saved = async () => ({ status: (await rows('select spam_status from leads'))[0]?.spam_status, emails: (await rows('select kind, text from emails order by id')) });

test('a person gets a confirmation', async (t) => {
  onVercel(t, () => Response.json({ isBot: false }));
  assert.deepEqual(await (await post(lead, good)).json(), { ref: 1001, emailed: true });
  const { status, emails } = await saved();
  assert.equal(status, 'clean');
  assert.deepEqual(emails.map((e) => e.kind), ['alert', 'confirmation']);
});

for (const [why, verdict] of [
  ['a bot', () => Response.json({ isBot: true })],
  ['a check that is down', () => { throw new TypeError('fetch failed'); }],
  ['a check that answers nonsense', () => new Response('<html>')],
]) {
  test(`${why}: the lead is kept, the team is told, the address is not written to`, async (t) => {
    const chat = onVercel(t, verdict);
    const res = await post(lead, good);
    assert.equal(res.status, 201);
    assert.deepEqual(await res.json(), { ref: 1001, emailed: false });
    const { status, emails } = await saved();
    assert.equal(status, 'unverified');
    assert.deepEqual(emails.map((e) => e.kind), ['alert']);
    assert.match(emails[0].text, /no confirmation/i);
    await new Promise((r) => setTimeout(r, 30));
    assert.deepEqual(chat, ['New enquiry #1001']);
  });
}

test('a check that hangs delays the lead by three seconds at most', async (t) => {
  onVercel(t, () => new Promise(() => {}));
  const start = Date.now();
  assert.equal((await post(lead, good)).status, 201);
  assert.ok(Date.now() - start < 4500, `${Date.now() - start} ms`);
  assert.equal((await saved()).status, 'unverified');
});

test('a filled trap still counts as spam', async (t) => {
  onVercel(t, () => Response.json({ isBot: true }));
  await post(lead, { ...good, leave_empty: 'x' });
  const { status, emails } = await saved();
  assert.deepEqual([status, emails.length], ['suspected_spam', 0]);
});

test('the summary counts unverified leads apart from spam', async (t) => {
  const chat = onVercel(t, () => Response.json({ isBot: true }));
  await post(lead, good);
  await new Promise((r) => setTimeout(r, 30));
  process.env.CRON_SECRET = 'a-long-test-secret';
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2026, 11, 17, 3, 30) });
  await cron(new Request('http://localhost/api/cron', { headers: { authorization: 'Bearer a-long-test-secret' } }));
  const summary = chat.at(-1);
  assert.match(summary, /did not pass the bot check: #1001/i);
  assert.doesNotMatch(summary, /suspected spam/i);
});

// --- in the browser ---
const answer = () => Response.json({ ref: 1001, emailed: false }, { status: 201 });
function inBrowser(t, wrapped) {
  globalThis.location = { pathname: '/', search: '' };
  t.after(() => { delete globalThis.location; });
  t.mock.method(globalThis, 'fetch', wrapped);
}

test('the form sends once when the bot check works', async (t) => {
  inBrowser(t, async () => answer());
  plain = () => assert.fail('sent twice');
  const sendLead = await page();
  assert.deepEqual(await sendLead(new FormData()), { kind: 'sent', ref: 1001, emailed: false });
});

test('a blocked bot check does not block the form', async (t) => {
  inBrowser(t, async () => { throw new Event('error'); });
  plain = async () => answer();
  const sendLead = await page();
  assert.equal((await sendLead(new FormData())).kind, 'sent');
  // once blocked it hangs on every later send, so it is not asked again
  fetch.mock.mockImplementation(() => assert.fail('asked again'));
  const start = Date.now();
  assert.equal((await sendLead(new FormData())).kind, 'sent');
  assert.equal(fetch.mock.callCount(), 1);
  assert.ok(Date.now() - start < 1000);
});

test('a lost connection does not switch the bot check off', async (t) => {
  inBrowser(t, async () => { throw new TypeError('offline'); });
  plain = async () => { throw new TypeError('offline'); };
  const sendLead = await page();
  await sendLead(new FormData());
  fetch.mock.mockImplementation(async () => answer());
  assert.equal((await sendLead(new FormData())).kind, 'sent');
});

test('a bot check that hangs does not hang the form', async (t) => {
  inBrowser(t, () => new Promise(() => {}));
  plain = async () => answer();
  const sendLead = await page();
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const sending = sendLead(new FormData());
  t.mock.timers.tick(6000);
  assert.equal((await sending).kind, 'sent');
});

test('no connection is still reported', async (t) => {
  inBrowser(t, async () => { throw new TypeError('offline'); });
  plain = async () => { throw new TypeError('offline'); };
  const { kind, why } = await (await page())(new FormData());
  assert.equal(kind, 'failed');
  assert.match(why, /connection/);
});
