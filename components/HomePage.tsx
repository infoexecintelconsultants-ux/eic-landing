import type { CSSProperties, ReactNode } from 'react';
import Assessment from '@/components/Assessment';
import EnquiryForm from '@/components/EnquiryForm';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import DepartmentsV2 from '@/components/v2/DepartmentsV2';
import Wave from '@/components/Wave';
import { capabilities, challenges, diagramSpec, leaders, site, solutions, stages } from '@/content/home';
import { live } from '@/content/insights';
import { jsonLd } from '@/content/seo';
import '@/app/v2.css';

const src = (id: string) => `/assets/img/${id}.webp`;
const srcset = (id: string, big = 1280) =>
  `/assets/img/${id}-500.webp 500w, /assets/img/${id}-960.webp 960w, /assets/img/${id}.webp ${big}w`;
const icon = (name: string) => ({ '--icon': `url(/assets/icons/${name}.svg)` }) as CSSProperties;
const stageIcons = ['ui-target', 'ui-pen-line', 'ui-workflow', 'ui-chart-column'];
const capabilityIcons = ['ui-target', 'ui-chart-pie', 'ui-workflow', 'ui-message-circle', 'ui-list-checks', 'ui-users'];

const Arrow = () => (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);

const Head = ({ id, title, children }: { id: string; title: string; children?: ReactNode }) => (
  <div className="section-head">
    <h2 id={id}>{title}</h2>
    {children && <p>{children}</p>}
  </div>
);

