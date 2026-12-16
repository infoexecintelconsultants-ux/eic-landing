import { companySizes, notice } from '../content/home.ts';
import { pool } from './db.ts';

type Lead = {
  submission_id: string; name: string; email: string; company: string;
  industry: string | null; size: string | null; challenge: string | null;
  source_page: string | null; spam_status: 'clean' | 'suspected_spam';
};

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Checks an enquiry. The messages are shown to the visitor. */
export function readLead(form: FormData): { lead: Lead } | { error: string } {
  // Postgres text cannot hold a null character
  const text = (k: string) => String(form.get(k) ?? '').replaceAll('\0', '').trim();
  const line = (k: string) => text(k).replace(/\s+/g, ' ');

  const lead = {
    submission_id: line('submission_id') || crypto.randomUUID(), // empty when the page ran without scripts
    name: line('name'), email: line('email'), company: line('company'),
    industry: line('industry') || null, size: line('size') || null,
    challenge: text('challenge').replace(/\r\n?/g, '\n') || null,
    source_page: line('source_page').slice(0, 500) || null,
    // flagged, never refused: a browser may autofill the trap for a real person
    spam_status: text('leave_empty') ? ('suspected_spam' as const) : ('clean' as const),
  };

  if (!UUID.test(lead.submission_id)) return { error: 'Reload the page and send the form again.' };
  if (!lead.name) return { error: 'Write the name we should use.' };
  if (!EMAIL.test(lead.email) || lead.email.length > 254) return { error: 'Write an email address like name@company.com.' };
  if (!lead.company) return { error: 'Write your company’s name.' };
  if (lead.size && !companySizes.includes(lead.size)) return { error: 'Choose a company size from the list.' };
  if ([lead.name, lead.company, lead.industry ?? ''].some((v) => v.length > 200)) return { error: 'Keep the name, company and industry under 200 letters each.' };
  if ((lead.challenge ?? '').length > 5000) return { error: 'Keep the main challenge under 5,000 letters.' };
  return { lead };
}

/** Stores the lead once and returns its reference. Throws when the database cannot be reached after three tries. */
export async function saveLead(lead: Lead): Promise<number> {
  for (let attempt = 1; ; attempt++) {
    try {
      // the no-op update makes a repeated submission return the reference it already has
      const { rows } = await pool.query<{ ref: number }>(
        `insert into leads (submission_id, name, email, company, industry, size, challenge, source_page, spam_status, notice_version)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         on conflict (submission_id) do update set submission_id = excluded.submission_id
         returning ref`,
        [lead.submission_id, lead.name, lead.email, lead.company, lead.industry, lead.size, lead.challenge, lead.source_page, lead.spam_status, notice.version],
      );
      return rows[0].ref;
    } catch (e) {
      // the message and code only: the driver's detail field can repeat what the visitor typed
      console.error(`lead not saved, try ${attempt} of 3:`, (e as { code?: string }).code ?? '', (e as Error).message);
      if (attempt === 3) throw e;
      await new Promise((r) => setTimeout(r, 300 * attempt));
    }
  }
}
