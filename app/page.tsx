import type { Metadata } from 'next';
import Logo from '@/components/Logo';
import Assessment from '@/components/Assessment';
import Departments from '@/components/Departments';
import ScrollFx from '@/components/ScrollFx';
import { capabilities, insights, principles, site, stages, symptoms } from '@/content/home';
import { jsonLd } from '@/content/seo';

export const metadata: Metadata = { alternates: { canonical: '/' } };

/* type: service
   deal: hero split (dealt 3rd: photo and film did not fit a white editorial hero with no film), nav nav-centre,
         close close-type, footer footer-columns, rhythm dark-band (the approach), buttons block, mark stack, grounds none
   palette: the client's own (start.mjs brand): white, deep navy, charcoal, muted blue; type schibsted (dealt 2nd:
         the brief asks for a modern sans-serif)
   moments: photo-chapters in #approach (the four stages, one photograph each, uncovering the last; swapped
            from the dealt pinned-chapters at the client's ask for a bigger sticky scroll; the two never share a page),
            word-highlight in #why (the positioning statement lights up as it is read)
   extra motion (waived, the client's brief): section headings rise in by line, three photographs open with one wipe,
            photographs drift in their frames, the hero photograph zooms as the hero scrolls away */

const src = (id: string) => `/assets/img/${id}.webp`;
const srcset = (id: string, big = 1280) =>
  `/assets/img/${id}-500.webp 500w, /assets/img/${id}-960.webp 960w, /assets/img/${id}.webp ${big}w`;

