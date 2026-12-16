'use client';

import { useRef, useState } from 'react';
import { dims, levels, questions, snapshot, type Level } from '@/content/home';

const meter = (l: Level) => levels.indexOf(l) + 1;

export default function Assessment() {
  const [answers, setAnswers] = useState<(number | undefined)[]>(() => questions.map(() => undefined));
  const [step, setStep] = useState(0);
  const head = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const done = step === questions.length;
  const result = done ? snapshot(answers as number[]) : null;

  // move the focus to the new question or the result, so keyboard and screen reader users follow the swap
  const go = (n: number) => {
    window.clearTimeout(timer.current);
    setStep(n);
    requestAnimationFrame(() => head.current?.focus());
  };

  const sendSnapshot = () => {
    if (!result) return;
    const text = `My EIC snapshot: ${dims.map((d) => `${d.label}: ${result[d.id]}`).join('; ')}.`;
    const field = document.getElementById('f-challenge') as HTMLTextAreaElement | null;
    if (field && !field.value.includes('My EIC snapshot')) field.value = field.value ? `${field.value}\n\n${text}` : text;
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
            <p className="t-label muted">Your result</p>
            <p className="quiz__title">Your business intelligence snapshot</p>
            <p>An indicative self-assessment, not a formal audit. The next step is a consultation on where your business can improve.</p>
          </div>
          <div className="span-6 start-7">
            <dl className="quiz__result">
              {dims.map((d) => (
                <div key={d.id}>
                  <dt>{d.label}</dt>
                  <dd>
                    <span>{result![d.id]}</span>
                    <span className="quiz__meter" aria-hidden="true">
                      {levels.map((_, i) => <i key={i} className={i < meter(result![d.id]) ? 'is-on' : undefined} />)}
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="quiz__nav">
              <button type="button" className="link" onClick={() => { setAnswers(questions.map(() => undefined)); go(0); }}>Start again</button>
              <a className="btn btn--secondary" href="#book" onClick={sendSnapshot}>Send this snapshot</a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
