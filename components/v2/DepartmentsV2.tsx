'use client';

// /v2's department explorer: the names as large tabs with a sliding accent bar, and one card per department
// (today -> with EIC, the flow with pulses running along it, where AI applies, how EIC helps).
// The data is content/home.ts, shared with / (whose components/Departments.tsx stays as it is).
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import gsap from 'gsap';
import { departments, diagramSpec, site } from '@/content/home';

// v2 lets the light run along the lines: one 3.2 s cycle, held still on a phone and under reduced motion by the kit
const spec = (d: (typeof departments)[number]) => ({ ...diagramSpec(d), motion: { cycle: 3.2 } });

export default function DepartmentsV2() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const bar = useRef<HTMLSpanElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const first = useRef(true);
  const root = useRef<HTMLDivElement>(null);

  // on wide screens the page's scroll picks the department (components/v2/MotionV2.tsx pins the section and sends dx:set)
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const set = (e: Event) => setActive((e as CustomEvent<number>).detail);
    el.addEventListener('dx:set', set);
    return () => el.removeEventListener('dx:set', set);
  }, []);

  // a click or key asks the scroll to go there too (MotionV2 answers when the section is pinned)
  const choose = (i: number) => {
    setActive(i);
    root.current?.dispatchEvent(new CustomEvent('dx:go', { detail: i }));
  };

  // the accent bar follows the chosen tab (and its size after a resize or the web font arriving)
  useLayoutEffect(() => {
    const place = () => {
      const t = tabs.current[active];
      if (!t || !bar.current) return;
      bar.current.style.transform = `translateY(${t.offsetTop}px)`;
      bar.current.style.height = `${t.offsetHeight}px`;
    };
    place();
    // on a phone the tabs are one swipeable strip: bring the chosen one into its middle
    const t = tabs.current[active], list = t?.parentElement;
    if (t && list && list.scrollWidth > list.clientWidth) list.scrollTo({ left: t.offsetLeft - (list.clientWidth - t.offsetWidth) / 2, behavior: 'smooth' });
    const ro = new ResizeObserver(place);
    if (tabs.current[active]) ro.observe(tabs.current[active]!);
    return () => ro.disconnect();
  }, [active]);

  // the new card's parts arrive in order (not on first paint, never under reduced motion)
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const p = panels.current[active];
    if (!p) return;
    const tw = gsap.fromTo(p.querySelectorAll('[data-in]'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: 'power3.out', stagger: 0.06, clearProps: 'transform,opacity' });
    return () => { tw.kill(); };
  }, [active]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = departments.length;
    const to = { ArrowDown: active + 1, ArrowRight: active + 1, ArrowUp: active - 1, ArrowLeft: active - 1, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const i = (to + n) % n;
    choose(i);
    tabs.current[i]?.focus();
  };

  return (
    <div className="dx" ref={root}>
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
            onClick={() => choose(i)}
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
            ref={(el) => { panels.current[i] = el; }}
            id={`dx-panel-${d.id}`}
            role="tabpanel"
            aria-labelledby={`dx-tab-${d.id}`}
            className="dx__card"
            hidden={i !== active}
          >
            <div className="dx__shift">
              <div data-in>
                <h3 className="t-label">Today</h3>
                <ul>{d.challenges.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
              <svg className="dx__arrow" viewBox="0 0 24 24" aria-hidden="true" data-in><path d="M4 12h15M13 6l6 6-6 6" /></svg>
              <div data-in>
                <h3 className="t-label">With EIC</h3>
                <ul className="dx__wins">{d.improvements.map((t) => <li key={t}>{t}</li>)}</ul>
              </div>
            </div>
            <div className="dx__dg" data-in>
              <div className="dg" data-diagram={JSON.stringify(spec(d))} />
            </div>
            <div data-in>
              <h3 className="sr-only">Where AI applies</h3>
              <ul className="dx__chips">{d.applications.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
            <div className="dx__help" data-in>
              <p>{d.help}</p>
              <a className="btn btn--secondary" href="#book">{site.primary}</a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
