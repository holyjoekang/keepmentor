import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '나의 동행 · 다음세대 멘토링',
  robots: { index: false, follow: false },
  description: '다음세대 멘토링 신청, 멘토 연결, 만남 기록과 나의 돌아보기.',
};

export default function Layout({ children }: { children: React.ReactNode }) { return children; }
