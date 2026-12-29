'use client';

import { track } from '@vercel/analytics';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { interests, notice, site } from '@/content/home';
import { newId } from '@/lib/new-id';
import { sendLead, type Answer } from '@/lib/send-lead';

// The kit (public/assets/system.js) checks the fields; this component sends them to /api/lead.
// What the visitor types stays in this tab until it is stored, so a failed send or a reload loses nothing.
const KEY = 'eic-enquiry';
const SNAPSHOT = ['assessment_id', 'answers', 'questions_version']; // filled by the assessment's "Discuss it with us"
type Draft = { fields: Record<string, string>; attempt?: { id: string; fields: string } };

const keep = (draft: Draft | null) => {
  // storage can be blocked or full; the form works without it
  try { if (draft) sessionStorage.setItem(KEY, JSON.stringify(draft)); else sessionStorage.removeItem(KEY); } catch {}
};
const read = (form: HTMLFormElement) => Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v)]));

type Status = { kind: 'idle' | 'busy' | 'slow' } | (Answer & { email: string });

export default function EnquiryForm({ className = '' }: { className?: string }) {
  const form = useRef<HTMLFormElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const attempt = useRef<Draft['attempt']>(undefined);
  const busy = useRef(false);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  useEffect(() => {
    try {
      const draft: Draft | null = JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
      if (!draft || !form.current) return;
      attempt.current = draft.attempt;
      for (const [name, value] of Object.entries(draft.fields)) {
        const el = form.current.elements.namedItem(name);
        if (el && 'value' in el && value) el.value = value;
      }
    } catch {}
  }, []);

  useEffect(() => { if (status.kind === 'sent' || status.kind === 'failed') result.current?.focus(); }, [status]);

  const send = async (e: FormEvent<HTMLFormElement>) => {
    if (e.defaultPrevented) return; // the kit found fields to fix
    e.preventDefault();
    if (busy.current) return;
    busy.current = true;
    const el = e.currentTarget;
    const fields = read(el);
    const text = JSON.stringify(fields);
    // the same words keep their id, so a retry is never stored twice; edited words are a new enquiry
    if (attempt.current?.fields !== text) attempt.current = { id: newId(), fields: text };
    keep({ fields, attempt: attempt.current });

    const body = new FormData(el);
    body.set('submission_id', attempt.current.id);
    setStatus({ kind: 'busy' });
    const slow = setTimeout(() => setStatus({ kind: 'slow' }), 300);
    const answer = await sendLead(body);
    if (answer.kind === 'sent') {
      track('Consultation sent'); // the event's name only: nothing from the form
      attempt.current = undefined;
      keep(null);
      el.reset();
      for (const name of SNAPSHOT) (el.elements.namedItem(name) as HTMLInputElement).value = ''; // reset() skips hidden fields
    }
    clearTimeout(slow);
    busy.current = false;
    setStatus({ ...answer, email: fields.email });
  };

  const waiting = status.kind === 'busy' || status.kind === 'slow';

  return (
    <form ref={form} className={`form book__form ${className}`} action="/api/lead" method="post" onSubmit={send}
      onInput={(e) => keep({ fields: read(e.currentTarget), attempt: attempt.current })}>
      <div className="field"><label htmlFor="f-name">Name</label>
        <input id="f-name" name="name" type="text" autoComplete="name" required maxLength={200} pattern=".*\S.*" aria-describedby="f-name-err" />
        <p className="field__error" id="f-name-err" hidden>Write the name we should use.</p></div>
      <div className="field"><label htmlFor="f-email">Business email</label>
        <input id="f-email" name="email" type="email" autoComplete="email" inputMode="email" required maxLength={254} pattern="[^\s@]+@[^\s@]+\.[^\s@]+" aria-describedby="f-email-err" />
        <p className="field__error" id="f-email-err" hidden>Write an email address like name@company.com.</p></div>
      <div className="field"><label htmlFor="f-company">Company</label>
        <input id="f-company" name="company" type="text" autoComplete="organization" required maxLength={200} pattern=".*\S.*" aria-describedby="f-company-err" />
        <p className="field__error" id="f-company-err" hidden>Write your company’s name.</p></div>
      <div className="field"><label htmlFor="f-role">Role (optional)</label>
        <input id="f-role" name="role" type="text" autoComplete="organization-title" maxLength={200} aria-describedby="f-role-err" />
        <p className="field__error" id="f-role-err" hidden>Write your role in a few words.</p></div>
      <div className="field field--full"><label htmlFor="f-interest">Area of interest</label>
        <select id="f-interest" name="interest" required defaultValue="" aria-describedby="f-interest-err">
          <option value="" disabled>Choose an area</option>
          {interests.map((s) => <option key={s}>{s}</option>)}
        </select>
        <p className="field__error" id="f-interest-err" hidden>Choose the area you want to talk about.</p></div>
      <div className="field field--full"><label htmlFor="f-challenge">Business challenge</label>
        <textarea id="f-challenge" name="challenge" rows={3} required maxLength={5000} aria-describedby="f-challenge-hint f-challenge-err" />
        <p className="t-small muted" id="f-challenge-hint">Please leave out confidential or sensitive information.</p>
        <p className="field__error" id="f-challenge-err" hidden>Write a line about what you want to improve.</p></div>
      {SNAPSHOT.map((name) => <input key={name} type="hidden" name={name} />)}
      {/* a trap for bots: people never see it, and a filled one is stored with a flag */}
      <div className="sr-only" aria-hidden="true"><label>Leave this empty<input name="leave_empty" type="text" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="btn-row"><button className="btn btn--primary" type="submit" disabled={waiting} aria-busy={waiting || undefined}>{site.primary}</button></div>
      {/* the kit writes the fields to fix here; React keeps out of it */}
      <p className="form__status" role="status" data-form-status />
      <div className="form__result" role="status" tabIndex={-1} ref={result}>
        {status.kind === 'slow' && <p>Sending</p>}
        {status.kind === 'sent' && <p><strong>Thank you. Your enquiry is saved, reference {status.ref}.</strong> {status.emailed ? `A confirmation is on its way to ${status.email}, and we reply there too.` : `We reply to ${status.email}.`} If that address is wrong, send the form again.</p>}
        {status.kind === 'failed' && <p><strong>Not sent. Nothing you typed is lost.</strong> {status.why}{site.email && <> Or write to <a className="link" href={`mailto:${site.email}`}>{site.email}</a>.</>}</p>}
      </div>
      <p className="t-small muted">{notice.enquiry} <a className="link" href="/privacy">Privacy notice</a></p>
    </form>
  );
}
