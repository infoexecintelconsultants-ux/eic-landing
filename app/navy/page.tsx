import type { Metadata } from 'next';
import HomePage from '@/components/HomePage';

// For the client to compare with "/". Remove it once a hero is chosen.
export const metadata: Metadata = { robots: { index: false } };

export default function Navy() {
  return <HomePage navy />;
}
