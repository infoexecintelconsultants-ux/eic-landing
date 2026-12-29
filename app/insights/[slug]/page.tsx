import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import { live } from '@/content/insights';
import { site } from '@/content/home';

// only the articles this build shows exist: any other address is a 404
export const dynamicParams = false;
export const generateStaticParams = () => live().map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

async function find({ params }: Props) {
  const { slug } = await params;
  return live().find((a) => a.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug, title, line } = await find(props);
  const url = `/insights/${slug}`;
  return {
    title: `${title} | ${site.name}`,
    description: line,
    alternates: { canonical: url },
    openGraph: { type: 'article', siteName: site.name, title, description: line, url, images: ['/share.jpg'] },
  };
}

export default async function Article(props: Props) {
  const a = await find(props);
  return (
    <>
      <SiteHeader />
      <main id="top">
        <section className="prose" aria-labelledby="article-h">
          <div className="wrap">
            <p className="t-label muted">{a.cat}{!a.approved && ' · Draft for review'}</p>
            <h1 id="article-h">{a.title}</h1>
            {a.sections.map((s, i) => (
              <div key={i}>
                {s.heading && <h2>{s.heading}</h2>}
                {s.paragraphs.map((p) => <p key={p}>{p}</p>)}
              </div>
            ))}
            <p><a className="btn btn--primary" href="/#book">{site.primary}</a></p>
            <p><a className="link" href="/#insights">More from Executive Insights</a></p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
