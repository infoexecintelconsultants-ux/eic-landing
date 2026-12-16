import type { Metadata } from 'next';
import Assessment from '@/components/Assessment';
import DepartmentsV2 from '@/components/v2/DepartmentsV2';
import InsightsV2 from '@/components/v2/InsightsV2';
import MotionV2 from '@/components/v2/MotionV2';
import { capabilities, principles, site, stages, symptoms } from '@/content/home';
import './v2.css';

/* type: service, v2 (the motion showcase the client asked for, beside the restrained page at /)
   motion: preloader, pinned hero whose photograph opens to full bleed, velocity marquee, word scrub,
           stacked symptom cards, horizontal capabilities, pinned four-stage story, scroll-driven departments, an insights bento,
           giant closing wordmark; smooth scroll, cursor and magnetic buttons on fine pointers.
   Everything rests under reduced motion; on a phone the pins and the sideways track fall back to a column. */

export const metadata: Metadata = {
  title: 'EIC: AI consulting for growing businesses (v2)',
  description:
    'Executive Intelligence Consultant helps founders and leadership teams find where AI improves their business, then designs, builds and measures the change.',
};

const src = (id: string) => `/assets/img/${id}.webp`;
const srcset = (id: string, big = 1280) =>
  `/assets/img/${id}-500.webp 500w, /assets/img/${id}-960.webp 960w, /assets/img/${id}.webp ${big}w`;
const nn = (i: number) => String(i + 1).padStart(2, '0');
// the statement in four phrases, one for each principle in content/home.ts, in the same order
const whyPhrases = [
  'We start with your business, not with technology.',
  'We learn how you sell, serve and decide,',
  'and only then choose where AI belongs.',
  'Every recommendation is tied to a result you can measure.',
];

const Arrow = () => (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);

const Logo = () => (
  <a className="nav__logo" href="#top">
    <span className="mark" data-mark="stack" aria-hidden="true" />
    {site.name}
  </a>
);

