'use client';

// The scroll layer the client asked for on top of the kit (waived in .taste-skill/waivers.json):
// section headings rise in by line once, three large photographs open with one wipe, photographs drift
// inside their frames, and the hero's photograph zooms slowly as the hero scrolls away. Text never moves
// at another speed than the page; nothing is pinned or smoothed; reduced motion gets none of it.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export default function ScrollFx() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // the dealt moments and the hero move by themselves; every other section heading rises in once
      gsap.utils.toArray<HTMLElement>('main > section:not(.hero):not([data-moment]) h2, footer.closing h2').forEach((h) => {
        SplitText.create(h, {
          type: 'lines',
          mask: 'lines',
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 105,
              duration: 0.8,
              ease: 'power3.out',
              stagger: 0.09,
              scrollTrigger: { trigger: h, start: 'top 88%', once: true },
            }),
        });
      });

      // three large photographs open once from their foot as they come into view (the frame, not the words)
      gsap.utils.toArray<HTMLElement>('#challenge .challenge__photo, #capabilities .frame--photo, #book .book__photo').forEach((frame) => {
        gsap.fromTo(
          frame,
          { clipPath: 'inset(100% 0% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, ease: 'power3.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: frame, start: 'top 82%', once: true } },
        );
      });

      // the hero's photograph eases in a little as the hero scrolls away (its frame clips it)
      const heroImg = document.querySelector<HTMLElement>('.hero__media > img');
      if (heroImg) {
        gsap.fromTo(
          heroImg,
          { scale: 1, yPercent: 0 },
          { scale: 1.12, yPercent: 4, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } },
        );
      }

      // photographs drift a little inside their frame, scrubbed to the scrollbar (the frame clips them)
      gsap.utils.toArray<HTMLElement>('[data-parallax] > img').forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -5, scale: 1.12 },
          { yPercent: 5, scale: 1.12, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } },
        );
      });
    });
  });
  return null;
}
