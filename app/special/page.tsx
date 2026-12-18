'use client';

import Link from 'next/link';
import { PubFooter, PubNav, useOptionalMe } from '@/components/Public';
import { Icon } from '@/components/icons';
import { LINKS } from '@/lib/nav';
import { SPECIAL_PROGRAMS, SPECIAL_SECTION } from '@/lib/special-programs';

export default function SpecialMentoringPage() {
  const me = useOptionalMe();

  return (
    <div className="pub special-hub">
      <PubNav me={me} />
      <main id="main">
        <section className="sp-hero" aria-labelledby="sp-title">
          <div className="sp-container">
            <div className="sp-hero-content">
              <div>
                <p className="sp-eyebrow"><span aria-hidden="true" />대상과 목적에 맞춘 동행</p>
                <h1 id="sp-title">{SPECIAL_SECTION.label}</h1>
                <p className="sp-hero-lead">필요한 순간에,<br className="sp-mobile-break" /> 알맞은 멘토링을 만나세요.</p>
                <p className="sp-description">{SPECIAL_SECTION.description}</p>
              </div>
              <div className="sp-hero-note">
                <span className="sp-note-icon"><Icon name="compass" size={28} /></span>
                <p><strong>각자의 질문에서 시작합니다.</strong>참여 대상과 운영 주체, 함께 다룰 주제를 확인하고 나에게 맞는 프로그램으로 들어가세요.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="sp-program-section" aria-labelledby="sp-programs-title">
          <div className="sp-container">
            <div className="sp-section-heading">
              <div><p className="sp-eyebrow">프로그램 안내</p><h2 id="sp-programs-title">나에게 맞는 동행 찾기</h2></div>
              <span className="sp-count">{SPECIAL_PROGRAMS.length}개 프로그램</span>
            </div>
            <div className="sp-program-list">
              {SPECIAL_PROGRAMS.map(program => (
                <article className="sp-program" key={program.key} aria-labelledby={`sp-${program.key}-title`}>
                  <div className="sp-program-main">
                    <div className="sp-program-top"><Icon name="users" size={18} />{SPECIAL_SECTION.label} 프로그램</div>
                    <h3 id={`sp-${program.key}-title`}>{program.title}</h3>
                    <p className="sp-program-description">{program.description}</p>
                    <dl className="sp-program-meta">
                      <div><dt><Icon name="users" size={17} />참여 대상</dt><dd>{program.audience}</dd></div>
                      <div><dt><Icon name="building" size={17} />운영 주체</dt><dd>{program.organization}</dd></div>
                    </dl>
                    <div className="sp-actions">
                      <Link href={program.href} className="sp-button sp-primary" aria-label={`${program.title} 프로그램 소개`}>프로그램 소개 <Icon name="arrow" size={18} /></Link>
                      <Link href={program.workspaceHref} className="sp-button sp-secondary" aria-label={`${program.title} 나의 동행`}>나의 동행 <Icon name="user" size={18} /></Link>
                    </div>
                    <p className="sp-program-footnote">프로그램을 먼저 살펴보거나, 로그인 후 나의 동행을 이어갈 수 있습니다.</p>
                  </div>
                  <div className="sp-program-topics">
                    <span className="sp-topics-icon"><Icon name="users" size={30} /></span>
                    <p className="sp-eyebrow">도움받을 수 있는 주제</p>
                    <h4>함께 나눌 이야기</h4>
                    <ul>{program.topics.map((topic) => <li key={topic}><span aria-hidden="true">＋</span>{topic}</li>)}</ul>
                    {program.storiesHref && (
                      <Link href={program.storiesHref} className="sp-text-link sp-stories-link">
                        <Icon name="book" size={18} /> 가상 사례로 보는 멘토링 <Icon name="arrow" size={16} />
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
            <p className="sp-availability-note">참여 대상과 모집 일정은 각 프로그램의 운영 안내를 확인해 주세요.</p>
          </div>
        </section>

        <section className="sp-core-section" aria-labelledby="sp-core-title">
          <div className="sp-container">
            <div className="sp-core">
              <span className="sp-core-icon"><Icon name="chart" size={26} /></span>
              <div className="sp-core-copy"><p className="sp-eyebrow">KeepMentor 기본 서비스</p><h2 id="sp-core-title">스타트업 멘토링</h2><p>기업의 문제를 진단하고, 실행할 실험을 정하고, 변화를 점검합니다. 기존 방법론과 멘토링 기록은 이곳에서 이어가세요.</p></div>
              <div className="sp-core-actions"><Link href={LINKS.method.href} className="sp-text-link">{LINKS.method.label} <Icon name="arrow" size={17} /></Link><Link href={LINKS.home.href} className="sp-text-link">{LINKS.home.label} <Icon name="arrow" size={17} /></Link></div>
            </div>
          </div>
        </section>
      </main>
      <PubFooter me={me} />
    </div>
  );
}
