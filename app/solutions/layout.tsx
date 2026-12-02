import type { Metadata } from 'next';

export const metadata: Metadata = { title: '도입 안내', description: '기관용 도입 패키지, 도입 절차, 결과물과 자주 묻는 질문.' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
