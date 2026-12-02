import type { Metadata } from 'next';

export const metadata: Metadata = { title: '멘토 회의', robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