const Arrow = () => (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <header className="nav nav--centre">
        <div className="wrap nav__bar">
          <a className="skip-link" href="#top">Skip to content</a>
          <a className="nav__logo" href="#top"><Logo /></a>
          <nav className="nav__links" aria-label="Main">
            <div className="nav__item"><a className="nav__link" href="#why">Our firm</a></div>
            <div className="nav__item">
              <a className="nav__link" href="#capabilities">
                Capabilities{' '}
                <svg className="chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </a>
              <div className="nav__menu">
                <div className="wrap grid">
                  <div className="menu-col span-3">
                    <p className="t-label">Advice</p>
                    <a href="#capabilities">AI strategy and advisory<span>Where AI creates value</span></a>
                    <a href="#capabilities">AI readiness and discovery<span>Workshops on teams and data</span></a>
                    <a href="#capabilities">Fractional AI consulting<span>Senior advice, part time</span></a>
                  </div>
                  <div className="menu-col span-3">
                    <p className="t-label">Build</p>
                    <a href="#capabilities">Workflow automation<span>Repetitive work taken out</span></a>
                    <a href="#capabilities">AI agents and copilots<span>Assistants for your processes</span></a>
                    <a href="#capabilities">Decision intelligence<span>Information into decisions</span></a>
                  </div>
                  <div className="menu-col span-3">
                    <p className="t-label">Start here</p>
                    <a href="#assessment">Self-assessment<span>Five questions, one snapshot</span></a>
                    <a href="#departments">AI by department<span>Seven departments, side by side</span></a>
                  </div>
                </div>
              </div>
            </div>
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

      <main id="top">
        {/* 1. HERO: split, the text left on white, the photograph right with the framework as its float card */}
        <section className="hero hero--split" data-enter aria-labelledby="hero-h">
          <div className="wrap">
            <div className="hero-text grid hero__grid">
              <div className="hero__text span-5">
                <p className="hero__kicker"><span className="dot" aria-hidden="true" />{site.fullName}</p>
                <h1 id="hero-h">AI consulting for growing businesses</h1>
                <p className="hero__lead">
                  Better business decisions and smarter operations. We find where AI pays off, design the change and put it to work in four stages.
                </p>
                <div className="btn-row">
                  <a className="btn btn--primary" href="#book">{site.primary}<Arrow /></a>
                  <a className="btn btn--secondary" href="#assessment">Take the assessment</a>
                </div>
              </div>
              <div className="hero__media span-6 start-7">
                <img
                  src={src('photo-f62142892')}
                  srcSet={`${srcset('photo-f62142892', 1920)}, /assets/img/photo-f62142892-1280.webp 1280w`}
                  sizes="(max-width: 1023px) 100vw, 75vw"
                  width={1920}
                  height={1280}
                  alt="A glass office tower seen from street level, its two wings rising to a pale sky"
                  style={{ ['--ly-pos' as string]: '50% 50%' }}
                  fetchPriority="high"
                  data-source="stand-in"
                  data-subject="office building"
                />
                <div className="ly-float hero__chart">
                  <div className="ly-float__row"><span>The EIC framework</span><span>4 stages</span></div>
                  <svg viewBox="0 0 252 64" aria-hidden="true" className="hero__line">
                    <path className="hero__line-base" d="M6 56H246" />
                    <path className="hero__line-path" d="M6 54 C40 52 60 46 84 40 S 140 30 168 22 S 220 10 246 8" />
                    <circle cx="6" cy="54" r="3.5" /><circle cx="86" cy="40" r="3.5" /><circle cx="166" cy="22" r="3.5" /><circle cx="246" cy="8" r="3.5" />
                  </svg>
                  <div className="ly-float__title hero__stages"><span>Discover</span><span>Design</span><span>Implement</span><span>Measure</span></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. THE BUSINESS CHALLENGE: the head, one wide photograph, the four symptoms in a row */}
        <section className="section" id="challenge" aria-labelledby="challenge-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="challenge-h">Your business is growing. <span className="muted">Are your systems keeping up?</span></h2>
              <p>Growth adds customers, people and data faster than most systems were built to carry.</p>
            </div>
            <div className="frame frame--photo challenge__photo" data-parallax>
              <img className="frame__img" src={src('photo-f61804277')} srcSet={srcset('photo-f61804277')} sizes="(max-width: 1023px) 100vw, 1280px" width={1280} height={853} alt="A hand writing in a lined notebook with a sharpened pencil, shavings on the page" loading="lazy" data-source="stand-in" data-subject="notes by hand" />
            </div>
            <ul className="grid challenge__list">
              {symptoms.map((s) => (
                <li key={s.name} className="span-3">
                  <h3>{s.name}</h3>
                  <p>{s.line}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 3. WHAT EIC DOES: services-list beside one photograph */}
        <section className="section" id="capabilities" aria-labelledby="capabilities-h">
          <div className="wrap">
            <div className="grid grid--top fill">
              <div className="span-5">
                <div className="section-head">
                  <h2 id="capabilities-h">Intelligence that moves business forward</h2>
                </div>
                <ul className="rows">
                  {capabilities.map((c) => (
                    <li key={c.name}><span className="rows__name">{c.name}</span><p>{c.line}</p></li>
                  ))}
                </ul>
              </div>
              <div className="frame frame--photo frame--fill span-6 start-7" data-parallax>
                <img className="frame__img" src={src('photo-f62127338')} srcSet={srcset('photo-f62127338')} sizes="(max-width: 639px) 160vw, (max-width: 1023px) 100vw, 50vw" width={1280} height={1910} alt="White angular walls and dark beams meeting under a skylight" loading="lazy" data-source="stand-in" data-subject="architecture" />
              </div>
            </div>
          </div>
        </section>

        {/* 4. BUSINESS ASSESSMENT: five questions, one indicative snapshot */}
        <section className="section" id="assessment" aria-labelledby="assessment-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="assessment-h">How intelligent is your business? <span className="muted">Five questions to find out.</span></h2>
              <p>Answer five questions about how you work today. You get an indicative snapshot across four areas: a starting point for a conversation, not a formal audit.</p>
            </div>
            <Assessment />
          </div>
        </section>

        {/* 5. HOW WE TRANSFORM: the photo-chapters moment on the dark band; one photograph per stage, each
            uncovering the last while the section holds (the moment sets its own height) */}
        <section className="section ground-inverse" id="approach" data-moment="photo-chapters" aria-labelledby="approach-h">
          <div className="wrap mo-ph">
            <div className="mo-ph__head">
              <h2 id="approach-h">From business challenges to intelligent solutions</h2>
              <p>The EIC framework: four stages, the same on every engagement, from the first workshop to a measured result.</p>
            </div>
            <ol className="mo-ph__list">
              {stages.map((s) => (
                <li key={s.title} className="mo-ph__ch">
                  <figure className="mo-ph__pic">
                    <img src={src(s.img)} srcSet={srcset(s.img)} sizes="(max-width: 639px) 200vw, 100vw" alt={s.alt} width={s.w} height={s.h} loading="lazy" data-source="stand-in" data-subject="work in progress" />
                  </figure>
                  <h3>{s.title}</h3>
                  <p>{s.line}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 6. BUSINESS APPLICATIONS: explore AI by department, one still diagram a department */}
        <section className="section" id="departments" aria-labelledby="departments-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="departments-h">Imagine what your business could do better</h2>
            </div>
            <Departments />
          </div>
        </section>

        {/* 7. WHY EIC: the dealt word-highlight statement */}
        <section className="section statement" id="why" data-moment="word-highlight" aria-label="Why business owners work with EIC">
          <div className="wrap">
            <p className="t-label">Why business owners work with EIC</p>
            <p className="mo-wh__text">
              We start with <strong>your business</strong>, not with technology. We learn how you sell, serve and decide, and only then choose where AI belongs. Every recommendation is tied to a result you can measure.
            </p>
            <ul className="grid why__list">
              {principles.map((p) => (
                <li key={p.name} className="span-3"><h3>{p.name}</h3><p>{p.line}</p></li>
              ))}
            </ul>
          </div>
        </section>

        {/* 8. INSIGHTS AND PERSPECTIVES: three reading cards, unlinked until the Insights page exists */}
        <section className="section" id="insights" aria-labelledby="insights-h">
          <div className="wrap">
            <div className="section-head">
              <h2 id="insights-h">Understanding what comes next in business</h2>
              <p>Short, practical reading for owners and leadership teams on where AI fits in a business.</p>
            </div>
            <div className="grid">
              {insights.map((i) => (
                <article key={i.title} className="card card--open span-4 m-nolift insight">
                  <div className="panel panel--top insight__pic" data-parallax>
                    <img className="frame__img" src={src(i.img)} srcSet={srcset(i.img)} sizes="(max-width: 1023px) 100vw, 33vw" width={i.w} height={i.h} alt={i.alt} loading="lazy" data-source="stand-in" data-subject="architecture" />
                  </div>
                  <p className="t-label muted">{i.cat}</p>
                  <h3>{i.title}</h3>
                  <p>{i.line}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 9. FINAL CONVERSION: the enquiry form (a mailto stand-in until the client gives a form address) */}
        <section className="section" id="book" aria-labelledby="book-h">
          <div className="wrap">
            <div className="grid grid--top">
              <div className="span-5">
                <div className="section-head">
                  <h2 id="book-h">Your next business advantage starts with a conversation</h2>
                  <p>Tell us where your business is today and what you want to improve. We use your answers to plan the first consultation.</p>
                </div>
                <div className="frame frame--photo book__photo" data-parallax>
                  <img className="frame__img" src={src('photo-f61683388')} srcSet={srcset('photo-f61683388')} sizes="(max-width: 639px) 200vw, (max-width: 1023px) 100vw, 40vw" width={1280} height={859} alt="An open-plan office floor with tall factory windows, one person at a desk among empty chairs" loading="lazy" data-source="stand-in" data-subject="office floor" />
                </div>
              </div>
              <form className="form book__form span-6 start-7" action={site.mailto} method="post" encType="text/plain" data-endpoint="" noValidate>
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

      <footer className="footer closing" id="contact" aria-labelledby="close-h">
        <div className="wrap">
          <div className="closing__cta close--type">
            <div className="section-head">
              <h2 id="close-h">Practical AI, built for growing businesses</h2>
              <p className="t-lead">Start with a consultation on how your business runs today.</p>
            </div>
            <a className="btn btn--primary btn--xl" href="#book">{site.primary}<Arrow /></a>
          </div>
          <div className="closing__links">
            <div className="grid">
              <div className="span-4 stack-4">
                <a className="nav__logo" href="#top"><Logo /></a>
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
        </div>
      </footer>

      <nav className="actionbar" aria-label="Quick actions">
        <a className="btn btn--primary" href="#book">{site.primary}</a>
      </nav>

      <ScrollFx />
    </>
  );
}
