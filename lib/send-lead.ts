import { plainFetch } from './plain-fetch.ts';

export type Answer = { kind: 'sent'; ref: number; emailed: boolean } | { kind: 'failed'; why: string };

let blocked = false; // the check failed on this visit although the connection works

/** Sends a lead from the browser. It is "sent" only once the server says it is stored. */
export async function sendLead(body: FormData): Promise<Answer> {
  body.set('source_page', location.pathname + location.search);
  try {
    const signal = AbortSignal.timeout(15000);
    const post = (via: typeof fetch) => via('/api/lead', { method: 'POST', body, headers: { Accept: 'application/json' }, signal });
    const direct = async () => { const res = await post(plainFetch); blocked = true; return res; };
    const checked = () => Promise.race([post(fetch), new Promise<never>((_, reject) => setTimeout(reject, 6000))]);
    // the bot check wraps window.fetch, and an ad blocker can break it or leave it hanging: then the lead goes without it.
    // If both arrive, the submission id keeps one.
    const res = await (blocked ? direct() : checked().catch(direct));
    const answer = await res.json().catch(() => null);
    if (res.ok && answer?.ref) return { kind: 'sent', ref: answer.ref, emailed: answer.emailed };
    return { kind: 'failed', why: answer?.error ?? 'Our side has a fault. Try again in a minute.' };
  } catch {
    return { kind: 'failed', why: 'The connection failed. Check it and try again.' };
  }
}
