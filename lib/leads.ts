import { interests, notice, questionsVersion, snapshot, type Dim, type Level } from '../content/home.ts';
import { pool } from './db.ts';
import { alertMessage, confirmationMessage, type Message } from './messages.ts';

export type Snapshot = { id: string; answers: number[]; levels: Record<Dim, Level> };
export type Lead = {
  submission_id: string; kind: 'enquiry' | 'assessment'; email: string;
  name: string | null; company: string | null; role: string | null; interest: string | null; challenge: string | null;
  source_page: string | null; spam_status: 'clean' | 'unverified' | 'suspected_spam';
};

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Postgres text cannot hold a null character
const text = (form: FormData, k: string) => String(form.get(k) ?? '').replaceAll('\0', '').trim();
const line = (form: FormData, k: string) => text(form, k).replace(/\s+/g, ' ');
const page = (form: FormData) => line(form, 'source_page').slice(0, 500) || null;

/** Scores the answers again: the browser's own result is never trusted. */
export function readSnapshot(form: FormData): Snapshot | null {
  const id = line(form, 'assessment_id');
  const given = line(form, 'answers');
  // a tab opened before the questions changed sends no version or an old one: its answers are never scored
  if (line(form, 'questions_version') !== String(questionsVersion)) return null;
  if (!UUID.test(id) || !/^\d(,\d)*$/.test(given)) return null;
  const answers = given.split(',').map(Number);
  try {
    return { id, answers, levels: snapshot(answers) };
  } catch {
    return null;
  }
}

/** Checks a lead. The messages are shown to the visitor. */
export function readLead(form: FormData): { lead: Lead; snapshot: Snapshot | null } | { error: string } {
  const enquiry = line(form, 'kind') !== 'assessment';
  const lead: Lead = {
    submission_id: line(form, 'submission_id') || crypto.randomUUID(), // empty when the page ran without scripts
    kind: enquiry ? 'enquiry' : 'assessment',
    email: line(form, 'email'), name: line(form, 'name') || null, company: line(form, 'company') || null,
    role: line(form, 'role') || null, interest: line(form, 'interest') || null,
    challenge: text(form, 'challenge').replace(/\r\n?/g, '\n') || null,
    source_page: page(form),
    // flagged, never refused: a browser may autofill the trap for a real person
    spam_status: text(form, 'leave_empty') ? 'suspected_spam' : 'clean',
  };
  const snapshot = readSnapshot(form);

  if (!UUID.test(lead.submission_id)) return { error: 'Reload the page and send the form again.' };
  if (enquiry && !lead.name) return { error: 'Write the name we should use.' };
  if (!EMAIL.test(lead.email) || lead.email.length > 254) return { error: 'Write an email address like name@company.com.' };
  if (enquiry && !lead.company) return { error: 'Write your company’s name.' };
  if (!enquiry && !snapshot) return { error: 'Your answers did not arrive. Take the assessment again.' };
  if (lead.interest && !interests.includes(lead.interest)) return { error: 'Choose an area of interest from the list.' };
  if ([lead.name, lead.company, lead.role].some((v) => (v ?? '').length > 200)) return { error: 'Keep the name, company and role under 200 letters each.' };
  if ((lead.challenge ?? '').length > 5000) return { error: 'Keep the main challenge under 5,000 letters.' };
  return { lead, snapshot };
}

const insertSnapshot = (db: Pick<typeof pool, 'query'>, s: Snapshot, sourcePage: string | null) => db.query(
  `insert into assessments (id, answers, questions_version, efficiency, readiness, automation, decisions, source_page)
   values ($1, $2, $3, $4, $5, $6, $7, $8) on conflict (id) do nothing`,
  [s.id, s.answers, questionsVersion, s.levels.efficiency, s.levels.readiness, s.levels.automation, s.levels.decisions, sourcePage]);

/** A completed assessment that nobody has put an address to. */
export const saveSnapshot = (form: FormData, s: Snapshot) => insertSnapshot(pool, s, page(form));

type Saved = { ref: number; emailed: boolean; isNew: boolean };

async function store(lead: Lead, snapshot: Snapshot | null): Promise<Saved> {
  const db = await pool.connect();
  try {
    await db.query('begin');
    if (snapshot) await insertSnapshot(db, snapshot, lead.source_page);
    // the no-op update makes a repeated submission return the reference it already has
    const { rows: [{ ref, is_new: isNew }] } = await db.query<{ ref: number; is_new: boolean }>(
      `insert into leads (submission_id, kind, name, email, company, role, interest, challenge, source_page, spam_status, assessment_id, notice_version)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       on conflict (submission_id) do update set submission_id = excluded.submission_id
       returning ref, xmax = 0 as is_new`,
      [lead.submission_id, lead.kind, lead.name, lead.email, lead.company, lead.role, lead.interest, lead.challenge, lead.source_page, lead.spam_status, snapshot?.id ?? null, notice.version],
    );

    // the emails are stored with the lead or not at all; suspected spam gets none and is listed in the daily summary
    if (isNew && lead.spam_status !== 'suspected_spam') {
      const queue = (kind: string, recipient: string | null, replyTo: string | null, m: Message) => db.query(
        'insert into emails (lead_ref, kind, recipient, reply_to, subject, html, text) values ($1, $2, $3, $4, $5, $6, $7)',
        [ref, kind, recipient, replyTo, m.subject, m.html, m.text]);
      await queue('alert', null, lead.email, alertMessage(ref, lead, snapshot));
      // once a day for each kind of lead, so the form cannot be used to flood somebody's inbox
      const { rowCount: recent } = await db.query(
        `select 1 from emails join leads on ref = lead_ref
         where emails.kind = 'confirmation' and lower(recipient) = lower($1) and leads.kind = $2 and emails.created_at > now() - interval '1 day' limit 1`,
        [lead.email, lead.kind]);
      // visitors can be written to only from a verified domain, which EMAIL_FROM names, and never on a bot's word
      if (process.env.EMAIL_FROM && lead.spam_status === 'clean' && !recent) await queue('confirmation', lead.email, process.env.LEAD_ALERT_TO || null, confirmationMessage(ref, lead, snapshot));
    }
    const { rowCount } = await db.query(`select 1 from emails where lead_ref = $1 and kind = 'confirmation'`, [ref]);
    await db.query('commit');
    db.release();
    return { ref, isNew, emailed: Boolean(rowCount) };
  } catch (e) {
    // a connection that cannot undo is broken, so it is closed instead of reused
    await db.query('rollback').then(() => db.release(), () => db.release(true));
    throw e;
  }
}

/** Stores the lead and its emails together, once. Throws when the database cannot be reached after three tries. */
export async function saveLead(lead: Lead, snapshot: Snapshot | null): Promise<Saved> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await store(lead, snapshot);
    } catch (e) {
      // the message and code only: the driver's detail field can repeat what the visitor typed
      console.error(`lead not saved, try ${attempt} of 3:`, (e as { code?: string }).code ?? '', (e as Error).message);
      if (attempt === 3) throw e;
      await new Promise((r) => setTimeout(r, 300 * attempt));
    }
  }
}
