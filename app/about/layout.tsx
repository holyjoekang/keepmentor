import type { Metadata } from 'next';

export const metadata: Metadata = { title: '소개', description: 'Keep Mentor가 해결하는 문제, 원칙, 대상 기관과 도입 방법.' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
