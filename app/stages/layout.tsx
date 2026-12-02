import type { Metadata } from 'next';

export const metadata: Metadata = { title: '성장 단계 가이드', description: '스타트업 성장 단계 S0~S4의 관문, 단계별 집중할 일과 함정, 선배 기업의 단계별 여정.' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
