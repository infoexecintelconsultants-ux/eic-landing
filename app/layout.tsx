import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import { site } from '@/content/home';
import { description, launched, siteUrl, title } from '@/content/seo';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  // each page sets its own canonical: one set here would be inherited by every page
  openGraph: {
    type: 'website',
    siteName: site.name,
    title,
    description,
    url: '/',
    images: [{ url: '/share.jpg', width: 1200, height: 630, type: 'image/jpeg', alt: 'EIC, Business Intelligence & AI Consulting Firm: intelligence that transforms business' }],
  },
  twitter: { card: 'summary_large_image' },
  robots: launched ? { 'max-image-preview': 'large' } : { index: false },
  icons: {
    // Google Search does not list SVG as a favicon format, so the .ico comes first
    icon: [{ url: '/favicon.ico', sizes: '48x48' }, { url: '/favicon.svg', type: 'image/svg+xml' }],
    apple: '/apple-icon.png',
  },
  other: { 'site-kind': 'other', 'page-type': 'service' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#ffffff',
};

// The client's palette: deep navy, white, charcoal, muted blue (brief of December 2026).
// Muted blue is too faint on navy (2.65:1), so dark grounds use white and a light tint of it.
const palette = `:root {
  --p-bg: #ffffff; --p-surface: #f2f4f7; --p-ink: #10243b; --p-muted: #343a40;
  --p-accent: #42678c; --p-accent-ink: #ffffff; --p-action: #42678c; --p-action-ink: #ffffff;
  --p-inv-bg: #10243b; --p-inv-surface: #1b3049; --p-inv-ink: #ffffff; --p-inv-muted: #b3bcc8;
  --p-inv-accent: #8fb3d9; --p-inv-accent-ink: #10243b; --p-inv-action: #ffffff; --p-inv-action-ink: #10243b;
  --font-display: var(--font-inter), system-ui, sans-serif;
  --font-text: var(--font-inter), system-ui, sans-serif;
  --display-weight: 600;
  --display-tracking: -0.025em;
  --display-tracking-xl: -0.03em;
}`;

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });

// Before first paint: the hero's words wait for motion.js (700ms fallback), the moments for their loader (2.5s fallback).
const guards =
  "document.documentElement.classList.add('m-enter','mo-js');" +
  "setTimeout(function(){document.documentElement.classList.add('m-enter-done')},700);" +
  "setTimeout(function(){document.documentElement.classList.add('mo-safe')},2500);";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} data-type="service" data-radius="soft" data-buttons="block" data-motion="" suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href="/assets/system.css" />
        <link rel="stylesheet" href="/assets/ui/cards.css" />
        <link rel="stylesheet" href="/assets/motion/motion.css" />
        <link rel="stylesheet" href="/assets/layout/layout.css" />
        <link rel="stylesheet" href="/assets/icons/icon.css" />
        <style dangerouslySetInnerHTML={{ __html: palette }} />
        <link rel="stylesheet" href="/assets/diagrams/diagram.css" />
        <link rel="stylesheet" href="/site.css" />
        <script dangerouslySetInnerHTML={{ __html: guards }} />
      </head>
      <body>
        {children}
        {/* page and event counts, then loading speed; no cookies. Each shows data once it is turned on in the Vercel project */}
        <Analytics />
        <SpeedInsights />
        {/* the kit runs after React has hydrated, so its DOM work is never undone by hydration */}
        <Script type="module" src="/assets/system.js" strategy="afterInteractive" />
        <Script type="module" src="/assets/motion/motion.js" strategy="afterInteractive" />
        <Script type="module" src="/assets/layout/layout.js" strategy="afterInteractive" />
        <Script type="module" src="/assets/diagrams/mount.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
