import type { Metadata } from 'next';
import { SPECIAL_SECTION } from '@/lib/special-programs';
import './special.css';

const title = SPECIAL_SECTION.label;
const description = 'KeepMentor의 특별 멘토링. 참여 대상과 목적에 맞는 프로그램을 살펴보고, 사랑글로벌아카데미 다음세대 멘토링의 소개와 나의 동행으로 이어가세요.';
const url = 'https://keepmentor.vercel.app/special';
const image = 'https://keepmentor.vercel.app/images/nextgen-share.png';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title: `${title} | KeepMentor`, description, url,
    type: 'website', locale: 'ko_KR', siteName: 'KeepMentor',
    images: [{ url: image, width: 512, height: 512, type: 'image/png', alt: 'KeepMentor 특별 멘토링' }],
  },
  twitter: { card: 'summary_large_image', title: `${title} | KeepMentor`, description, images: [image] },
};

export default function SpecialMentoringLayout({ children }: { children: React.ReactNode }) {
  return children;
}
