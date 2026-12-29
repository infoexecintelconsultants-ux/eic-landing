import { pool } from '../../../lib/db.ts';
import { sendDue, sendMail } from '../../../lib/outbox.ts';
import { tellTeam, warn } from '../../../lib/warn.ts';

// Run by vercel.json at 03:30 UTC every day, the most Vercel's Hobby plan allows.
// shortcut: a failed email waits for this run or the next lead, set the schedule to "30 * * * *" once on Pro.
// Vercel sends CRON_SECRET; a missed run is not repeated, so the next one does all the waiting work.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) return new Response(null, { status: 401 });

  await sendDue();

  const { rows } = await pool.query<{ lead_ref: number }>(
    `select lead_ref from emails where kind = 'alert' and status = 'pending' and created_at < now() - interval '1 hour' order by lead_ref`);
  if (rows.length) await warn(`these leads have not been emailed to the team yet: ${rows.map((r) => `#${r.lead_ref}`).join(', ')}. They are safe in the database.`);

  // the run at 09:00 in India (03:30 UTC)
  if (new Date().getUTCHours() === 3) await summary();

  await purge();

  // a monitor that expects this call warns the team when the timer itself stops
  if (process.env.HEARTBEAT_URL) await fetch(process.env.HEARTBEAT_URL, { signal: AbortSignal.timeout(5000) }).catch(() => {});
  return new Response('ok');
}

/** Deletes for good what the privacy page says we no longer keep: change the 24 months in both places. */
async function purge() {
  // counted from the last form each address sent; the emails go with the lead
  await pool.query(
    `delete from leads l where created_at < now() - interval '24 months'
       and not exists (select 1 from leads n where lower(n.email) = lower(l.email) and n.created_at >= now() - interval '24 months')`);
  await pool.query(
    `delete from assessments a where created_at < now() - interval '24 months' and not exists (select 1 from leads where assessment_id = a.id)`);
}

/** Sent every day, quiet ones too: a missing summary means something is broken. References only, no personal data. */
async function summary() {
  const { rows: [n] } = await pool.query(
    `select count(*) filter (where kind = 'enquiry') as enquiries, count(*) filter (where kind = 'assessment') as snapshots,
       (select count(*) from assessments where created_at > now() - interval '1 day') as assessments,
       string_agg('#' || ref, ', ' order by ref) filter (where spam_status = 'suspected_spam') as flagged,
       string_agg('#' || ref, ', ' order by ref) filter (where spam_status = 'unverified') as unverified
     from leads where created_at > now() - interval '1 day'`);
  const { rows: mail } = await pool.query(
    `select kind, status, count(*) as n from emails where created_at > now() - interval '1 day' group by 1, 2 order by 1, 2`);
  const text = [
    `Last 24 hours: ${n.enquiries} enquiries, ${n.snapshots} snapshots asked for by email, ${n.assessments} assessments completed.`,
    mail.length ? `Emails: ${mail.map((m) => `${m.n} ${m.kind} ${m.status}`).join(', ')}.` : 'No emails were due.',
    ...(n.unverified ? [`Did not pass the bot check: ${n.unverified}. They were emailed to you as usual, but got no confirmation themselves.`] : []),
    ...(n.flagged ? [`Suspected spam: ${n.flagged}. Nobody was emailed about these, so look at them in the database.`] : []),
  ].join('\n');

  await tellTeam(text);
  if (!process.env.RESEND_API_KEY || !process.env.LEAD_ALERT_TO) return;
  const day = new Date().toISOString().slice(0, 10);
  const sent = await sendMail({ to: process.env.LEAD_ALERT_TO, subject: `Website leads, ${day}`, text }, `summary/${day}`);
  if ('error' in sent) await warn(`the daily summary was not emailed: ${sent.error}.`);
}
