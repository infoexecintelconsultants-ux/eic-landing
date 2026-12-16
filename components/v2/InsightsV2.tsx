'use client';

// /v2's insights as a bento: one featured reading tile, two smaller ones and the assessment tile.
// Choosing a small tile makes it the featured one; the tiles glide to their new places (GSAP Flip).
// The articles have no pages yet, so a tile features a reading rather than linking to it.
import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { insights } from '@/content/home';

gsap.registerPlugin(Flip);

const src = (id: string) => `/assets/img/${id}.webp`;
const srcset = (id: string) => `/assets/img/${id}-500.webp 500w, /assets/img/${id}-960.webp 960w, /assets/img/${id}.webp 1280w`;

export default function InsightsV2() {
  const [feat, setFeat] = useState(0);
  const grid = useRef<HTMLDivElement>(null);
  const flip = useRef<Flip.FlipState | null>(null);
  const moved = useRef(false);

  const choose = (i: number) => {
    if (i === feat || !grid.current) return;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) flip.current = Flip.getState(grid.current.querySelectorAll('.bx__tile'));
    moved.current = true;
    setFeat(i);
  };

  useLayoutEffect(() => {
    // the chosen tile's button is gone once it is featured: focus moves to its heading
    if (moved.current) { moved.current = false; grid.current?.querySelector<HTMLElement>('.is-big .bx__title')?.focus({ preventScroll: true }); }
    if (!flip.current) return;
    const tl = Flip.from(flip.current, { duration: 0.75, ease: 'power3.inOut', nested: true });
    flip.current = null;
    return () => { tl.kill(); };
  }, [feat]);

  // the featured reading takes the big area; the other two keep their order in the small ones
  const small = insights.map((_, i) => i).filter((i) => i !== feat);
  const area = (i: number) => (i === feat ? 'big' : small.indexOf(i) === 0 ? 'a' : 'b');

  return (
    <div className="bx v2-rise" ref={grid}>
      {insights.map((ins, i) => {
        const big = i === feat;
        return (
          <article key={ins.title} className={`bx__tile bx__tile--photo${big ? ' is-big' : ''}`} style={{ gridArea: area(i) }} data-flip-id={ins.title}>
            <img className="bx__img" src={src(ins.img)} srcSet={srcset(ins.img)} sizes={big ? '(max-width: 767px) 100vw, 50vw' : '(max-width: 767px) 100vw, 25vw'} width={ins.w} height={ins.h} alt={ins.alt} loading="lazy" data-source="stand-in" data-subject="architecture" />
            <div className="bx__body">
              <p className="bx__cat">{ins.cat}</p>
              <h3 className="bx__title" tabIndex={-1}>{ins.title}</h3>
              <p className="bx__line">{ins.line}</p>
            </div>
            {!big && (
              <button type="button" className="bx__hit" onClick={() => choose(i)} aria-label={`Feature the reading: ${ins.title}`}>
                <svg className="bx__go" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" /></svg>
              </button>
            )}
          </article>
        );
      })}
      <a className="bx__tile bx__tile--cta ground-inverse" href="#assessment" style={{ gridArea: 'c' }} data-flip-id="cta">
        <p className="bx__cat">Self-assessment</p>
        <p className="bx__cta-title">Answer five questions and see where your business stands across four areas.</p>
        <span className="bx__cta-go">Take the assessment<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" /></svg></span>
      </a>
    </div>
  );
}
