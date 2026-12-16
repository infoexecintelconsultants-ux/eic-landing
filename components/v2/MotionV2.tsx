'use client';

// All of the homepage's motion. Under reduced motion nothing is built and the page is its static layout.
// Pins and the sideways track run at every width (html.v2-live sets their layouts, compact on a phone); the cursor and
// magnets only on a fine pointer. Departments pin only when its card fits the screen.
// Triggers are created top to bottom so every pin's spacing is counted in the ones after it.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { SplitText } from 'gsap/SplitText';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollSmoother, SplitText, DrawSVGPlugin);
// a phone's address bar showing and hiding is no reason to measure every pin again
ScrollTrigger.config({ ignoreMobileResize: true });
// a phone scrolls ahead of the script: lock a pin a frame early, or the section overshoots and jumps back
if (ScrollTrigger.isTouch === 1) ScrollTrigger.defaults({ anticipatePin: 1 });

const all = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T>(sel) as NodeListOf<T>);
const one = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);

export default function MotionV2() {
  useGSAP(() => {
    const root = document.documentElement;
    const mm = gsap.matchMedia();
    let loading = true;

    mm.add(
      { motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 768px)', fine: '(hover: hover) and (pointer: fine)' },
      (ctx) => {
        const { motion, wide, fine } = ctx.conditions as Record<string, boolean>;
        if (!motion) return;
        const off: (() => void)[] = [];
        let alive = true;

        // never on a touch-only screen, not even with smoothTouch off: its scroll proxy turns pins into transforms that shake
        // behind the native scroll, and after a rebuild (a rotated phone) the departments' snap throws the page to the top
        const smoother = ScrollTrigger.isTouch === 1 ? null : ScrollSmoother.create({ wrapper: '#smooth-wrapper', content: '#smooth-content', smooth: 1.1, effects: wide });
        if (smoother) off.push(() => smoother.kill());
        else {
          // the smoother measures again when the content grows (the assessment's result); without it, do so once scrolling rests
          const ro = new ResizeObserver(() => ScrollTrigger.refresh(true));
          ro.observe(one('#smooth-content')!);
          off.push(() => ro.disconnect());
        }
        const glide = (to: number | HTMLElement, smooth = true) => {
          if (smoother) smoother.scrollTo(to, smooth, 'top top');
          else scrollTo({ top: typeof to === 'number' ? to : (to.closest('.pin-spacer') ?? to).getBoundingClientRect().top + scrollY, behavior: smooth ? 'smooth' : 'instant' });
        };

        // in-page links glide (the skip link keeps its native jump and focus)
        const onClick = (e: MouseEvent) => {
          const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
          if (!a || a.classList.contains('skip-link') || a.hash.length < 2) return;
          const t = document.getElementById(a.hash.slice(1));
          if (!t) return;
          e.preventDefault();
          glide(t);
          history.replaceState(null, '', a.hash);
        };
        document.addEventListener('click', onClick);
        off.push(() => document.removeEventListener('click', onClick));

        root.classList.add('v2-live');
        off.push(() => root.classList.remove('v2-live'));

        // the loader counts while the fonts load, so the splits below measure the real face
        const loader = one('.v2-loader');
        const intro = gsap.timeline();
        if (loader) {
          loader.style.animation = 'none';
          const n = one('.v2-loader__n', loader)!;
          const c = { v: 0 };
          gsap.set(loader, { clipPath: 'inset(0% 0% 0% 0%)' });
          intro
            .to(c, { v: 100, duration: wide ? 1.1 : 0.6, ease: 'power2.inOut', onUpdate: () => { n.textContent = String(Math.round(c.v)); } })
            .to(loader, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.8, ease: 'power4.inOut' })
            .set(loader, { display: 'none' });
          off.push(() => gsap.set(loader, { clearProps: 'all', display: 'none' }));
        }
        intro.pause();

        document.fonts.ready.then(() => {
          if (!alive) return;
          ctx.add(() => {
            build();
            intro.play();
          });
        });

        const navH = () => parseFloat(getComputedStyle(root).getPropertyValue('--nav')) || 72;

        function build() {
          /* ---- 1. hero: the headline assembles; the photograph opens as the hero pins ---- */
          const h1 = SplitText.create('.v2-hero__h1', { type: 'lines,chars', mask: 'lines', linesClass: 'v2-ln' });
          intro
            .from(h1.chars, { yPercent: 135, duration: 1, ease: 'power4.out', stagger: 0.016 }, '-=0.35')
            .from('.v2-hero__foot > *', { y: 28, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1 }, '<0.35')
            .from('.v2-hero__media > img', { scale: 1.3, duration: 1.8, ease: 'power3.out' }, '<-0.4')
            .from('.v2-hero__line', { drawSVG: '0%', duration: 1.4, ease: 'power2.inOut' }, '<0.5')
            .from('.v2-hero__chart circle', { scale: 0, transformOrigin: '50% 50%', duration: 0.4, stagger: 0.25 }, '<0.2');

          const hero = one('.v2-hero')!;
          {
            const slot = one('.v2-hero__slot', hero)!;
            const wrap = one('.v2-hero__grid', hero)!;
            const measure = () => {
              const h = hero.getBoundingClientRect(), s = slot.getBoundingClientRect(), w = wrap.getBoundingClientRect();
              hero.style.setProperty('--st', `${s.top - h.top}px`);
              hero.style.setProperty('--sr', `${h.right - s.right}px`);
              hero.style.setProperty('--sb', `${h.bottom - s.bottom}px`);
              hero.style.setProperty('--sl', `${s.left - h.left}px`);
              hero.style.setProperty('--el', `${w.left - h.left}px`);
            };
            measure();
            ScrollTrigger.addEventListener('refreshInit', measure);
            off.push(() => ScrollTrigger.removeEventListener('refreshInit', measure));
            gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: '+=110%', pin: true, scrub: 1 } })
              .to(hero, { '--open': 1, ease: 'power2.inOut' }, 0)
              .to('.v2-hero .hero__kicker, .v2-hero__h1, .v2-hero__foot', { y: -120, opacity: 0, ease: 'none', stagger: 0.04 }, 0);
          }

          /* ---- 2. marquee: two rows loop both ways; the scroll speeds them, turns them and skews them ---- */
          const tracks = all('.v2-marquee__track');
          const loops = tracks.map((t, i) => gsap.fromTo(t, { xPercent: i ? -50 : 0 }, { xPercent: i ? 0 : -50, duration: 38, ease: 'none', repeat: -1 }));
          const rows = all('.v2-marquee__row');
          let dir = 1;
          ScrollTrigger.create({
            trigger: '.v2-marquee', start: 'top bottom', end: 'bottom top',
            onToggle: (self) => loops.forEach((l) => l.paused(!self.isActive)),
            onUpdate: (self) => {
              const v = self.getVelocity();
              dir = self.direction;
              const boost = dir * (1 + Math.min(Math.abs(v) / 250, 8));
              loops.forEach((l) => {
                gsap.to(l, { timeScale: boost, duration: 0.2, overwrite: true });
                gsap.to(l, { timeScale: dir, duration: 1.2, delay: 0.25 });
              });
              gsap.to(rows, { skewX: gsap.utils.clamp(-8, 8, v / -300), duration: 0.3, overwrite: true });
              gsap.to(rows, { skewX: 0, duration: 0.9, delay: 0.3, ease: 'power3.out' });
            },
          });

          /* ---- 3. challenge: the heading lights up word by word; the symptom cards stack ---- */
          const scrubWords = (el: HTMLElement, start: string, end: string) => {
            const s = SplitText.create(el, { type: 'words' });
            gsap.fromTo(s.words, { opacity: 0.16 }, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: { trigger: el, start, end, scrub: true } });
          };
          scrubWords(one('#challenge-h')!, 'top 85%', 'bottom 50%');

          const cards = all('.v2-stack__card');
          if (cards.length > 1) {
            const last = cards[cards.length - 1];
            const top = (i: number) => navH() + (wide ? 24 : 12) + i * (wide ? 28 : 14);
            cards.slice(0, -1).forEach((c, i) => {
              ScrollTrigger.create({ trigger: c, start: () => `top top+=${top(i)}`, endTrigger: last, end: () => `top top+=${top(cards.length - 1)}`, pin: true, pinSpacing: false });
              gsap.to(c, {
                scale: 1 - (cards.length - 1 - i) * 0.045, ease: 'none',
                scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', endTrigger: last, end: () => `top top+=${top(cards.length - 1)}`, scrub: true },
              });
            });
          }

          /* ---- 4. capabilities: the section pins and the panels travel sideways ---- */
          {
            const sec = one('.v2-hscroll')!;
            const track = one('.v2-hscroll__track', sec)!;
            const dist = () => Math.max(0, track.scrollWidth - (track.parentElement as HTMLElement).clientWidth);
            const slide = gsap.to(track, {
              x: () => -dist(), ease: 'none',
              scrollTrigger: { trigger: sec, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 1, invalidateOnRefresh: true },
            });
            gsap.to('.v2-hscroll__bar > span', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: () => `+=${dist()}`, scrub: true } });
            all('.v2-hscroll__panel', sec).forEach((p) => {
              gsap.from(one('.v2-hscroll__n', p), {
                yPercent: 70, opacity: 0.15, ease: 'none',
                scrollTrigger: { trigger: p, containerAnimation: slide, start: 'left right', end: 'left 45%', scrub: true },
              });
            });
          }

          /* ---- 5. approach: the dark ground opens, then the four stages play inside one pinned screen ---- */
          const appr = one('.v2-approach')!;
          gsap.fromTo(appr, { clipPath: 'inset(3% 3% 0% 3% round 32px)' }, {
            clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
            scrollTrigger: { trigger: appr, start: 'top bottom', end: 'top top', scrub: true },
          });
          const steps = all('.v2-approach__step', appr);
          const pics = all('.v2-approach__pic', appr);
          {
            // the active step carries .is-on (a phone shows only its text), switched where the timeline switches it
            const setOn = (k: number) => steps.forEach((s, j) => s.classList.toggle('is-on', j === k));
            setOn(0);
            gsap.set(steps.slice(1), { opacity: 0.3 });
            gsap.set(pics.slice(1), { clipPath: 'inset(100% 0% 0% 0%)' });
            const tl = gsap.timeline({ scrollTrigger: { trigger: appr, start: 'top top', end: '+=300%', pin: true, scrub: 1,
              onUpdate: (self) => setOn(Math.min(steps.length - 1, Math.floor(self.progress * tl.duration() + 0.35))) } });
            tl.fromTo('.v2-approach__rail-line', { drawSVG: '0%' }, { drawSVG: '100%', ease: 'none', duration: 3 }, 0);
            for (let i = 1; i < steps.length; i++) {
              const at = i - 0.55;
              tl.to(steps[i - 1], { opacity: 0.3, duration: 0.4 }, at)
                .to(steps[i], { opacity: 1, duration: 0.4 }, at)
                .to(pics[i], { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'power2.inOut' }, at)
                .fromTo(one('img', pics[i]), { scale: 1.3 }, { scale: 1, duration: 0.6, ease: 'power2.out' }, at)
                .to('.v2-approach__reel > span', { yPercent: -100 * i, duration: 0.45, ease: 'power3.inOut' }, at);
            }
          }

          /* ---- 6. why: each phrase lights up word by word, then ticks its principle on ---- */
          const phrases = all('.wy__ph');
          const wyRows = all('.wy__p');
          gsap.set(wyRows, { opacity: 0.32, '--on': 0 });
          const why = gsap.timeline({ scrollTrigger: { trigger: '#why', start: 'top 70%', end: 'bottom bottom', scrub: 0.6 } });
          phrases.forEach((ph, k) => {
            const w = SplitText.create(ph, { type: 'words' }).words;
            why.fromTo(w, { opacity: 0.16 }, { opacity: 1, ease: 'none', stagger: 0.12, duration: 0.3 }, k)
              .to(wyRows[k], { opacity: 1, '--on': 1, duration: 0.35, ease: 'power2.out' }, k + 0.55);
          });

          /* ---- 8. departments: the section pins and the scroll walks the tabs, one stop per department ---- */
          const dx = one('.dx');
          const dxSec = one('#departments');
          // a phone pins only when the tallest department's card fits one screen (a short phone keeps the tabs to the touch);
          // from 768px the card sits beside the tabs in a one-screen section
          const tallest = () => {
            const cards = all('.dx__card', dxSec ?? document);
            const shown = cards.find((c) => !c.hidden);
            const base = shown?.offsetHeight ?? 0;
            let max = base;
            cards.forEach((c) => { if (c.hidden) { c.hidden = false; max = Math.max(max, c.offsetHeight); c.hidden = true; } });
            return (dxSec?.offsetHeight ?? 0) - base + max;
          };
          if (dx && dxSec && (wide || tallest() <= innerHeight + 2)) {
            const n = all('.dx__tab', dx).length;
            let cur = 0;
            const st = ScrollTrigger.create({
              trigger: '#departments', start: 'top top', end: () => `+=${innerHeight * 0.55 * (n - 1)}`, pin: true,
              snap: { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.5 }, delay: 0.08, ease: 'power1.inOut' },
              onUpdate: (self) => {
                const i = Math.round(self.progress * (n - 1));
                if (i !== cur) { cur = i; dx.dispatchEvent(new CustomEvent('dx:set', { detail: i })); }
              },
            });
            const go = (e: Event) => {
              const i = (e as CustomEvent<number>).detail;
              cur = i;
              glide(st.start + ((st.end - st.start) * i) / (n - 1));
            };
            dx.addEventListener('dx:go', go);
            off.push(() => dx.removeEventListener('dx:go', go));
          }

          /* ---- reveals used through the rest of the page (made after the pins, so their places count them) ---- */
          all('.v2-lines').forEach((h) => {
            SplitText.create(h, {
              type: 'lines', mask: 'lines', linesClass: 'v2-ln', autoSplit: true,
              onSplit: (self) => gsap.from(self.lines, { yPercent: 130, duration: 0.9, ease: 'power3.out', stagger: 0.09, scrollTrigger: { trigger: h, start: 'top 88%', once: true } }),
            });
          });
          all('.v2-rise').forEach((g) => {
            gsap.from(g.children, { y: 36, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, scrollTrigger: { trigger: g, start: 'top 85%', once: true } });
          });
          all('.v2-reveal').forEach((f) => {
            gsap.timeline({ scrollTrigger: { trigger: f, start: 'top 88%', once: true } })
              .from(f, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.1, ease: 'power4.inOut' })
              .from(one('img', f), { scale: 1.35, duration: 1.5, ease: 'power3.out' }, 0);
          });
          all('[data-parallax] > img').forEach((img) => {
            gsap.fromTo(img, { yPercent: -7, scale: 1.16 }, {
              yPercent: 7, scale: 1.16, ease: 'none',
              scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
            });
          });

          /* ---- 11. the closing wordmark rises letter by letter as the page ends ---- */
          const giant = SplitText.create('.v2-giant', { type: 'chars' });
          gsap.from(giant.chars, {
            yPercent: 100, ease: 'none', stagger: 0.12,
            scrollTrigger: { trigger: '.v2-giant', start: 'top bottom', end: 'clamp(top 55%)', scrub: true },
          });

          /* ---- the page's progress along the top ---- */
          gsap.to('.v2-progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

          // the pins were added after the smoother measured the page: measure everything once more
          ScrollTrigger.refresh();

          // the browser went to the address's #section before the pins made the page longer: go again, but not on a later rebuild
          const target = loading && document.getElementById(location.hash.slice(1));
          loading = false;
          if (target) glide(target, false);
        }

        /* ---- cursor and magnetic buttons: a fine pointer only ---- */
        if (fine) {
          const cur = one('.v2-cursor');
          if (cur) {
            root.classList.add('v2-cursor-on');
            const xTo = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' });
            const yTo = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
            const move = (e: PointerEvent) => {
              xTo(e.clientX);
              yTo(e.clientY);
              cur.classList.add('is-on');
              const t = e.target as Element;
              const link = !!t.closest?.('a, button, select, label, input, textarea, [role="button"]');
              cur.classList.toggle('is-link', link);
              cur.classList.toggle('is-media', !link && !!t.closest?.('img, figure'));
            };
            const leave = () => cur.classList.remove('is-on');
            addEventListener('pointermove', move);
            document.documentElement.addEventListener('pointerleave', leave);
            off.push(() => {
              removeEventListener('pointermove', move);
              document.documentElement.removeEventListener('pointerleave', leave);
              root.classList.remove('v2-cursor-on');
            });
          }
          all('.btn').forEach((b) => {
            const pull = (e: PointerEvent) => {
              const r = b.getBoundingClientRect();
              gsap.to(b, { '--mx': `${(e.clientX - r.left - r.width / 2) * 0.28}px`, '--my': `${(e.clientY - r.top - r.height / 2) * 0.4}px`, duration: 0.4, ease: 'power3.out', overwrite: 'auto' });
            };
            const back = () => gsap.to(b, { '--mx': '0px', '--my': '0px', duration: 0.7, ease: 'elastic.out(1, 0.4)', overwrite: 'auto' });
            b.addEventListener('pointermove', pull);
            b.addEventListener('pointerleave', back);
            off.push(() => { b.removeEventListener('pointermove', pull); b.removeEventListener('pointerleave', back); });
          });
        }

        return () => {
          alive = false;
          off.forEach((f) => f());
        };
      },
    );
  });
  return null;
}
