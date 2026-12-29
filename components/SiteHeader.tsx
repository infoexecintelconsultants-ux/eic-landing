import Logo from '@/components/Logo';
import { site } from '@/content/home';
import { live } from '@/content/insights';

/** `base` is empty on the homepage (and /navy), so its links stay on the page; other pages go to "/#section". */
export default function SiteHeader({ base = '/', dark = false }: { base?: string; dark?: boolean }) {
  const links = [['top', 'Home'], ['firm', 'Our Firm'], ['capabilities', 'Capabilities'], ['approach', 'Our Approach']];
  if (live().length) links.push(['insights', 'Insights']);
  return (
    <header className={`nav nav--centre${dark ? ' nav--dark ground-inverse' : ''}`}>
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">Skip to content</a>
        <a className="nav__logo" href={`${base}#top`}><Logo /></a>
        <nav className="nav__links" aria-label="Main">
          {links.map(([id, label]) => <div key={id} className="nav__item"><a className="nav__link" href={`${base}#${id}`} aria-current={dark && id === 'top' ? 'page' : undefined}>{label}</a></div>)}
        </nav>
        <div className="nav__actions">
          <a className="btn btn--primary" href={`${base}#book`}>{site.primary}</a>
        </div>
        <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        </button>
      </div>
    </header>
  );
}
