import { waitUntil } from '@vercel/functions';
import { isHuman } from '../../../lib/human.ts';
import { readLead, saveLead } from '../../../lib/leads.ts';
import { sendDue } from '../../../lib/outbox.ts';
import { tellTeam } from '../../../lib/warn.ts';

// Runs after the visitor has their answer. The hourly timer picks up whatever this leaves behind.
async function afterwards(kind: string, ref: number) {
  try {
    await tellTeam(`New ${kind} #${ref}`);
    await sendDue();
  } catch (e) {
    console.error('emails not sent yet:', (e as Error).message);
  }
}

// The form posts here by fetch; without scripts the browser posts here itself and gets a short page instead of JSON.
export async function POST(request: Request) {
  const json = request.headers.get('accept')?.includes('application/json');
  const reply = (status: number, body: { ref: number; emailed: boolean } | { error: string }) => {
    if (json) return Response.json(body, { status });
    const text = 'ref' in body
      ? `Thank you. Your enquiry is saved, reference ${body.ref}. We reply by email to arrange a time.`
      : `Not sent. ${body.error} Use your browser's back button: your answers should still be there.`;
    return new Response(
      `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>EIC</title><body style="font:18px/1.5 system-ui;max-width:34em;margin:15vh auto;padding:0 24px"><p>${text}</p><p><a href="/">Back to the site</a></p>`,
      { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
    );
  };

  const form = await request.formData().catch(() => null);
  if (!form) return reply(400, { error: 'The form did not arrive complete. Send it again.' });
  const read = readLead(form);
  if ('error' in read) return reply(400, read);
  if (read.lead.spam_status === 'clean' && !(await isHuman())) read.lead.spam_status = 'unverified';
  try {
    const { ref, emailed, isNew } = await saveLead(read.lead, read.snapshot);
    if (isNew && read.lead.spam_status !== 'suspected_spam') waitUntil(afterwards(read.lead.kind, ref));
    return reply(201, { ref, emailed });
  } catch {
    return reply(503, { error: 'Our side has a fault. Try again in a minute.' });
  }
}
