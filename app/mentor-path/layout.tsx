import type { Metadata } from 'next';

export const metadata: Metadata = { title: '정부지원 멘토 되기', description: '정부지원 창업 멘토의 역할·자격 기준과 경력 자가진단, 준비 로드맵.' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
