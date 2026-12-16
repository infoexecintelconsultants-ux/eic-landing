import { readLead, saveLead } from '../../../lib/leads.ts';

// The form posts here by fetch; without scripts the browser posts here itself and gets a short page instead of JSON.
export async function POST(request: Request) {
  const json = request.headers.get('accept')?.includes('application/json');
  const reply = (status: number, body: { ref: number } | { error: string }) => {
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
  try {
    return reply(201, { ref: await saveLead(read.lead) });
  } catch {
    return reply(503, { error: 'Our side has a fault. Try again in a minute.' });
  }
}
