'use client';

// The department explorer: the names as large tabs with a sliding accent bar, and one card per department
// (today -> what could improve, the flow, where AI applies, how EIC helps). The data is content/home.ts.
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { departments, diagramSpec, site } from '@/content/home';

export default function DepartmentsV2() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const bar = useRef<HTMLSpanElement>(null);
  // the accent bar follows the chosen tab (and its size after a resize or the web font arriving)
  useLayoutEffect(() => {
    const place = () => {
      const t = tabs.current[active];
      if (!t || !bar.current) return;
      bar.current.style.transform = `translateY(${t.offsetTop}px)`;
      bar.current.style.height = `${t.offsetHeight}px`;
    };
    place();
    const ro = new ResizeObserver(place);
    if (tabs.current[active]) ro.observe(tabs.current[active]!);
    return () => ro.disconnect();
  }, [active]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = departments.length;
    const to = { ArrowDown: active + 1, ArrowRight: active + 1, ArrowUp: active - 1, ArrowLeft: active - 1, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const i = (to + n) % n;
    setActive(i);
    tabs.current[i]?.focus();
  };

  return (
    <div className="dx">
      <div className="dx__tabs" role="tablist" aria-label="Departments" aria-orientation="vertical" onKeyDown={onKey}>
        <span className="dx__bar" ref={bar} aria-hidden="true" />
        {departments.map((d, i) => (
          <button
            key={d.id}
            ref={(el) => { tabs.current[i] = el; }}
            type="button"
            role="tab"
            id={`dx-tab-${d.id}`}
            className={`dx__tab${i === active ? ' is-on' : ''}`}
            aria-selected={i === active}
            aria-controls={`dx-panel-${d.id}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
          >
            {d.name}
          </button>
        ))}
      </div>

      <div className="dx__panels">
        {/* every card is rendered so each diagram is drawn once; only the chosen one shows */}
        {departments.map((d, i) => (
          <div
            key={d.id}
            id={`dx-panel-${d.id}`}
            role="tabpanel"
            aria-labelledby={`dx-tab-${d.id}`}
            className="dx__card"
            hidden={i !== active}
          >
            <p className="dx__line">{d.line}</p>
            <div className="dx__shift">
              <div>
                <h3 className="t-label">Today</h3>
                <ul>{d.challenges.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
              <svg className="dx__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg>
              <div>
                <h3 className="t-label">What could improve</h3>
                <ul className="dx__wins">{d.improvements.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            </div>
            <div className="dx__dg">
              <div className="dg" data-diagram={JSON.stringify(diagramSpec(d))} />
            </div>
            <div>
              <h3 className="sr-only">Where AI applies</h3>
              <ul className="dx__chips">{d.applications.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
            <div className="dx__help">
              <p>{d.help}</p>
              <a className="btn btn--secondary" href="#book">{site.primary}</a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
