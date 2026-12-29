// The outbox: what is queued with a lead, how it is sent, and what happens when sending fails. Run: npm test
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { test } from 'node:test';
import { good, pg, post, rows, snap } from './test-db.mjs';

const { POST: lead } = await import('../app/api/lead/route.ts');
const { POST: hook } = await import('../app/api/resend/route.ts');
const { GET: cron } = await import('../app/api/cron/route.ts');
const { sendDue } = await import('../lib/outbox.ts');

const emails = () => rows("select * from emails order by kind = 'confirmation', id");
const live = () => Object.assign(process.env, { RESEND_API_KEY: 're_test', EMAIL_FROM: 'EIC <hello@notify.example.in>', LEAD_ALERT_TO: 'team@example.in', CHAT_WEBHOOK_URL: 'https://chat.example/hook' });
const due = () => pg.exec("update emails set next_attempt_at = now() where status = 'pending'");

// stands in for the network: records every call and answers for Resend
function network(t, answer = () => Response.json({ id: `re_${Math.random()}` })) {
  const sent = [], chat = [], other = [];
  t.mock.method(console, 'error', () => {});
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (String(url).startsWith('https://api.resend.com/')) {
      const mail = { ...JSON.parse(init.body), key: init.headers['Idempotency-Key'] };
      sent.push(mail);
      return answer(mail, sent.length);
    }
    if (String(url).startsWith('https://chat.example/')) chat.push(JSON.parse(init.body).text); else other.push(String(url));
    return new Response('ok');
  });
  return { sent, chat, other };
}
// queue with sending switched off, then switch it on
async function queued(fields = good) {
  live(); delete process.env.RESEND_API_KEY; const url = process.env.CHAT_WEBHOOK_URL; delete process.env.CHAT_WEBHOOK_URL;
  const res = await post(lead, fields);
  await new Promise((r) => setTimeout(r, 30));
  process.env.RESEND_API_KEY = 're_test'; process.env.CHAT_WEBHOOK_URL = url;
  return res.json();
}
const refuse = (status, name) => () => Response.json({ name, message: name }, { status });

test('an enquiry queues an alert to the team and a confirmation to the visitor', async (t) => {
  const { sent } = network(t);
  assert.deepEqual(await queued(), { ref: 1001, emailed: true });
  await sendDue();
  const [alert, confirmation] = sent;
  assert.equal(sent.length, 2);
  assert.deepEqual(alert.to, ['team@example.in']);
  assert.equal(alert.reply_to, good.email);
  assert.equal(alert.subject, 'New enquiry: Asha Rao, Rao Textiles [#1001]');
  for (const v of [good.name, good.email, good.company, good.role, good.interest, good.challenge, good.source_page]) assert.ok(alert.text.includes(v) && alert.html.includes(v), v);
  assert.deepEqual(confirmation.to, [good.email]);
  assert.match(confirmation.text, /1001/);
  assert.deepEqual((await emails()).map((e) => e.status), ['sent', 'sent']);
});

test('the confirmation repeats nothing the visitor typed', async (t) => {
  const { sent } = network(t);
  const spam = 'BUY-NOW-http-spam';
  await queued({ ...good, name: spam, company: spam, role: spam, challenge: spam });
  await sendDue();
  assert.ok(sent[0].text.includes(spam));
  assert.doesNotMatch(JSON.stringify(sent[1]), /BUY-NOW|Not sure yet/);
});

test('typed HTML arrives in the alert as plain text', async (t) => {
  const { sent } = network(t);
  await queued({ ...good, name: '<b>x</b>', challenge: '<img src=x onerror=alert(1)> & "q"\nline two' });
  await sendDue();
  assert.doesNotMatch(sent[0].html, /<img|<b>x/);
  assert.match(sent[0].html, /&lt;img src=x/);
});

