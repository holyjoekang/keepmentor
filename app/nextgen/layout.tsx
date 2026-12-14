import type { Metadata } from 'next';
import './nextgen.css';

const title = '다음세대 멘토링';
const description = '사랑글로벌아카데미 다음세대선교그룹의 청년 멘토링을 위한 특별세션. 취업·관계·신앙과 삶의 고민을 함께 살피는 8주 동행, 공통 회기 가이드, 피드백과 성장 기록.';
const url = 'https://keepmentor.vercel.app/nextgen';
const image = 'https://keepmentor.vercel.app/images/nextgen-share.png';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: { title: `${title} | KeepMentor`, description, url, type: 'website', locale: 'ko_KR', siteName: 'KeepMentor', images: [{ url: image, width: 1200, height: 630, type: 'image/png', alt: 'KeepMentor 다음세대 멘토링 — 함께 길을 찾는 동행' }] },
  twitter: { card: 'summary_large_image', title: `${title} | KeepMentor`, description, images: [image] },
};

export default function NextGenerationLayout({ children }: { children: React.ReactNode }) {
  return children;
}
