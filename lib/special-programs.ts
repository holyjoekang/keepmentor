// Shared catalogue for the special-mentoring hub and navigation. Only published
// programmes belong here; adding an entry makes it discoverable in both places.
export interface SpecialProgram {
  key: string;
  title: string;
  href: string;
  workspaceHref: string;
  storiesHref?: string;
  audience: string;
  organization: string;
  description: string;
  topics: readonly string[];
}

export const SPECIAL_SECTION = {
  label: '특별 멘토링',
  href: '/special',
  description: '참여 대상과 목적에 맞춘 멘토링 프로그램을 만나보세요. 필요한 대화부터 작은 실천과 다음 만남까지 함께 이어갑니다.',
} as const;

export const SPECIAL_PROGRAMS: readonly SpecialProgram[] = [
  {
    key: 'nextgen',
    title: '다음세대 멘토링',
    href: '/nextgen',
    workspaceHref: '/nextgen/workspace',
    storiesHref: '/nextgen#ng-stories',
    audience: '사랑의교회 대학부·청년부 청년',
    organization: '사랑글로벌아카데미 다음세대선교그룹',
    description: '취업과 진로부터 삶의 방향, 관계와 신앙의 고민까지. 청년의 이야기를 듣고, 스스로 선택한 작은 실천을 멘토와 함께 이어가는 동행입니다.',
    topics: ['취업·진로', '자기이해·삶의 방향', '관계·소통', '신앙·가치', '생활·자립', '전환기·새로운 시작'],
  },
];

export function getSpecialProgram(pathname: string): SpecialProgram | undefined {
  const path = pathname.split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/';
  const matches = (base: string) => path === base || path.startsWith(`${base}/`);
  return SPECIAL_PROGRAMS
    .flatMap((program) => [program.href, program.workspaceHref]
      .filter(matches).map((base) => ({ program, specificity: base.length })))
    .sort((a, b) => b.specificity - a.specificity)[0]?.program;
}
