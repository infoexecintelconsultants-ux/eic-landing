import type { Metadata } from 'next';
import { site } from '@/content/home';

export const metadata: Metadata = {
  title: 'EIC: terms of use',
  description: 'The terms on which the Executive Intelligence Consultants website and its assessment are offered.',
  alternates: { canonical: '/terms' },
};

// Draft: the client and a lawyer must approve this before launch. It names no governing law or courts yet:
// the lawyer adds that clause, with the firm's registered name and address.
export default function Terms() {
  return (
    <main id="top">
      <section className="prose" aria-labelledby="terms-h">
        <div className="wrap">
          <h1 id="terms-h">Terms of use</h1>
          <p>These terms cover the website of {site.fullName} ({site.name}). By using the site you accept them.</p>

          <h2>Using the site</h2>
          <p>You may read and share the pages for your own business or personal use. Do not try to disrupt the site, gain access you have not been given, or send automated or unlawful content through its forms.</p>

          <h2>General information only</h2>
          <p>What you read here, including the articles, is general information. It is not advice about your business, and it does not create a client relationship. Any consulting work is agreed separately in writing.</p>

          <h2>The assessment</h2>
          <p>The assessment gives a directional result from five answers. It is not an audit, a validated maturity score or a guarantee of any return, and it should not be the only basis for a decision.</p>

          <h2>Solutions shown here</h2>
          <p>A solution marked as a concept or in development is not yet available, and what it does may change.</p>

          <h2>Ownership</h2>
          <p>The text, design and logo belong to {site.fullName} unless stated otherwise. Photographs that come from others are listed on the <a href="/credits">credits page</a>.</p>

          <h2>Links to other sites</h2>
          <p>We are not responsible for the content or practices of sites we link to.</p>

          <h2>Liability</h2>
          <p>We try to keep the site accurate and available, but we do not promise that it always will be. As far as the law allows, we are not liable for loss that results from using the site or relying on what it says.</p>

          <h2>Changes</h2>
          <p>We may change these terms. The version on this page is the one that applies.</p>

          <p><a className="link" href="/">Back to the EIC homepage</a></p>
        </div>
      </section>
    </main>
  );
}
