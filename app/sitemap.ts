import type { MetadataRoute } from 'next';
import { siteUrl } from '@/content/seo';

export const dynamic = 'force-static';

// Canonical, indexable pages only: /v2 points to / and /credits is noindex.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${siteUrl}/` }];
}
