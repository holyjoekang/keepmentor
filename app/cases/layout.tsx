import type { Metadata } from 'next';

export const metadata: Metadata = { title: '사례집', description: '대표가 가져오는 질문과 멘토가 풀어 가는 과정. 로그인 또는 열람 코드로 공개합니다.' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
