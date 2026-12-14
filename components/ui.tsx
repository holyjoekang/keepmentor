'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { MODE, currentUser, logout, type Me } from '@/lib/client';
import { CONTENT_ORIGINS } from '@/lib/methodology';
import { Icon } from './icons';
import { Logo } from './Logo';
import { useCloseOnNavigate } from './Public';
import { MobileSpecialMenu, SpecialMenu, SpecialSectionBar } from './SpecialNavigation';
import { APP_ADMIN, APP_MORE, APP_TOP, LINKS, isCurrent, visible, type NavLink } from '@/lib/nav';

export function useMe() {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const router = useRouter();
  useEffect(() => {
    currentUser().then((u) => {
      setMe(u);
      if (!u) router.replace('/login');
    });
  }, [router]);
  return me;
}

export function TopBar({ me }: { me?: Me | null }) {
  const router = useRouter();
  const pathname = usePathname() ?? '/';
  const { ref, onLinkClick } = useCloseOnNavigate();
  const v = { loggedIn: !!me, admin: !!me?.is_admin };
  const main = APP_TOP.filter((l) => visible(l, v));
  const admin = APP_ADMIN.filter((l) => visible(l, v));
  const item = (l: NavLink, cls = 'navlink') => {
    const on = isCurrent(l, pathname);
    return <Link key={l.key} href={l.href} className={`${cls}${on ? ' on' : ''}`} aria-current={on ? (l.href === pathname ? 'page' : 'location') : undefined}>{l.label}</Link>;
  };
  return (
    <>
    <div className="topbar">
      <div className="row" style={{ gap: 18 }}>
        <Link href={me ? LINKS.home.href : '/'} className="brand" aria-label={me ? '내 멘토링으로 이동' : '홈'}><Logo size={28} /></Link>
        <nav className="row hide-md" style={{ gap: 18 }} aria-label="앱 메뉴">{main.map((l) => item(l))}</nav>
        {MODE === 'demo' && <span className="badge warn">데모</span>}
      </div>
      <div className="row small">
        <SpecialMenu />
        {!!admin.length && <nav className="row hide-md" style={{ gap: 14 }} aria-label="관리 메뉴">{admin.map((l) => item(l))}</nav>}
        {me ? (
          <>
            <span className="badge hide-sm"><Icon name="user" size={12} /> {me.name}</span>
            <button onClick={async () => { await logout(); router.replace(LINKS.login.href); }}>로그아웃</button>
          </>
        ) : <Link href={LINKS.login.href} className="btn">{LINKS.login.label}</Link>}
        <details className="mobile-menu" ref={ref}>
          <summary aria-label="앱 메뉴 열기">메뉴 ☰</summary>
          <nav aria-label="앱 모바일 메뉴" onClick={onLinkClick}>
            <span className="mobile-group-title">기본 서비스</span>
            {main.map((l) => item(l, ''))}
            <MobileSpecialMenu loggedIn={!!me} />
            {!!admin.length && <><hr />{admin.map((l) => item(l, ''))}</>}
            <hr />
            {APP_MORE.map((l) => item(l, ''))}
          </nav>
        </details>
      </div>
    </div>
    <SpecialSectionBar />
    </>
  );
}

export function ErrorBox({ error }: { error?: string | null }) {
  return error ? <div className="alert error">{error}</div> : null;
}

export function Origin({ origin, prefix }: { origin?: string; prefix?: string }) {
  if (!origin) return null;
  const label = CONTENT_ORIGINS[origin as keyof typeof CONTENT_ORIGINS] ?? origin;
  return <span className={`badge ${origin === 'human' ? 'accent' : 'ai'}`}>{prefix ? `${prefix}: ` : ''}{label}</span>;
}

export function useAsync() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  async function run<T>(fn: () => Promise<T>, okMsg?: string): Promise<T | undefined> {
    setBusy(true); setError(null); setOk(null);
    try {
      const r = await fn();
      if (okMsg) setOk(okMsg);
      return r;
    } catch (e) {
      setError((e as Error).message);
      return undefined;
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, ok, run, setError };
}

export function Status({ error, ok }: { error: string | null; ok: string | null }) {
  return (
    <>
      {error && <div className="alert error">{error}</div>}
      {ok && <div className="alert ok">{ok}</div>}
    </>
  );
}

export function copyText(text: string) {
  return navigator.clipboard?.writeText(text);
}

export function downloadText(name: string, text: string) {
  const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}
