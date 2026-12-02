import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ActivityTracker } from '@/components/ActivityTracker';

export const metadata: Metadata = {
  title: { default: 'Keep Mentor · 스타트업 멘토링 방법론', template: '%s | Keep Mentor' },
  description: '사람이 먼저 쓰고 AI는 보완하는 스타트업 멘토링 방법론과 운영 도구. 진단 기준, 단계 판정, 회차 운영, 성과 측정을 공개합니다.',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, colorScheme: 'light', themeColor: '#ffffff' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
      </head>
      <body><ActivityTracker />{children}</body>
    </html>
  );
}
