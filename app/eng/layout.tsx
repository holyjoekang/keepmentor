import type { Metadata } from 'next';

export const metadata: Metadata = { title: '멘토링 건', robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
