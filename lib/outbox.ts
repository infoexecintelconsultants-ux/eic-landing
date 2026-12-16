import { pool } from './db.ts';
import { warn } from './warn.ts';

type Email = {
  id: number; lead_ref: number; kind: 'alert' | 'confirmation'; recipient: string | null; reply_to: string | null;
  subject: string; html: string; text: string; attempts: number; last_error: string | null;
};
type Mail = { to: string; subject: string; html?: string; text: string; reply_to?: string | null; tags?: { name: string; value: string }[] };

// Minutes to wait after each try. With the hourly timer the last try stays inside the 24 hours the provider remembers a key.
const WAITS = [10, 50, 110, 230, 290, 350];
// The free plan sends 100 emails a day. Holding confirmations back keeps room for the team's alerts when a bot floods the form.
// shortcut: one run can pass the limit by up to 19, count inside the loop if the daily limit gets tight
const CONFIRMATIONS_A_DAY = 40;

/** One call to the provider. `refused` means the email certainly did not go out. */
export async function sendMail(mail: Mail, key: string): Promise<{ id: string } | { error: string; status: number; refused: boolean }> {
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': key },
      // before a domain is verified this sender works, but only to the address the provider's account belongs to
      body: JSON.stringify({ ...mail, from: process.env.EMAIL_FROM || 'EIC <onboarding@resend.dev>', to: [mail.to], reply_to: mail.reply_to ?? undefined }),
      signal: AbortSignal.timeout(10000),
    });
    const answer = await res.json().catch(() => null);
    if (res.ok && answer?.id) return { id: answer.id };
    const error = answer?.name ?? `status ${res.status}`;
    return { error, status: res.status, refused: !res.ok && res.status < 500 && error !== 'concurrent_idempotent_requests' };
  } catch (e) {
    return { error: (e as Error).name, status: 0, refused: false };
  }
}

/** Sends the emails that are due, alerts first. Safe to run at the same time as another run. */
export async function sendDue() {
  if (!process.env.RESEND_API_KEY) return console.error('RESEND_API_KEY is not set: emails are waiting in the database');
  const team = process.env.LEAD_ALERT_TO || null;
  const warnings = new Set<string>();

  // after a day the provider no longer spots a repeat, so an email that may have gone out is not tried again
  const expired = await pool.query<Email>(
    `update emails set status = 'failed' where status = 'pending' and unclear_since < now() - interval '23 hours' returning *`);
  for (const e of expired.rows) warnings.add(`the ${e.kind} for #${e.lead_ref} failed: ${e.last_error}. Check the provider's log before sending it again.`);

  // taking an email moves its next try forward, so a second run skips it and a crash only delays it
  const due = await pool.query<Email>(
    `update emails set attempts = attempts + 1, unclear_since = coalesce(unclear_since, now()), next_attempt_at = now() + interval '10 minutes'
     where id in (
       select id from emails
       where status = 'pending' and next_attempt_at <= now()
         and case when kind = 'alert' then $1::text is not null
             else (select count(*) from emails where kind = 'confirmation' and sent_at > now() - interval '1 day') < $2 end
       order by kind, id limit 20 for update skip locked)
     returning *`, [team, CONFIRMATIONS_A_DAY]);

  for (const e of due.rows.sort((a, b) => a.kind.localeCompare(b.kind) || a.id - b.id)) {
    const sent = await sendMail(
      { to: e.recipient ?? team!, subject: e.subject, html: e.html, text: e.text, reply_to: e.reply_to, tags: [{ name: 'outbox', value: String(e.id) }] },
      `outbox/${e.lead_ref}/${e.kind}`);

    if ('id' in sent) {
      // a delivery report can be quicker than this note, so only a waiting email becomes "sent"
      await pool.query(
        `update emails set status = case when status = 'pending' then 'sent' else status end, provider_id = $2, sent_at = now(), last_error = null where id = $1`, [e.id, sent.id]);
    } else if (sent.refused && [401, 403, 404, 429].includes(sent.status)) {
      // the account's fault, not the email's: nothing went out, so this try does not count and the email keeps waiting
      await pool.query(
        `update emails set attempts = attempts - 1, last_error = $2,
           unclear_since = case when attempts = 1 then null else unclear_since end,
           next_attempt_at = case when $3 then (date_trunc('day', now() at time zone 'utc') + interval '1 day 5 minutes') at time zone 'utc' else next_attempt_at end
         where id = $1`, [e.id, sent.error, sent.error.includes('quota')]);
      if (e.last_error !== sent.error) warnings.add(`emails are waiting, the provider answers ${sent.error}. The leads are safe in the database.`);
    } else if (sent.refused || e.attempts > WAITS.length) {
      await pool.query(`update emails set status = 'failed', last_error = $2 where id = $1`, [e.id, sent.error]);
      warnings.add(`the ${e.kind} for #${e.lead_ref} failed: ${sent.error}.`);
    } else {
      await pool.query(`update emails set last_error = $2, next_attempt_at = now() + $3 * interval '1 minute' where id = $1`, [e.id, sent.error, WAITS[e.attempts - 1]]);
    }
  }
  for (const w of warnings) await warn(w);
}
