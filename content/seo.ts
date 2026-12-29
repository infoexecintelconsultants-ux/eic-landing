import { capabilities, site } from './home.ts';

// The live address, set as SITE_URL in .env.production or in the host settings. Until then the site builds but stays out of search.
export const launched = Boolean(process.env.SITE_URL);
if (!launched && process.env.NODE_ENV === 'production') {
  console.warn('SITE_URL is not set: pages are noindex and share images will not load. Set it to the live address to launch.');
}
if (launched && !(site.email && site.grievance)) {
  console.warn('site.email or site.grievance is empty in content/home.ts: the privacy notice names no contact.');
}
export const siteUrl = new URL(process.env.SITE_URL || 'http://localhost:3000').origin;

export const title = 'EIC: Business Intelligence & AI Consulting Firm';
export const description =
  'Executive Intelligence Consultants help growing businesses turn AI, data and technology into better decisions, smarter operations and measurable business value.';

// Organization, not LocalBusiness: the client has given no address. Add sameAs (LinkedIn etc.) and email when they exist.
export const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: site.name,
      alternateName: site.fullName,
      url: `${siteUrl}/`,
      logo: `${siteUrl}/logo.png`,
      description,
      knowsAbout: capabilities.map((c) => c.name),
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      name: site.name,
      alternateName: [site.fullName, new URL(siteUrl).hostname],
      url: `${siteUrl}/`,
      publisher: { '@id': `${siteUrl}/#organization` },
    },
  ],
};
