'use client';

import { track } from '@vercel/analytics';
import { useEffect, useRef, useState } from 'react';
import { dims, nextSteps, questions, questionsVersion, snapshot } from '@/content/home';
import { newId } from '@/lib/new-id';
import SnapshotForm from './SnapshotForm';

export default function Assessment() {
  const [answers, setAnswers] = useState<(number | undefined)[]>(() => questions.map(() => undefined));
  const [step, setStep] = useState(0);
  const head = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [id, setId] = useState('');
  const done = step === questions.length;
  const result = done ? snapshot(answers as number[]) : null;
  const next = done ? nextSteps(answers as number[]) : null;

  // counts the assessment without a name; the visitor's result never waits for it
  useEffect(() => {
    if (!done) return;
    track('Assessment finished'); // the event's name only: never the answers
    const newest = newId();
    setId(newest);
    const body = new FormData();
    body.set('assessment_id', newest);
    body.set('answers', answers.join(','));
    body.set('questions_version', String(questionsVersion));
    body.set('source_page', location.pathname + location.search);
    fetch('/api/assessment', { method: 'POST', body, keepalive: true }).catch(() => {});
  }, [done]); // once for each finished assessment: its answers cannot change any more

  // move the focus to the new question or the result, so keyboard and screen reader users follow the swap
  const go = (n: number) => {
    window.clearTimeout(timer.current);
    setStep(n);
    requestAnimationFrame(() => head.current?.focus());
  };

  const sendSnapshot = () => {
    if (!result || !next) return;
    const text = `My EIC snapshot: ${next.start}. ${dims.map((d) => `${d.label}: ${result[d.id]}`).join('; ')}.`;
    const field = document.getElementById('f-challenge') as HTMLTextAreaElement | null;
    if (!field) return;
    // a second snapshot replaces the first, so the words and the linked answers always agree
    const own = field.value.replace(/\s*My EIC snapshot: .*\.$/m, '');
    field.value = own ? `${own}\n\n${text}` : text;
    for (const [name, value] of [['assessment_id', id], ['answers', answers.join(',')], ['questions_version', String(questionsVersion)]]) {
      const hidden = field.form?.elements.namedItem(name);
      if (hidden instanceof HTMLInputElement) hidden.value = value;
    }
    field.dispatchEvent(new Event('input', { bubbles: true })); // so the form keeps it through a reload
  };

  return (
    <div className="quiz" aria-live="polite">
      {!done ? (
        <div className="grid grid--top quiz__grid">
          <div className="quiz__q span-5" ref={head} tabIndex={-1}>
            <p className="t-label muted">Question {step + 1} of {questions.length}</p>
            <p className="quiz__title" id="quiz-q">{questions[step].q}</p>
            <div className="quiz__progress" aria-hidden="true">
              {questions.map((_, i) => <span key={i} className={i <= step ? 'is-on' : undefined} />)}
            </div>
          </div>
          <fieldset className="quiz__options span-6 start-7" aria-labelledby="quiz-q">
            {questions[step].options.map((o, i) => (
              <label key={o} className="quiz__opt">
                <input
                  type="radio"
                  name={`q${step}`}
                  checked={answers[step] === i}
                  onChange={() => setAnswers((a) => a.map((v, k) => (k === step ? i : v)))}
                  // a pointer click moves on after a beat; arrow keys (detail 0) only select, so keyboard users keep Next
                  onClick={(e) => { if (e.detail > 0) { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => go(step + 1), 350); } }}
                />
                <span>{o}</span>
              </label>
            ))}
          </fieldset>
          {/* after the options in the page order (keyboard), shown under the question so it never falls below the screen */}
          <div className="quiz__nav quiz__nav--q span-5">
            {step > 0 && <button type="button" className="link" onClick={() => go(step - 1)}>Previous question</button>}
            <button type="button" className="btn btn--secondary" disabled={answers[step] === undefined} onClick={() => go(step + 1)}>
              {step === questions.length - 1 ? 'See my snapshot' : 'Next question'}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid--top quiz__grid">
          <div className="quiz__q span-5" ref={head} tabIndex={-1}>
            <p className="t-label muted">Your starting point</p>
            <p className="quiz__title">{next!.start}</p>
            <p>A directional result, not a guaranteed return or a validated maturity score.</p>
            <p className="t-small muted">We keep the answers without your name, to see how businesses compare.</p>
          </div>
          <div className="span-6 start-7">
            <ol className="quiz__steps">
              {next!.steps.map((s) => <li key={s}>{s}</li>)}
            </ol>
            <dl className="quiz__result">
              {dims.map((d) => (
                <div key={d.id}>
                  <dt>{d.label}</dt>
                  <dd>{result![d.id]}</dd>
                </div>
              ))}
            </dl>
            <SnapshotForm key={id} assessmentId={id} answers={answers as number[]} />
            <div className="quiz__nav">
              <button type="button" className="link" onClick={() => { setAnswers(questions.map(() => undefined)); go(0); }}>Start again</button>
              <a className="btn btn--secondary" href="#book" onClick={sendSnapshot}>Discuss it with us</a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
