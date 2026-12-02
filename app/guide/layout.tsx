import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Claude 프로젝트 설정', robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
