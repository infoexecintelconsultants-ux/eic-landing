import { createHmac, timingSafeEqual } from 'node:crypto';
import { pool } from '../../../lib/db.ts';
import { warn } from '../../../lib/warn.ts';

const STATUS: Record<string, string> = {
  'email.delivered': 'delivered', 'email.bounced': 'bounced', 'email.suppressed': 'bounced', 'email.complained': 'complained', 'email.failed': 'failed',
};

function signed(headers: Headers, body: string) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  const id = headers.get('svix-id'), at = headers.get('svix-timestamp'), given = headers.get('svix-signature');
  if (!secret || !id || !at || !given) return false;
  if (!(Math.abs(Date.now() / 1000 - Number(at)) < 300)) return false; // an old report could be a replay
  const right = createHmac('sha256', Buffer.from(secret.replace(/^whsec_/, ''), 'base64')).update(`${id}.${at}.${body}`).digest();
  return given.split(' ').some((s) => {
    const it = Buffer.from(s.replace(/^v1,/, ''), 'base64');
    return it.length === right.length && timingSafeEqual(it, right);
  });
}

// Resend reports here what became of each email. An error answer makes it try again later.
export async function POST(request: Request) {
  const body = await request.text();
  if (!signed(request.headers, body)) return new Response(null, { status: 401 });
  const { type, data } = JSON.parse(body);
  const status = STATUS[type];
  const id = Number(data?.tags?.outbox);
  if (!status || !Number.isInteger(id)) return new Response('ignored');

  // the report can arrive before our own note that the email was sent; a delivered report never hides a problem
  const { rows: [email] } = await pool.query<{ kind: string; lead_ref: number }>(
    `update emails set status = $2, provider_id = $3
     where id = $1 and (provider_id = $3 or provider_id is null) and status <> $2
       and ($2 <> 'delivered' or status in ('pending', 'sent'))
     returning kind, lead_ref`, [id, status, data.email_id]);
  if (email?.kind === 'alert' && status !== 'delivered') await warn(`the team's alert for #${email.lead_ref} was ${status}. Later alerts may fail too: check LEAD_ALERT_TO.`);
  return new Response('ok');
}
