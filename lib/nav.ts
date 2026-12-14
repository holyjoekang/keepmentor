// 사이트 내비게이션의 단일 정본.
// 공개 상단 메뉴·모바일 메뉴·푸터·앱 상단바는 모두 이 파일만 읽어서 그린다.
// 라벨을 바꾸거나 페이지를 추가할 때는 여기만 고친다.
import { SPECIAL_PROGRAMS, SPECIAL_SECTION, getSpecialProgram } from './special-programs';

export type Auth = 'any' | 'guest' | 'user' | 'admin';

export type NavLink = {
  key: string;
  label: string; // 메뉴에 보이는 이름. 같은 목적지는 어디서나 같은 이름을 쓴다
  href: string;
  auth?: Auth; // 기본값 any
  locked?: boolean; // 로그인 또는 열람 코드가 필요한 페이지 (비로그인일 때만 자물쇠 표시)
};

// 방법론 페이지(/) 안의 섹션 id. 페이지의 id=와 링크가 같은 상수를 쓴다.
export const METHOD_ANCHORS = {
  flow: 'flow',
  exp: 'exp', // FLOW 단계 id (lib/method-content.ts)
  diagnosis: 'diagnosis',
  gates: 'gates',
  human: 'human',
  panel: 'panel',
  kpi: 'kpi',
  foundations: 'foundations',
} as const;
export const methodHref = (a: keyof typeof METHOD_ANCHORS) => `/#${METHOD_ANCHORS[a]}`;

// 모든 목적지의 정식 라벨
export const LINKS = {
  method: { key: 'method', label: '방법론', href: '/' },
  stages: { key: 'stages', label: '성장 단계', href: '/stages' },
  cases: { key: 'cases', label: '사례집', href: '/cases', locked: true },
  mentorPath: { key: 'mentorPath', label: '멘토 되기', href: '/mentor-path' },
  special: { key: 'special', label: SPECIAL_SECTION.label, href: SPECIAL_SECTION.href },
  nextgen: { key: 'nextgen', label: '다음세대 멘토링', href: '/nextgen' },
  nextgenWorkspace: { key: 'nextgenWorkspace', label: '나의 동행', href: '/nextgen/workspace', auth: 'user' },
  solutions: { key: 'solutions', label: '도입 안내', href: '/solutions' },
  about: { key: 'about', label: '소개', href: '/about' },
  contact: { key: 'contact', label: '도입 문의', href: '/solutions#contact' },
  login: { key: 'login', label: '로그인', href: '/login', auth: 'guest' },
  home: { key: 'home', label: '내 멘토링', href: '/home', auth: 'user' },
  meetings: { key: 'meetings', label: '멘토 회의', href: '/meetings', auth: 'user' },
  guide: { key: 'guide', label: 'Claude 프로젝트 설정', href: '/guide', auth: 'user' },
  admin: { key: 'admin', label: '관리', href: '/admin', auth: 'admin' },
  analytics: { key: 'analytics', label: '방문·활동 분석', href: '/admin/analytics', auth: 'admin' },
} satisfies Record<string, NavLink>;

// 공개 상단 메뉴: 독립 페이지만. 방법론 페이지 안 섹션은 그 페이지의 섹션 메뉴가 맡는다.
export const PUBLIC_TOP: NavLink[] = [LINKS.method, LINKS.stages, LINKS.cases, LINKS.mentorPath, LINKS.solutions, LINKS.about];

// 앱(로그인 후) 상단바
export const APP_TOP: NavLink[] = [LINKS.home, LINKS.meetings, LINKS.method, LINKS.stages, LINKS.cases, LINKS.guide];
// 앱 모바일 메뉴 아래쪽에 덧붙이는 공개 페이지 (앱 상단바에 없는 것만)
export const APP_MORE: NavLink[] = [LINKS.mentorPath, LINKS.solutions, LINKS.about];
// 목적별 프로그램은 기본 서비스 메뉴에 넣지 않는다. 허브와 특별 메뉴가 같은 목록을 사용한다.
export const SPECIAL_PUBLIC: NavLink[] = SPECIAL_PROGRAMS.map(p => ({ key: p.key, label: p.title, href: p.href }));
export const SPECIAL_APP: NavLink[] = SPECIAL_PROGRAMS.flatMap(p => [
  { key: p.key, label: p.title, href: p.href },
  { key: `${p.key}-workspace`, label: `${p.title} · 나의 동행`, href: p.workspaceHref, auth: 'user' as const },
]);
// 공개 모바일 메뉴의 계정 영역: 데스크톱 오른쪽과 같게 로그인 또는 내 멘토링 하나만
export const PUBLIC_ACCOUNT: NavLink[] = [LINKS.login, LINKS.home];
export const APP_ADMIN: NavLink[] = [LINKS.admin, LINKS.analytics];

// 푸터: 상단 메뉴와 같은 이름을 쓰고 대상별로 묶는다
export const FOOTER_GROUPS: { title: string; links: NavLink[] }[] = [
  {
    title: '방법론',
    links: [
      { key: 'm-flow', label: '진행 절차', href: methodHref('flow') },
      { key: 'm-diag', label: '진단 기준', href: methodHref('diagnosis') },
      { key: 'm-gates', label: '단계 판정과 관문', href: methodHref('gates') },
      { key: 'm-kpi', label: '성과 측정', href: methodHref('kpi') },
      { key: 'm-fnd', label: '근거', href: methodHref('foundations') },
    ],
  },
  { title: '기본 서비스', links: [LINKS.stages, LINKS.mentorPath, LINKS.cases] },
  { title: SPECIAL_SECTION.label, links: [{ ...LINKS.special, label: '특별 멘토링 전체' }, ...SPECIAL_PUBLIC] },
  {
    title: '기관 도입',
    links: [
      LINKS.solutions,
      { key: 's-process', label: '도입 절차', href: '/solutions#process' },
      { key: 's-faq', label: '자주 묻는 질문', href: '/solutions#faq' },
      LINKS.contact,
    ],
  },
  { title: 'Keep Mentor', links: [LINKS.about, LINKS.login, LINKS.home] },
];

export type Viewer = { loggedIn: boolean; admin: boolean };

export function visible(link: NavLink, v: Viewer) {
  switch (link.auth ?? 'any') {
    case 'guest': return !v.loggedIn;
    case 'user': return v.loggedIn;
    case 'admin': return v.admin;
    default: return true;
  }
}

// 현재 경로가 이 링크에 해당하는지 (앵커 링크는 표시하지 않는다)
export function isCurrent(link: NavLink, pathname: string) {
  if (link.href.includes('#')) return false;
  if (link.key === 'special') return pathname === SPECIAL_SECTION.href || !!getSpecialProgram(pathname);
  if (link.href === '/') return pathname === '/';
  return pathname === link.href || pathname.startsWith(link.href + '/');
}

export const SITE = {
  name: 'Keep Mentor',
  tagline: '사람의 경험을 체계적인 동행으로 잇는 멘토링',
};
