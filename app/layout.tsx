import type { Metadata, Viewport } from 'next';
import Script from 'next/script';

const title = 'EIC: AI consulting for growing businesses';
const description =
  'Executive Intelligence Consultant helps founders and leadership teams find where AI improves their business, then designs, builds and measures the change.';

const ogDescription = 'Practical AI, built for growing businesses: strategy, automation and decision intelligence in four stages.';

export const metadata: Metadata = {
  title,
  description,
  icons: { icon: { url: '/favicon.svg', type: 'image/svg+xml' } },
  // canonical waits for the client's domain (system.md, Head)
  other: { 'site-kind': 'other', 'page-type': 'service' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#ffffff',
};

// The palette is the client's own (deck: deep navy, white, charcoal, muted blue) through start.mjs brand;
// keep these lines as printed.
const palette = `:root {
  --p-bg: #ffffff; --p-surface: #f2f4f7; --p-ink: #0b1a2e; --p-muted: #4a515c;
  --p-accent: #2f5fa7; --p-accent-ink: #ffffff; --p-action: #2f5fa7; --p-action-ink: #ffffff;
  --p-inv-bg: #0b1a2e; --p-inv-surface: #19273b; --p-inv-ink: #ffffff; --p-inv-muted: #98a0aa;
  --p-inv-accent: #ffffff; --p-inv-accent-ink: #0b1a2e; --p-inv-action: #ffffff; --p-inv-action-ink: #0b1a2e;
  --font-display: "Hanken Grotesk", system-ui, sans-serif;
  --font-text: "Hanken Grotesk", system-ui, sans-serif;
  --display-weight: 400;
  --display-tracking: -0.03em;
  --display-tracking-xl: -0.038em;
}`;

// Before first paint: the hero's words wait for motion.js (700ms fallback), the moments for their loader (2.5s fallback).
const guards =
  "document.documentElement.classList.add('m-enter','mo-js');" +
  "setTimeout(function(){document.documentElement.classList.add('m-enter-done')},700);" +
  "setTimeout(function(){document.documentElement.classList.add('mo-safe')},2500);";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-type="service" data-radius="soft" data-buttons="block" data-motion="" suppressHydrationWarning>
      <head>
        {/* share tags by hand: og:image stays relative until the client's domain is known */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={ogDescription} />
        <meta property="og:image" content="share.jpg" />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400..700&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="/assets/system.css" />
        <link rel="stylesheet" href="/assets/ui/cards.css" />
        <link rel="stylesheet" href="/assets/motion/motion.css" />
        <link rel="stylesheet" href="/assets/layout/layout.css" />
        <link rel="stylesheet" href="/assets/icons/icon.css" />
        <style dangerouslySetInnerHTML={{ __html: palette }} />
        <link rel="stylesheet" href="/assets/diagrams/diagram.css" />
        <link rel="stylesheet" href="/site.css" />
        <script dangerouslySetInnerHTML={{ __html: guards }} />
        <link rel="modulepreload" href="/assets/moments/moments.js" />
        <link rel="modulepreload" href="/assets/moments/lib.js" />
        <link rel="modulepreload" href="/assets/moments/photo-chapters/moment.js" />
        <link rel="modulepreload" href="/assets/moments/word-highlight/moment.js" />
      </head>
      <body>
        {children}
        {/* the kit runs after React has hydrated, so its DOM work is never undone by hydration */}
        <Script type="module" src="/assets/system.js" strategy="afterInteractive" />
        <Script type="module" src="/assets/motion/motion.js" strategy="afterInteractive" />
        <Script type="module" src="/assets/layout/layout.js" strategy="afterInteractive" />
        <Script type="module" src="/assets/diagrams/mount.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
