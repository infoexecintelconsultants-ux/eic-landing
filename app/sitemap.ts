import type { MetadataRoute } from 'next';
import { siteUrl } from '@/content/seo';

export const dynamic = 'force-static';

// Canonical, indexable pages only: /credits is noindex.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${siteUrl}/` }, { url: `${siteUrl}/privacy` }];
}