export default function HomePage({ navy = false }: { navy?: boolean }) {
  const articles = live();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <SiteHeader base="" dark={navy} />

      <main id="top">
        <section className={`hero hero--split${navy ? ' hero--wave ground-inverse' : ''}`} data-enter aria-labelledby="hero-h">
          {navy && <Wave />}
          <div className="wrap">
            <div className="hero-text grid hero__grid">
              <div className={`hero__text ${navy ? 'span-7' : 'span-6'}`}>
                <p className="hero__kicker">{!navy && <span className="dot" aria-hidden="true" />}Business Intelligence &amp; AI Consulting Firm</p>
                <p className="hero__motto">Strategy. Intelligence. Transformation.</p>
                <h1 id="hero-h">Intelligence that transforms business.</h1>
                <p className="hero__lead">
                  We help growing businesses turn AI, data and technology into better decisions, smarter operations and measurable business value. From strategy to implementation, we work with leaders to identify the right opportunities and build practical solutions.
                </p>
                <div className="btn-row">
                  <a className="btn btn--primary" href="#book">{site.primary}<Arrow /></a>
                  <a className="btn btn--secondary" href="#capabilities">Explore Our Capabilities</a>
                </div>
              </div>
              {!navy && (
                <div className="hero__media span-5 start-8">
                  <img
                    src={src('photo-f62142892')}
                    srcSet={`${srcset('photo-f62142892', 1920)}, /assets/img/photo-f62142892-1280.webp 1280w`}
                    sizes="(max-width: 1023px) 100vw, 75vw"
                    width={1920}
                    height={1280}
                    alt="A glass office tower seen from street level, its two wings rising to a pale sky"
                    fetchPriority="high"
                    data-source="stand-in"
                    data-subject="office building"
                  />
                  <div className="ly-float hero__chart">
                    <div className="ly-float__row"><span>Our approach</span><span>4 stages</span></div>
                    <svg viewBox="0 0 252 64" aria-hidden="true" className="hero__line">
                      <path className="hero__line-base" d="M6 56H246" />
                      <path className="hero__line-path" d="M6 54 C40 52 60 46 84 40 S 140 30 168 22 S 220 10 246 8" />
                      <circle cx="6" cy="54" r="3.5" /><circle cx="86" cy="40" r="3.5" /><circle cx="166" cy="22" r="3.5" /><circle cx="246" cy="8" r="3.5" />
                    </svg>
                    <div className="ly-float__title hero__stages">{stages.map((s) => <span key={s.name}>{s.name}</span>)}</div>
                  </div>
                </div>
              )}
            </div>
            {navy && (
              <ul className="hero__stagebar">
                {stages.map((s, i) => (
                  <li key={s.name}>
                    <span className="hero__icon" style={icon(stageIcons[i])} aria-hidden="true" />
                    <span><b>{s.name}</b> {s.line}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="section" id="challenge" aria-labelledby="challenge-h">
          <div className="wrap">
            <div className="grid challenge">
              <Head id="challenge-h" title="Is your business ready for what comes next?">
                We help you identify where intelligent technology can make a meaningful difference — and where it cannot.
              </Head>
              <ul className="challenge__list span-6 start-7">
                {challenges.map((c) => <li key={c.name}><h3>{c.name}</h3><p>{c.line}</p></li>)}
              </ul>
            </div>
          </div>
        </section>

        <section className="section" id="firm" aria-labelledby="firm-h">
          <div className="wrap">
            <div className="grid firm">
              <div className="firm__text span-6 start-7">
                <h2 id="firm-h">Strategic thinking. Practical execution.</h2>
                <p>EIC is a Business Intelligence &amp; AI Consulting Firm that helps organizations transform data into actionable insights, streamline operations through intelligent automation and unlock business value through AI. We bring together business understanding, enterprise technology experience and engineering capabilities.</p>
                <p>Our approach is collaborative, outcome-focused and grounded in your business context. We start with the problem, not the technology.</p>
              </div>
              <div className="frame frame--photo firm__photo span-5">
                <img className="frame__img" src={src('photo-f61875244')} srcSet={srcset('photo-f61875244')} sizes="(max-width: 1023px) 100vw, 40vw" width={1280} height={1561} alt="A person in a dark suit walking down a concrete staircase set into a pale stone wall" loading="lazy" data-source="stand-in" data-subject="business and architecture" />
              </div>
            </div>
            {leaders.length > 0 && (
              <ul className="grid leaders">
                {leaders.map((l) => (
                  <li key={l.name} className="span-4">
                    <img src={l.img} alt={l.alt} loading="lazy" />
                    <h3>{l.name}</h3>
                    <p className="t-label muted">{l.title}</p>
                    <p>{l.bio}</p>
                    <p className="muted">{l.experience}</p>
                    <ul className="leaders__tags">{l.expertise.map((e) => <li key={e}>{e}</li>)}</ul>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="section ground-surface" id="capabilities" aria-labelledby="capabilities-h">
          <div className="wrap">
            <Head id="capabilities-h" title="From business strategy to intelligent execution." />
            <ul className="caps">
              {capabilities.map((c, i) => (
                <li key={c.name}>
                  <span className="caps__icon" style={icon(capabilityIcons[i])} aria-hidden="true" />
                  <h3>{c.name}</h3>
                  <p>{c.line}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section ground-inverse" id="approach" aria-labelledby="approach-h">
          <div className="wrap">
            <Head id="approach-h" title="A clear path from opportunity to impact" />
            <div className="path">
              {/* the stages stand on one rising line; .path li sets each point's height to match it */}
              <svg className="path__line" viewBox="0 0 1000 200" preserveAspectRatio="none" aria-hidden="true">
                <path className="path__area" d="M0 190C90 180 170 157 256 140S425 104 511 85S680 50 766 35S920 13 1000 8V200H0Z" />
                <path className="path__stroke" d="M0 190C90 180 170 157 256 140S425 104 511 85S680 50 766 35S920 13 1000 8" />
              </svg>
              <ol className="path__stages">
                {stages.map((s) => <li key={s.name}><h3>{s.name}</h3><p>{s.line}</p></li>)}
              </ol>
            </div>
            <p className="engage">
              Not sure where to begin? Start with a <a className="link" href="#assessment">business assessment</a> or <a className="link" href="#book">speak with our consulting team</a>.
            </p>
          </div>
        </section>

        <section className="section" id="departments" aria-labelledby="departments-h">
          <div className="wrap">
            <Head id="departments-h" title="Discover what AI can do for your business.">
              Select a function to explore practical opportunities.
            </Head>
            <DepartmentsV2 />
          </div>
        </section>

        <section className="section ground-surface" id="solutions" aria-labelledby="solutions-h">
          <div className="wrap">
            <Head id="solutions-h" title="Intelligence in action" />
            <ul className="grid sols">
              {solutions.map((s) => (
                <li key={s.name} className="span-4">
                  <p className="sols__status">{s.status}</p>
                  <h3>{s.name}</h3>
                  <p>{s.line}</p>
                  <div className="sols__dg"><div className="dg" data-diagram={JSON.stringify(diagramSpec(s))} /></div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section" id="assessment" aria-labelledby="assessment-h">
          <div className="wrap">
            <Head id="assessment-h" title="Find your starting point.">
              Answer five questions about your priorities, manual work, data, systems and use of AI. You get a directional result with suggested next steps.
            </Head>
            <Assessment />
          </div>
        </section>

        {articles.length > 0 && (
          <section className="section" id="insights" aria-labelledby="insights-h">
            <div className="wrap">
              <Head id="insights-h" title="Executive Insights">
                Short, practical reading for owners and leadership teams on where AI fits in a business.
              </Head>
              <div className="grid insights">
                {articles.map((i, n) => (
                  <article key={i.slug} className={`insight m-nolift${n === 0 ? ' insight--lead' : ''}`}>
                    <div className="frame frame--photo insight__pic">
                      <img className="frame__img" src={src(i.img)} srcSet={srcset(i.img)} sizes={n === 0 ? '(max-width: 1023px) 100vw, 55vw' : '(max-width: 639px) 100vw, 20vw'} width={i.w} height={i.h} alt={i.alt} loading="lazy" data-source="stand-in" data-subject="architecture" />
                    </div>
                    <div className="insight__text">
                      <p className="t-label muted">{i.cat}</p>
                      <h3><a href={`/insights/${i.slug}`}>{i.title}</a></h3>
                      <p>{i.line}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="section ground-inverse" id="book" aria-labelledby="book-h">
          <div className="wrap">
            <div className="grid grid--top">
              <div className="span-5">
                <Head id="book-h" title="Let’s explore what is possible.">
                  Whether you are starting your AI journey or looking to improve existing systems, we can help you identify the next practical step. Book an introductory consultation to discuss your priorities.
                </Head>
                <div className="frame frame--photo book__photo">
                  <img className="frame__img" src={src('photo-f61681579')} srcSet={srcset('photo-f61681579')} sizes="(max-width: 1023px) 100vw, 40vw" width={1280} height={853} alt="A long dark meeting table with grey chairs in a bright white room" loading="lazy" data-source="stand-in" data-subject="meeting room" />
                </div>
              </div>
              <EnquiryForm className="span-6 start-7 ground-base" />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter base="" />

      <nav className="actionbar" aria-label="Quick actions">
        <a className="btn btn--primary" href="#book">{site.primary}</a>
      </nav>
    </>
  );
}