test('the snapshot email shows the four levels and the answers in our own words', async (t) => {
  const { sent } = network(t);
  await queued(snap);
  await sendDue();
  const mail = sent.find((m) => m.to[0] === snap.email);
  for (const v of ['Operational efficiency', 'Needs improvement', 'Developing', 'High', 'Moderate', 'Almost all of it', 'not a guaranteed return',
    'Start with one repeated task', 'Choose one task your team repeats every day and note how long it takes.',
    'Map one manual process from start to end before choosing a tool.', 'Decide how you will measure the improvement before you build anything.']) assert.ok(mail.text.includes(v) && mail.html.includes(v), v);
  assert.match(sent.find((m) => m.to[0] === 'team@example.in').subject, /^New assessment: asha@example.com \[#1001\]$/);
});

test('a linked snapshot is in the enquiry alert', async (t) => {
  const { sent } = network(t);
  await queued({ ...good, assessment_id: snap.assessment_id, answers: snap.answers, questions_version: '2' });
  await sendDue();
  assert.match(sent[0].text, /Almost all of it/);
});

test('a suspected spam lead sends nothing', async (t) => {
  const { sent, chat } = network(t);
  live();
  assert.deepEqual(await (await post(lead, { ...good, leave_empty: 'x' })).json(), { ref: 1001, emailed: false });
  await new Promise((r) => setTimeout(r, 50));
  assert.deepEqual([sent.length, chat.length, (await emails()).length], [0, 0, 0]);
});

test('without a verified sender only the team is written to', async (t) => {
  const { sent } = network(t);
  process.env.LEAD_ALERT_TO = 'team@example.in';
  assert.deepEqual(await (await post(lead, good)).json(), { ref: 1001, emailed: false });
  process.env.RESEND_API_KEY = 're_test';
  await sendDue();
  assert.deepEqual(sent.map((m) => [m.from, m.to[0]]), [['EIC <onboarding@resend.dev>', 'team@example.in']]);
});

test('an alert waits when the team address is not set yet', async (t) => {
  const { sent } = network(t);
  await queued(); delete process.env.LEAD_ALERT_TO;
  await sendDue();
  assert.deepEqual(sent.map((m) => m.to[0]), [good.email]);
  process.env.LEAD_ALERT_TO = 'team@example.in'; await due(); await sendDue();
  assert.equal(sent[1].to[0], 'team@example.in');
});

test('posting a lead sends its emails and a chat note without personal data', async (t) => {
  const { sent, chat } = network(t);
  live();
  await post(lead, good);
  for (let i = 0; i < 50 && sent.length < 2; i++) await new Promise((r) => setTimeout(r, 20));
  assert.equal(sent.length, 2);
  assert.deepEqual(chat, ['New enquiry #1001']);
});

test('a repeated submission sends no second set of emails', async (t) => {
  const { sent } = network(t);
  await queued(); await queued();
  await sendDue(); await sendDue();
  assert.equal(sent.length, 2);
});

test('an address gets one confirmation of each kind a day', async (t) => {
  network(t);
  await queued();
  assert.equal((await queued({ ...good, submission_id: crypto.randomUUID(), email: 'ASHA@example.com' })).emailed, false);
  assert.equal((await queued(snap)).emailed, true);
  assert.equal((await emails()).filter((e) => e.kind === 'alert').length, 3);
});

test('two senders at once never send the same email twice', async (t) => {
  const { sent } = network(t);
  await queued();
  await Promise.all([sendDue(), sendDue()]);
  assert.equal(sent.length, 2);
});

test('a provider fault is retried with the same key and content', async (t) => {
  const { sent } = network(t, (m, n) => (n <= 2 ? new Response('', { status: 500 }) : Response.json({ id: 'ok' })));
  await queued();
  await sendDue();
  assert.deepEqual((await emails()).map((e) => [e.status, e.attempts]), [['pending', 1], ['pending', 1]]);
  await sendDue();
  assert.equal(sent.length, 2, 'not before it is due');
  await due(); await sendDue();
  assert.deepEqual(sent[2], sent[0]);
  assert.deepEqual((await emails()).map((e) => e.status), ['sent', 'sent']);
});

test('a connection that drops is retried', async (t) => {
  network(t, (m, n) => { if (n <= 2) throw new TypeError('network'); return Response.json({ id: 'ok' }); });
  await queued(); await sendDue(); await due(); await sendDue();
  assert.deepEqual((await emails()).map((e) => e.status), ['sent', 'sent']);
});

test('after seven tries it is marked failed and a person is told', async (t) => {
  const { sent, chat } = network(t, () => new Response('', { status: 500 }));
  await queued();
  for (let i = 0; i < 9; i++) { await due(); await sendDue(); }
  assert.equal(sent.length, 14);
  assert.deepEqual((await emails()).map((e) => e.status), ['failed', 'failed']);
  assert.ok(chat.some((c) => /#1001/.test(c) && /failed/i.test(c)));
  assert.doesNotMatch(chat.join(), /asha/i);
});

test('an unclear send is not repeated after the key expires', async (t) => {
  const { sent } = network(t, () => new Response('', { status: 500 }));
  await queued(); await sendDue();
  await pg.exec("update emails set unclear_since = now() - interval '23 hours 30 minutes'");
  await due(); await sendDue();
  assert.equal(sent.length, 2);
  assert.deepEqual((await emails()).map((e) => e.status), ['failed', 'failed']);
});

test('a wrong API key warns at once, keeps the emails and sends them when it is fixed', async (t) => {
  let broken = true;
  const { chat } = network(t, () => (broken ? refuse(401, 'invalid_api_key')() : Response.json({ id: 'ok' })));
  await queued();
  for (let i = 0; i < 10; i++) { await due(); await sendDue(); }
  assert.ok(chat.some((c) => /invalid_api_key/.test(c)));
  assert.deepEqual((await emails()).map((e) => e.status), ['pending', 'pending']);
  broken = false; await due(); await sendDue();
  assert.deepEqual((await emails()).map((e) => e.status), ['sent', 'sent']);
});

test('at the daily limit emails wait for the next day', async (t) => {
  const { chat } = network(t, refuse(429, 'daily_quota_exceeded'));
  await queued(); await sendDue();
  for (const e of await emails()) {
    assert.deepEqual([e.status, e.attempts], ['pending', 0]);
    assert.equal(e.next_attempt_at.toISOString().slice(11, 16), '00:05');
    assert.ok(e.next_attempt_at > new Date());
  }
  assert.ok(chat.some((c) => /daily_quota_exceeded/.test(c)));
});

test('an address the provider rejects is failed at once', async (t) => {
  const { sent } = network(t, (m) => (m.to[0] === good.email ? refuse(422, 'validation_error')() : Response.json({ id: 'ok' })));
  await queued(); await sendDue(); await due(); await sendDue();
  assert.equal(sent.length, 2);
  assert.deepEqual((await emails()).map((e) => e.status), ['sent', 'failed']);
});

test('confirmations stop at 40 a day so alerts keep their share', async (t) => {
  const { sent } = network(t);
  await queued();
  await pg.exec("insert into leads (submission_id, kind, email, notice_version) select gen_random_uuid(), 'assessment', 'x', 'x' from generate_series(1, 40)");
  await pg.exec("insert into emails (lead_ref, kind, recipient, subject, html, text, status, sent_at) select ref, 'confirmation', 'x', 'x', 'x', 'x', 'sent', now() from leads where email = 'x'");
  await sendDue();
  assert.deepEqual(sent.map((m) => m.to[0]), ['team@example.in']);
});

// ---- delivery reports
const secret = 'whsec_' + Buffer.from('a-test-secret-of-some-length').toString('base64');
const event = (type, data, { at = Math.floor(Date.now() / 1000), sign = secret } = {}) => {
  const body = JSON.stringify({ type, data });
  const signature = 'v1,' + createHmac('sha256', Buffer.from(sign.slice(6), 'base64')).update(`msg_1.${at}.${body}`).digest('base64');
  return hook(new Request('http://localhost/', { method: 'POST', body, headers: { 'svix-id': 'msg_1', 'svix-timestamp': String(at), 'svix-signature': `v1,bm90IHRoaXM= ${signature}` } }));
};
async function delivered(t) {
  const net = network(t, (m) => Response.json({ id: m.to[0] }));
  await queued(); await sendDue(); process.env.RESEND_WEBHOOK_SECRET = secret;
  const [alert, confirmation] = await emails();
  const of = (e) => ({ email_id: e.provider_id, tags: { outbox: String(e.id) } });
  return { ...net, alert: of(alert), confirmation: of(confirmation) };
}

test('a delivery report is recorded', async (t) => {
  const { confirmation } = await delivered(t);
  assert.equal((await event('email.delivered', confirmation)).status, 200);
  assert.equal((await emails())[1].status, 'delivered');
});

test('a bounced visitor address is recorded, and a late delivered report does not hide it', async (t) => {
  const { confirmation } = await delivered(t);
  await event('email.bounced', confirmation); await event('email.delivered', confirmation);
  assert.equal((await emails())[1].status, 'bounced');
});

test('a bounced team alert warns in chat', async (t) => {
  const { alert, chat } = await delivered(t);
  await event('email.bounced', alert);
  assert.ok(chat.some((c) => /alert/i.test(c) && /#1001/.test(c) && /bounced/.test(c)));
});

test('forged, old and unsigned reports change nothing', async (t) => {
  const { confirmation } = await delivered(t);
  assert.equal((await event('email.bounced', confirmation, { sign: 'whsec_' + Buffer.from('wrong').toString('base64') })).status, 401);
  assert.equal((await event('email.bounced', confirmation, { at: Math.floor(Date.now() / 1000) - 600 })).status, 401);
  assert.equal((await hook(new Request('http://localhost/', { method: 'POST', body: '{}' }))).status, 401);
  delete process.env.RESEND_WEBHOOK_SECRET;
  assert.equal((await event('email.bounced', confirmation)).status, 401);
  assert.equal((await emails())[1].status, 'sent');
});

test('a report about another email is accepted and ignored', async (t) => {
  const { confirmation } = await delivered(t);
  assert.equal((await event('email.bounced', { email_id: 'someone-else', tags: confirmation.tags })).status, 200);
  assert.equal((await event('email.bounced', { email_id: 'x' })).status, 200);
  assert.equal((await emails())[1].status, 'sent');
});

// ---- the timer
const tick = (auth) => cron(new Request('http://localhost/', { headers: auth ? { Authorization: auth } : {} }));

test('the timer needs its secret', async (t) => {
  network(t);
  assert.equal((await tick('Bearer undefined')).status, 401);
  process.env.CRON_SECRET = 's3cret-s3cret-s3cret';
  assert.equal((await tick()).status, 401);
  assert.equal((await tick('Bearer nope')).status, 401);
});

test('the timer sends what is due and tells the monitor', async (t) => {
  const { sent, other } = network(t);
  await queued();
  Object.assign(process.env, { CRON_SECRET: 's3cret-s3cret-s3cret', HEARTBEAT_URL: 'https://beat.example/1' });
  assert.equal((await tick('Bearer s3cret-s3cret-s3cret')).status, 200);
  assert.equal(sent.filter((m) => m.key.startsWith('outbox/')).length, 2);
  assert.deepEqual(other, ['https://beat.example/1']);
});

test('the timer warns about a team alert that is still waiting after an hour', async (t) => {
  const { chat } = network(t);
  await queued(); delete process.env.LEAD_ALERT_TO;
  await pg.exec("update emails set created_at = now() - interval '2 hours'");
  process.env.CRON_SECRET = 's3cret-s3cret-s3cret';
  await tick('Bearer s3cret-s3cret-s3cret');
  assert.ok(chat.some((c) => /#1001/.test(c) && /not been emailed/.test(c)));
});

test('the daily summary counts leads and names the flagged ones, even on a quiet day', async (t) => {
  const { sent, chat } = network(t);
  live(); process.env.CRON_SECRET = 's3cret-s3cret-s3cret';
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-17T03:30:00Z') });
  await tick('Bearer s3cret-s3cret-s3cret');
  assert.match(sent[0].text, /0 enquiries/);
  assert.equal(sent[0].key, 'summary/2026-12-17');
  t.mock.timers.setTime(new Date('2026-12-17T09:30:00Z').getTime());
  await tick('Bearer s3cret-s3cret-s3cret');
  assert.equal(sent.length, 1, 'once a day');
  t.mock.timers.setTime(new Date('2026-12-18T03:30:00Z').getTime());
  delete process.env.RESEND_API_KEY; delete process.env.CHAT_WEBHOOK_URL;
  await post(lead, good); await post(lead, { ...good, submission_id: crypto.randomUUID(), leave_empty: 'x' });
  live(); await pg.exec('delete from emails');
  await tick('Bearer s3cret-s3cret-s3cret');
  assert.match(sent.at(-1).text, /2 enquiries/);
  assert.match(sent.at(-1).text, /suspected spam: #1002/i);
  assert.doesNotMatch(sent.at(-1).text + chat.join(), /asha/i);
});