export default function HomeV2() {
  const words = capabilities.map((c) => c.name);
  return (
    <>
      <div className="v2-loader" aria-hidden="true">
        <span className="v2-loader__name"><span className="mark" data-mark="stack" />{site.fullName}</span>
        <span className="v2-loader__n">0</span>
      </div>
      <div className="v2-progress" aria-hidden="true" />
      <div className="v2-cursor" aria-hidden="true" />

      <header className="nav nav--centre">
        <div className="wrap nav__bar">
          <a className="skip-link" href="#top">Skip to content</a>
          <Logo />
          <nav className="nav__links" aria-label="Main">
            <div className="nav__item"><a className="nav__link" href="#why">Our firm</a></div>
            <div className="nav__item"><a className="nav__link" href="#capabilities">Capabilities</a></div>
            <div className="nav__item"><a className="nav__link" href="#approach">Our approach</a></div>
            <div className="nav__item"><a className="nav__link" href="#insights">Insights</a></div>
          </nav>
          <div className="nav__actions">
            <a className="btn btn--primary" href="#book">{site.primary}</a>
          </div>
          <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          </button>
        </div>
      </header>

      <div id="smooth-wrapper" className="v2">
        <div id="smooth-content">
          <main id="top">
            {/* 1. HERO: the headline set large; the photograph opens from a card to full bleed as the page scrolls */}
            <section className="hero v2-hero" aria-labelledby="hero-h">
              <div className="wrap v2-hero__grid">
                <p className="hero__kicker"><span className="dot" aria-hidden="true" />{site.fullName}</p>
                <h1 id="hero-h" className="v2-hero__h1">AI consulting for growing businesses</h1>
                <div className="v2-hero__foot">
                  <p className="hero__lead">
                    Better business decisions and smarter operations. We find where AI pays off, design the change and put it to work in four stages.
                  </p>
                  <div className="btn-row">
                    <a className="btn btn--primary" href="#book">{site.primary}<Arrow /></a>
                    <a className="btn btn--secondary" href="#assessment">Take the assessment</a>
                  </div>
                </div>
                <div className="v2-hero__slot">
                  <div className="v2-hero__media">
                    <img
                      src={src('photo-f62142892')}
                      srcSet={`${srcset('photo-f62142892', 1920)}, /assets/img/photo-f62142892-1280.webp 1280w`}
                      sizes="100vw"
                      width={1920}
                      height={1280}
                      alt="A glass office tower seen from street level, its two wings rising to a pale sky"
                      fetchPriority="high"
                      data-source="stand-in"
                      data-subject="office building"
                    />
                    <div className="ly-float v2-hero__chart">
                      <div className="ly-float__row"><span>The EIC framework</span><span>4 stages</span></div>
                      <svg viewBox="0 0 252 64" aria-hidden="true" className="hero__line">
                        <path className="hero__line-base" d="M6 56H246" />
                        <path className="v2-hero__line" d="M6 54 C40 52 60 46 84 40 S 140 30 168 22 S 220 10 246 8" />
                        <circle cx="6" cy="54" r="3.5" /><circle cx="86" cy="40" r="3.5" /><circle cx="166" cy="22" r="3.5" /><circle cx="246" cy="8" r="3.5" />
                      </svg>
                      <div className="ly-float__title hero__stages"><span>Discover</span><span>Design</span><span>Implement</span><span>Measure</span></div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. MARQUEE: the six capabilities run both ways, faster with the scroll */}
            <section className="v2-marquee" aria-label="Capabilities in brief">
              <ul className="sr-only">
                {words.map((w) => <li key={w}>{w}</li>)}
              </ul>
              {[0, 1].map((row) => (
                <div key={row} className={`v2-marquee__row${row ? ' v2-marquee__row--rev' : ''}`} aria-hidden="true">
                  <div className="v2-marquee__track">
                    {[0, 1].map((copy) => (
                      <span key={copy} className="v2-marquee__set">
                        {(row ? [...words].reverse() : words).map((w) => (
                          <span key={w} className="v2-marquee__item">{w}<span className="mark" data-mark="stack" /></span>
                        ))}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </section>

            {/* 3. THE BUSINESS CHALLENGE: the heading lights up word by word, the symptoms stack as cards */}
            <section className="v2-challenge" id="challenge" aria-labelledby="challenge-h">
              <div className="wrap">
                <div className="v2-challenge__head">
                  <h2 id="challenge-h" className="v2-scrub">Your business is growing. Are your systems keeping up?</h2>
                  <p className="t-lead muted">Growth adds customers, people and data faster than most systems were built to carry.</p>
                </div>
                <div className="v2-challenge__photo" data-parallax>
                  <img src={src('photo-f61804277')} srcSet={srcset('photo-f61804277')} sizes="100vw" width={1280} height={853} alt="A hand writing in a lined notebook with a sharpened pencil, shavings on the page" loading="lazy" data-source="stand-in" data-subject="notes by hand" />
                </div>
                <ol className="v2-stack">
                  {symptoms.map((s, i) => (
                    <li key={s.name} className={`v2-stack__card${i % 2 ? ' ground-inverse' : ''}`} style={{ ['--i' as string]: i }}>
                      <span className="v2-stack__n">{nn(i)}</span>
                      <h3>{s.name}</h3>
                      <p>{s.line}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {/* 4. WHAT EIC DOES: the section pins and six capability panels travel sideways */}
            <section className="v2-hscroll" id="capabilities" aria-labelledby="capabilities-h">
              <div className="wrap">
                <div className="v2-hscroll__track">
                  <div className="v2-hscroll__intro">
                    <h2 id="capabilities-h">Intelligence that moves business forward</h2>
                    <p className="t-lead muted">Six ways we work with a business, from the first workshop to a team that runs its own AI.</p>
                    <div className="v2-hscroll__photo" data-parallax>
                      <img src={src('photo-f62127338')} srcSet={srcset('photo-f62127338')} sizes="(max-width: 767px) 100vw, 30vw" width={1280} height={1910} alt="White angular walls and dark beams meeting under a skylight" loading="lazy" data-source="stand-in" data-subject="architecture" />
                    </div>
                  </div>
                  {capabilities.map((c, i) => (
                    <article key={c.name} className={`v2-hscroll__panel${i % 2 ? ' ground-inverse' : ''}`}>
                      <span className="v2-hscroll__n">{nn(i)}</span>
                      <div>
                        <h3>{c.name}</h3>
                        <p>{c.line}</p>
                      </div>
                    </article>
                  ))}
                </div>
                <div className="v2-hscroll__bar" aria-hidden="true"><span /></div>
              </div>
            </section>

            {/* 5. HOW WE TRANSFORM: the four stages as one pinned story on the dark ground */}
            <section className="v2-approach ground-inverse" id="approach" aria-labelledby="approach-h">
              <div className="wrap v2-approach__grid">
                <div className="v2-approach__text">
                  <h2 id="approach-h">From business challenges to intelligent solutions</h2>
                  <div className="v2-approach__steps">
                    <svg className="v2-approach__rail" viewBox="0 0 12 400" preserveAspectRatio="none" aria-hidden="true">
                      <path className="v2-approach__rail-base" d="M6 0V400" />
                      <path className="v2-approach__rail-line" d="M6 0V400" />
                    </svg>
                    <ol>
                      {stages.map((s) => (
                        <li key={s.title} className="v2-approach__step">
                          <h3>{s.title}</h3>
                          <p>{s.line}</p>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
                <div className="v2-approach__side">
                  <div className="v2-approach__num" aria-hidden="true">
                    <span className="v2-approach__reel">{stages.map((_, i) => <span key={i}>{nn(i)}</span>)}</span>
                    <span className="muted">/04</span>
                  </div>
                  <div className="v2-approach__pics">
                    {stages.map((s) => (
                      <figure key={s.title} className="v2-approach__pic">
                        <img src={src(s.img)} srcSet={srcset(s.img)} sizes="(max-width: 767px) 50vw, 45vw" alt={s.alt} width={s.w} height={s.h} loading="lazy" data-source="stand-in" data-subject="work in progress" />
                      </figure>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* 6. WHY EIC: each phrase of the statement lights up in turn and ticks its principle on the right */}
            <section className="section v2-why" id="why" aria-label="Why business owners work with EIC">
              <div className="wrap wy">
                <div className="wy__say">
                  <p className="t-label">Why business owners work with EIC</p>
                  <p className="wy__text">
                    {whyPhrases.map((t, k) => <span key={k} className="wy__ph" data-k={k}>{t} </span>)}
                  </p>
                </div>
                <ul className="wy__list">
                  {principles.map((p, k) => (
                    <li key={p.name} className="wy__p" data-k={k}>
                      <span className="wy__tick" aria-hidden="true">
                        <svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" /></svg>
                      </span>
                      <div>
                        <h3>{p.name}</h3>
                        <p>{p.line}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* 7. BUSINESS ASSESSMENT */}
            <section className="section" id="assessment" aria-labelledby="assessment-h">
              <div className="wrap">
                <div className="section-head">
                  <h2 id="assessment-h" className="v2-lines">How intelligent is your business? <span className="muted">Five questions to find out.</span></h2>
                  <p>Answer five questions about how you work today. You get an indicative snapshot across four areas: a starting point for a conversation, not a formal audit.</p>
                </div>
                <Assessment />
              </div>
            </section>

            {/* 8. BUSINESS APPLICATIONS */}
            <section className="section" id="departments" aria-labelledby="departments-h">
              <div className="wrap">
                <div className="section-head">
                  <h2 id="departments-h" className="v2-lines">Imagine what your business could do better</h2>
                </div>
                <DepartmentsV2 />
              </div>
            </section>

            {/* 9. INSIGHTS: a bento; choosing a small reading makes it the featured one */}
            <section className="section" id="insights" aria-labelledby="insights-h">
              <div className="wrap">
                <div className="section-head">
                  <h2 id="insights-h" className="v2-lines">Understanding what comes next in business</h2>
                  <p>Short, practical reading for owners and leadership teams on where AI fits in a business.</p>
                </div>
                <InsightsV2 />
              </div>
            </section>

            {/* 10. FINAL CONVERSION: the enquiry form (a mailto stand-in until the client gives a form address) */}
            <section className="section" id="book" aria-labelledby="book-h">
              <div className="wrap">
                <div className="grid grid--top">
                  <div className="span-5">
                    <div className="section-head">
                      <h2 id="book-h" className="v2-lines">Your next business advantage starts with a conversation</h2>
                      <p>Tell us where your business is today and what you want to improve. We use your answers to plan the first consultation.</p>
                    </div>
                    <div className="frame frame--photo book__photo" data-parallax>
                      <img className="frame__img" src={src('photo-f61683388')} srcSet={srcset('photo-f61683388')} sizes="(max-width: 639px) 200vw, (max-width: 1023px) 100vw, 40vw" width={1280} height={859} alt="An open-plan office floor with tall factory windows, one person at a desk among empty chairs" loading="lazy" data-source="stand-in" data-subject="office floor" />
                    </div>
                  </div>
                  <form className="form book__form span-6 start-7 v2-rise" action={site.mailto} method="post" encType="text/plain" data-endpoint="" noValidate>
                    <div className="field"><label htmlFor="f-name">Name</label>
                      <input id="f-name" name="name" type="text" autoComplete="name" required aria-describedby="f-name-err" />
                      <p className="field__error" id="f-name-err" hidden>Write the name we should use.</p></div>
                    <div className="field"><label htmlFor="f-email">Business email</label>
                      <input id="f-email" name="email" type="email" autoComplete="email" inputMode="email" required aria-describedby="f-email-err" />
                      <p className="field__error" id="f-email-err" hidden>Write an email address with an @, like name@company.com.</p></div>
                    <div className="field"><label htmlFor="f-company">Company</label>
                      <input id="f-company" name="company" type="text" autoComplete="organization" required aria-describedby="f-company-err" />
                      <p className="field__error" id="f-company-err" hidden>Write your company’s name.</p></div>
                    <div className="field"><label htmlFor="f-industry">Industry</label>
                      <input id="f-industry" name="industry" type="text" autoComplete="off" aria-describedby="f-industry-err" />
                      <p className="field__error" id="f-industry-err" hidden>Write your industry in a few words.</p></div>
                    <div className="field"><label htmlFor="f-size">Company size</label>
                      <select id="f-size" name="size" defaultValue="" aria-describedby="f-size-err">
                        <option value="" disabled>Choose a size</option>
                        <option>1 to 10 people</option>
                        <option>11 to 50 people</option>
                        <option>51 to 200 people</option>
                        <option>More than 200 people</option>
                      </select>
                      <p className="field__error" id="f-size-err" hidden>Choose how many people work at your company.</p></div>
                    <div className="field field--full"><label htmlFor="f-challenge">Main challenge</label>
                      <textarea id="f-challenge" name="challenge" rows={3} aria-describedby="f-challenge-err" />
                      <p className="field__error" id="f-challenge-err" hidden>Write a line about what you want to improve.</p></div>
                    <div className="btn-row"><button className="btn btn--primary" type="submit">{site.primary}</button></div>
                    <p className="form__status" role="status" data-form-status />
                    <p className="t-small muted">We reply by email to arrange a time.</p>
                  </form>
                </div>
              </div>
            </section>
          </main>

          <footer className="footer closing v2-footer" id="contact" aria-labelledby="close-h">
            <div className="wrap">
              <div className="closing__cta close--type">
                <div className="section-head">
                  <h2 id="close-h" className="v2-lines">Practical AI, built for growing businesses</h2>
                  <p className="t-lead">Start with a consultation on how your business runs today.</p>
                </div>
                <a className="btn btn--primary btn--xl" href="#book">{site.primary}<Arrow /></a>
              </div>
              <div className="closing__links">
                <div className="grid">
                  <div className="span-4 stack-4">
                    <Logo />
                    <p className="footer__lede">AI and business transformation consulting</p>
                  </div>
                  <div className="span-2 footer__col"><h3>Our firm</h3><ul><li><a href="#why">Why EIC</a></li><li><a href="#approach">Our approach</a></li></ul></div>
                  <div className="span-2 footer__col"><h3>Capabilities</h3><ul><li><a href="#capabilities">Services</a></li><li><a href="#departments">Solutions</a></li></ul></div>
                  <div className="span-2 footer__col"><h3>Insights</h3><ul><li><a href="#insights">Perspectives</a></li><li><a href="#assessment">Self-assessment</a></li></ul></div>
                  <div className="span-2 footer__col"><h3>Contact</h3><ul><li><a href="#book">Enquiry form</a></li><li><a href="#contact">Contact</a></li></ul></div>
                </div>
                <div className="footer__legal">
                  <span>&copy; 2026 {site.fullName}</span>
                  <div className="socials" />
                  <a className="credits" href="credits.html">Photographs via Wikimedia Commons</a>
                </div>
              </div>
              <p className="v2-giant" aria-hidden="true">{site.name}</p>
            </div>
          </footer>
        </div>
      </div>

      <nav className="actionbar" aria-label="Quick actions">
        <a className="btn btn--primary" href="#book">{site.primary}</a>
      </nav>

      <MotionV2 />
    </>
  );
}
