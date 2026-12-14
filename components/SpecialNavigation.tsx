'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LINKS, SPECIAL_APP, isCurrent, visible } from '@/lib/nav';
import { SPECIAL_PROGRAMS, SPECIAL_SECTION, getSpecialProgram } from '@/lib/special-programs';
import { Icon } from './icons';

/** A separate destination family; future purpose-specific programs belong here. */
export function SpecialMenu() {
  const pathname = usePathname() ?? '/';
  const on = isCurrent(LINKS.special, pathname);
  return <nav className="special-nav" aria-label="특별 멘토링 메뉴">
    <Link href={SPECIAL_SECTION.href} className={`special-entry${on ? ' on' : ''}`} aria-current={on ? (pathname === SPECIAL_SECTION.href ? 'page' : 'location') : undefined}>
      <Icon name="sparkle" size={15} /><span>{SPECIAL_SECTION.label}</span><span aria-hidden="true">→</span>
    </Link>
  </nav>;
}

export function MobileSpecialMenu({ loggedIn }: { loggedIn: boolean }) {
  const pathname = usePathname() ?? '/';
  const on = isCurrent(LINKS.special, pathname);
  return <div className="mobile-special-group" role="group" aria-label="특별 멘토링">
    <Link href={SPECIAL_SECTION.href} className={`mobile-special-title${on ? ' on' : ''}`} aria-current={on ? (pathname === SPECIAL_SECTION.href ? 'page' : 'location') : undefined}>
      <Icon name="sparkle" size={15} /><span>{SPECIAL_SECTION.label}</span><span aria-hidden="true">전체 →</span>
    </Link>
    {SPECIAL_APP.filter(l => visible(l, { loggedIn, admin: false })).map(l => <Link key={l.key} href={l.href} className={pathname === l.href ? 'on' : undefined} aria-current={pathname === l.href ? 'page' : undefined}>{l.label}</Link>)}
  </div>;
}

/** Non-sticky context bar: keeps program navigation separate from service navigation. */
export function SpecialSectionBar() {
  const pathname = usePathname() ?? '/';
  const program = getSpecialProgram(pathname);
  if (pathname !== SPECIAL_SECTION.href && !program) return null;
  return <div className="special-section-bar">
    <div className="special-section-inner">
      <nav className="special-breadcrumb" aria-label="특별 멘토링 경로">
        <Link href={SPECIAL_SECTION.href} aria-current={pathname === SPECIAL_SECTION.href ? 'page' : undefined}><Icon name="sparkle" size={15} />{SPECIAL_SECTION.label}</Link>
        {program && <><span aria-hidden="true">/</span><span>{program.title}</span></>}
      </nav>
      {program && <nav className="special-program-links" aria-label={`${program.title} 메뉴`}>
        <Link href={program.href} aria-current={pathname === program.href ? 'page' : undefined}>프로그램 소개</Link>
        <Link href={program.workspaceHref} aria-current={pathname === program.workspaceHref ? 'page' : undefined}>나의 동행</Link>
      </nav>}
    </div>
  </div>;
}

export function SpecialProgramsTeaser({ workspace = false }: { workspace?: boolean }) {
  return <section className={`special-programs-teaser${workspace ? ' is-workspace' : ''}`} aria-label="특별 멘토링 프로그램">
    <div className="special-teaser-heading">
      <div><p className="eyebrow">{SPECIAL_SECTION.label}</p><h2>대상과 목적에 맞춘 별도의 멘토링</h2><p>공동체와 삶의 고민에 맞는 프로그램을 선택해 보세요.</p></div>
      <Link href={SPECIAL_SECTION.href} className="special-teaser-all">특별 멘토링 전체 <span aria-hidden="true">→</span></Link>
    </div>
    <div className="special-teaser-programs">
      {SPECIAL_PROGRAMS.map(program => <article key={program.key}>
        <div><span className="special-program-owner">{program.organization}</span><h3>{program.title}</h3><p>{program.description}</p></div>
        <Link href={workspace ? program.workspaceHref : program.href} className="btn">{workspace ? '나의 동행' : '프로그램 소개'} <span aria-hidden="true">→</span></Link>
      </article>)}
    </div>
  </section>;
}
