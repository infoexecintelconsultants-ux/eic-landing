'use client';

import { track } from '@vercel/analytics';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { notice, questionsVersion } from '@/content/home';
import { newId } from '@/lib/new-id';
import { sendLead, type Answer } from '@/lib/send-lead';

/** Under the assessment result: sends it to the visitor and stores them as a lead. */
export default function SnapshotForm({ assessmentId, answers }: { assessmentId: string; answers: number[] }) {
  const [status, setStatus] = useState<Answer | { kind: 'idle' | 'busy' }>({ kind: 'idle' });
  const attempt = useRef({ id: '', email: '' });
  const busy = useRef(false); // a double click arrives before the button is disabled
  const result = useRef<HTMLParagraphElement>(null);

  useEffect(() => { if (status.kind === 'sent' || status.kind === 'failed') result.current?.focus(); }, [status]);

  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy.current) return;
    busy.current = true;
    const body = new FormData(e.currentTarget);
    const email = String(body.get('email'));
    // the same address keeps its id, so a retry is never stored twice; a corrected address is sent as new
    if (attempt.current.email !== email) attempt.current = { id: newId(), email };
    body.set('kind', 'assessment');
    body.set('submission_id', attempt.current.id);
    body.set('assessment_id', assessmentId);
    body.set('answers', answers.join(','));
    body.set('questions_version', String(questionsVersion));
    setStatus({ kind: 'busy' });
    const answer = await sendLead(body);
    if (answer.kind === 'sent' && answer.emailed) track('Snapshot emailed');
    setStatus(answer);
    busy.current = false;
  };

  if (status.kind === 'sent') {
    return (
      <p className="quiz__mail" role="status" tabIndex={-1} ref={result}>
        <strong>{status.emailed ? `Your snapshot is on its way to ${attempt.current.email}.` : `Saved. We will write to ${attempt.current.email}.`}</strong> Your reference is {status.ref}.
      </p>
    );
  }
  return (
    <form className="quiz__mail" onSubmit={send}>
      <label htmlFor="q-email">Email me my snapshot</label>
      <div className="quiz__mail-row">
        <input id="q-email" name="email" type="email" autoComplete="email" inputMode="email" required maxLength={254}
          pattern="[^\s@]+@[^\s@]+\.[^\s@]+" title="An email address like name@company.com" placeholder="name@company.com" aria-describedby="q-notice" />
        <button className="btn btn--primary" type="submit" disabled={status.kind === 'busy'} aria-busy={status.kind === 'busy' || undefined}>Send it</button>
      </div>
      {/* a trap for bots: people never see it, and a filled one is stored with a flag */}
      <div className="sr-only" aria-hidden="true"><label>Leave this empty<input name="leave_empty" type="text" tabIndex={-1} autoComplete="off" /></label></div>
      {status.kind === 'failed' && <p role="status" tabIndex={-1} ref={result}><strong>Not sent.</strong> {status.why}</p>}
      <p className="t-small muted" id="q-notice">{notice.snapshot} <a className="link" href="/privacy">Privacy notice</a></p>
    </form>
  );
}
