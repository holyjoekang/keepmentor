'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Logo } from './Logo';
import { MobileSpecialMenu, SpecialMenu, SpecialSectionBar } from './SpecialNavigation';
import { currentUser, type Me } from '@/lib/client';
import { FOOTER_GROUPS, LINKS, PUBLIC_ACCOUNT, PUBLIC_TOP, SITE, isCurrent, visible, type NavLink, type Viewer } from '@/lib/nav';

export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? '';

export function useOptionalMe() {
  const [me, setMe] = useState<Me | null>(null);
  useEffect(() => { currentUser().then(setMe).catch(() => undefined); }, []);
  return me;
}

const viewerOf = (me?: Me | null): Viewer => ({ loggedIn: !!me, admin: !!me?.is_admin });

function NavItem({ link, pathname, className, guest }: { link: NavLink; pathname: string; className?: string; guest: boolean }) {
  const on = isCurrent(link, pathname);
  return (
    <Link href={link.href} className={`${className ?? ''}${on ? ' on' : ''}`} aria-current={on ? (link.href === pathname ? 'page' : 'location') : undefined}>
      {link.label}{link.locked && guest && <span aria-label="열람 제한" title="로그인 또는 열람 코드 필요" style={{ marginLeft: 3, fontSize: '0.85em' }}>🔒</span>}
    </Link>
  );
}

// details 기반 모바일 메뉴: 링크를 누르거나 바깥을 누르거나 Esc를 누르면 닫힌다
export function useCloseOnNavigate() {
  const ref = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();
  useEffect(() => { if (ref.current) ref.current.open = false; }, [pathname]);
  useEffect(() => {
    const close = (e: Event) => {
      const el = ref.current;
      if (!el || !el.open) return;
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !el.contains(e.target as Node)) {
        el.open = false;
        if (e instanceof KeyboardEvent) el.querySelector('summary')?.focus();
      }
    };
    document.addEventListener('click', close);
    document.addEventListener('keydown', close);
    return () => { document.removeEventListener('click', close); document.removeEventListener('keydown', close); };
  }, []);
  const onLinkClick = () => { if (ref.current) ref.current.open = false; };
  return { ref, onLinkClick };
}

export function PubNav({ me }: { me?: Me | null }) {
  const pathname = usePathname() ?? '/';
  const v = viewerOf(me);
  const { ref, onLinkClick } = useCloseOnNavigate();
  const account = me ? LINKS.home : LINKS.login;
  return (
    <>
    <header className="pub-nav">
      <a href="#main" className="skip-link">본문 바로가기</a>
      <div className="in">
        <div className="row" style={{ gap: 28 }}>
          <Link href="/" aria-label={`${SITE.name} 홈`}><Logo size={30} /></Link>
          <nav className="row hide-sm" style={{ gap: 22 }} aria-label="주 메뉴">
            {PUBLIC_TOP.map((l) => <NavItem key={l.key} link={l} pathname={pathname} className="nl" guest={!me} />)}
          </nav>
        </div>
        <div className="row" style={{ gap: 14 }}>
          <SpecialMenu />
          <NavItem link={account} pathname={pathname} className="nl strong" guest={!me} />
          <Link href={LINKS.contact.href} className="btn indigo">{LINKS.contact.label}</Link>
          <details className="mobile-menu" ref={ref}>
            <summary aria-label="사이트 메뉴 열기">메뉴 ☰</summary>
            <nav aria-label="모바일 메뉴" onClick={onLinkClick}>
              <span className="mobile-group-title">기본 서비스</span>
              {PUBLIC_TOP.map((l) => <NavItem key={l.key} link={l} pathname={pathname} guest={!me} />)}
              <MobileSpecialMenu loggedIn={!!me} />
              <hr />
              {PUBLIC_ACCOUNT.filter((l) => visible(l, v)).map((l) => <NavItem key={l.key} link={l} pathname={pathname} guest={!me} />)}
              <NavItem link={LINKS.contact} pathname={pathname} guest={!me} />
            </nav>
          </details>
        </div>
      </div>
    </header>
    <SpecialSectionBar />
    </>
  );
}

export function PubFooter({ me }: { me?: Me | null }) {
  const v = viewerOf(me);
  return (
    <footer className="ed-foot">
      <div className="pw">
        <div className="cols">
          <div>
            <Logo size={30} />
            <p style={{ marginTop: 14, maxWidth: 360 }}>{SITE.tagline}.</p>
          </div>
          {FOOTER_GROUPS.map((g) => (
            <div key={g.title} className={g.title === LINKS.special.label ? 'footer-special' : undefined}>
              <h5>{g.title}</h5>
              {g.links.filter((l) => visible(l, v)).map((l) => <Link key={l.key} href={l.href}>{l.label}{l.locked && !me ? ' 🔒' : ''}</Link>)}
            </div>
          ))}
        </div>
        <div className="base">
          {SITE.name} · Keep 브랜드의 멘토링 서비스. 소개한 방법론의 저자·기관과 제휴 관계는 없습니다. 사진: Unsplash.
        </div>
      </div>
    </footer>
  );
}
