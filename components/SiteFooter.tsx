import Logo from '@/components/Logo';
import { site } from '@/content/home';
import { live } from '@/content/insights';

export default function SiteFooter({ base = '/' }: { base?: string }) {
  const to = (id: string) => `${base}#${id}`;
  return (
    <footer className="footer closing site-footer ground-inverse">
      <div className="wrap">
        <div className="grid">
          <div className="site-footer__name span-4 stack-4">
            <a className="nav__logo" href={to('top')}><Logo /></a>
            <p className="footer__lede">Business Intelligence &amp; AI Consulting Firm</p>
          </div>
          <div className="site-footer__cols">
          <div className="footer__col"><h2>Our Firm</h2><ul><li><a href={to('firm')}>About EIC</a></li><li><a href={to('approach')}>Our Approach</a></li></ul></div>
          <div className="footer__col"><h2>Capabilities</h2><ul><li><a href={to('capabilities')}>Services</a></li><li><a href={to('departments')}>By department</a></li></ul></div>
          <div className="footer__col"><h2>Solutions</h2><ul><li><a href={to('solutions')}>Intelligence in action</a></li><li><a href={to('assessment')}>Assessment</a></li></ul></div>
          {live().length > 0 && <div className="footer__col"><h2>Insights</h2><ul><li><a href={to('insights')}>Executive Insights</a></li></ul></div>}
          <div className="footer__col">
            <h2>Contact</h2>
            <ul>
              <li><a href={to('book')}>Consultation form</a></li>
              {site.email && <li><a href={`mailto:${site.email}`}>{site.email}</a></li>}
              {site.phone && <li><a href={`tel:${site.phone.replace(/[^+\d]/g, '')}`}>{site.phone}</a></li>}
              {site.location && <li>{site.location}</li>}
            </ul>
          </div>
          </div>
        </div>
        <div className="footer__legal">
          <span>&copy; 2026 {site.fullName}</span>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
          <a className="credits" href="/credits">Photographs via Wikimedia Commons</a>
        </div>
      </div>
    </footer>
  );
}
