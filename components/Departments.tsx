'use client';

import { useState } from 'react';
import { departments, diagramSpec } from '@/content/home';

export default function Departments() {
  const [active, setActive] = useState(departments[0].id);

  return (
    <div className="grid grid--top dept">
      <ul className="rows dept__list span-5" aria-label="Departments">
        {departments.map((d) => (
          <li key={d.id}>
            <button
              type="button"
              className={`dept__btn${d.id === active ? ' is-on' : ''}`}
              aria-pressed={d.id === active}
              aria-controls={`dept-${d.id}`}
              onClick={() => setActive(d.id)}
            >
              <span className="rows__name">{d.name}</span>
              <span className="dept__line">{d.line}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="span-6 start-7 dept__panels">
        {/* every panel is rendered so each diagram is drawn once; only the chosen one shows */}
        {departments.map((d) => (
          <article key={d.id} id={`dept-${d.id}`} className="dept__panel" hidden={d.id !== active} aria-label={d.name}>
            <div className="dept__dg">
              <div className="dg" data-diagram={JSON.stringify(diagramSpec(d))} />
            </div>
            <dl className="dept__facts">
              <div><dt>Common challenges</dt>{d.challenges.map((t) => <dd key={t}>{t}</dd>)}</div>
              <div><dt>Where AI applies</dt>{d.applications.map((t) => <dd key={t}>{t}</dd>)}</div>
              <div><dt>What improves</dt>{d.improvements.map((t) => <dd key={t}>{t}</dd>)}</div>
              <div><dt>How EIC helps</dt><dd>{d.help}</dd></div>
            </dl>
          </article>
        ))}
      </div>
    </div>
  );
}
