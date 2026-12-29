import type { MetadataRoute } from 'next';
import { live } from '@/content/insights';
import { siteUrl } from '@/content/seo';

export const dynamic = 'force-static';

// Canonical, indexable pages only: /credits is noindex.
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['/', '/privacy', '/terms', ...live().map((a) => `/insights/${a.slug}`)];
  return paths.map((path) => ({ url: `${siteUrl}${path}` }));
}
