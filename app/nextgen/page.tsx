'use client';

import Link from 'next/link';
import { useState, type KeyboardEvent } from 'react';
import { Icon } from '@/components/icons';
import { PubFooter, PubNav, useOptionalMe } from '@/components/Public';
import { BENCHMARKS, CHECKIN_ITEMS, JOURNEY, MENTOR_TRAINING, SESSION_FLOW, TOPICS } from '@/lib/nextgen-content';
import { STORIES } from '@/lib/nextgen-stories';

const SAGA_SOURCE = 'https://www.saga121.com/newsletter-post/2025-saga-story-3%EC%9B%94%ED%98%B8/';
const TOPIC_ICONS = ['compass', 'user', 'users', 'sparkle', 'map', 'stairs'];
const ROLES = [
  {
    id: 'mentee', label: '청년', icon: 'user', title: '내 속도와 내 선택을 지키며',
    intro: '고민을 완벽하게 정리하지 않아도 됩니다. 지금 가장 필요한 대화부터 시작합니다.',
    steps: [
      ['만남 전', '원하는 도움과 대화 방식을 적고, 이번 과정에서 바라는 변화 한 가지를 고릅니다.'],
      ['만나는 동안', '멘토와 목표를 함께 정하고, 다음 만남까지 해볼 작은 행동을 직접 선택합니다.'],
      ['만남 뒤', '1분 피드백으로 대화 경험을 전하고, 필요하면 운영팀에 재매칭·잠시 쉬기를 요청합니다.'],
    ],
    cta: '나의 고민 정리하기',
  },
  {
    id: 'mentor', label: '멘토', icon: 'compass', title: '좋은 경험에, 좋은 질문을 더합니다',
    intro: '경험은 대화를 여는 자원입니다. 청년이 스스로 선택하도록 돕는 공통 진행 틀을 함께 사용합니다.',
    steps: [
      ['준비', '120분 사전교육으로 경청·질문·관계의 경계·기록 방법을 익히고 역할을 합의합니다.'],
      ['진행', '60분 회기 가이드를 바탕으로 청년의 이야기를 듣고, 허락을 구한 뒤 경험과 선택지를 나눕니다.'],
      ['성장', '합의한 실천과 다음 만남을 기록하고, 어려운 상황은 운영팀과 검토합니다.'],
    ],
    cta: '멘토링 운영 공간 보기',
  },
  {
    id: 'coordinator', label: '운영팀', icon: 'layers', title: '한 번의 연결을, 지속되는 동행으로',
    intro: '멘토에게 모든 책임을 맡기지 않습니다. 매칭부터 종결까지 운영팀이 관계의 흐름을 살핍니다.',
    steps: [
      ['연결', '주제 경험·일정·대화 선호를 확인하고 후보를 제안합니다. 양측 동의 후 만남을 시작합니다.'],
      ['지원', '진행 현황과 피드백을 확인하고, 연락 중단·재매칭·추가 지원 요청을 담당자가 다룹니다.'],
      ['개선', '목표 변화·참여 경험·후속 확인을 함께 검토해 다음 기수의 교육과 운영에 반영합니다.'],
    ],
    cta: '운영 공간 보기',
  },
] as const;

const FAQ = [
  { q: '취업 준비 중인 청년만 참여하나요?', a: '취업뿐 아니라 자기이해, 관계, 신앙과 일상, 학업과 자립, 전환기의 고민을 다룹니다. 사랑의교회 대학부·청년부를 위한 특별세션으로 설계했으며, 실제 참여 대상과 일정은 담당 운영자가 확인합니다.' },
  { q: '8주 동안 무엇을 하게 되나요?', a: '이번에 제안하는 파일럿은 8주 동안 1:1 멘토링 4회와 회기 사이의 작은 실천으로 구성됩니다. 시작·중간·종결 시 변화를 돌아보고, 종료 30일 후 실천이 이어지는지 확인합니다. 멘토와 청년이 일정과 속도를 함께 조정할 수 있습니다.' },
  { q: '어떤 멘토와 연결되나요?', a: '청년이 선택한 고민, 멘토의 경험, 가능한 시간과 방식, 대화 선호를 함께 살펴 운영자가 연결을 제안합니다. 경력이나 점수만으로 자동 확정하지 않고 양측이 수락한 뒤 시작하는 것을 원칙으로 합니다.' },
  { q: '마음이 맞지 않거나 잠시 쉬고 싶으면요?', a: '이유를 자세히 설명하지 않아도 운영팀에 재매칭·중단·휴식을 요청할 수 있습니다. 첫 만남에서 기대와 대화 방식을 맞추고, 각 회기의 피드백을 통해 필요한 조정을 확인합니다.' },
  { q: '신앙이나 성격을 점수로 평가하나요?', a: '그렇지 않습니다. 목표가 얼마나 분명해졌는지, 다음 행동에 자신감이 생겼는지, 도움을 요청할 사람을 알고 있는지를 스스로 돌아봅니다. 응답하지 않아도 참여와 종결에 불이익이 없습니다. 이 문항은 프로그램 개선을 위한 비임상 체크인이며 신앙·인격·정신건강 진단이나 서열화에 사용하지 않습니다.' },
  { q: '대화 기록과 피드백은 어떻게 다루나요?', a: '운영에 필요한 목표·합의한 실천·다음 일정 중심으로 짧게 기록합니다. 민감한 개인사나 제3자의 신상은 자세히 남기지 않습니다. 기록의 열람 범위와 동의 내용을 확인한 뒤 작성하고, 운영팀에게만 전할 내용은 별도 지원 요청으로 전달합니다.' },
  { q: '전문적인 도움이 필요하면 어떻게 하나요?', a: '멘토링의 범위를 넘어서는 어려움은 청년의 의사를 확인해 담당 교역자·전문 상담 등 적절한 지원으로 연결하는 것을 원칙으로 합니다. 멘토가 진단이나 치료를 맡지 않으며, 신앙적인 조언을 전문적인 돌봄의 대체 수단으로 사용하지 않습니다.' },
];

function SectionHeading({ number, eyebrow, title, children }: { number: string; eyebrow: string; title: string; children?: React.ReactNode }) {
  return <div className="ng-section-heading"><p className="ng-eyebrow"><span>{number}</span>{eyebrow}</p><h2>{title}</h2>{children && <p className="ng-section-intro">{children}</p>}</div>;
}

function MentoringStories() {
  return (
    <section id="ng-stories" aria-labelledby="ng-stories-title" className="ng-section ng-paper">
      <div className="ng-container">
        <div className="ng-section-heading">
          <p className="ng-eyebrow"><Icon name="book" size={18} /> 멘토링 가상 사례 {STORIES.length}편</p>
          <h2 id="ng-stories-title">이런 고민도 멘토와 나눌 수 있을까요?</h2>
          <p className="ng-section-intro">마음에 닿는 질문을 펼쳐 멘토와 나눈 대화와 그다음 이야기를 읽어 보세요.</p>
          <p className="ng-fiction-note">인물과 대화는 모두 가상 사례입니다. 사진은 상황을 설명하는 참고용이며 실제 참여자의 모습이나 후기가 아닙니다.</p>
        </div>
        <div className="ng-stories">
          {STORIES.map((story, index) => (
            <details className="ng-story" key={story.name} open={index === 0}>
              <summary>
                <span className="ng-story-person">{story.name} · {story.age}세 · {story.situation}</span>
                <strong>“{story.question}”</strong>
                <span className="ng-story-toggle" aria-hidden="true" />
              </summary>
              <div className="ng-story-body">
                <a className="ng-story-photo" href={story.photo.source} target="_blank" rel="noopener noreferrer" title="Unsplash에서 원본 사진 보기 (새 창)">
                  <img src={`/images/nextgen/${story.photo.file}`} alt={story.photo.alt} loading="lazy" />
                  <span>참고 사진 · Unsplash ↗</span>
                  <span>{story.photo.author}</span>
                </a>
                <div>
                  <h3>{story.name}의 고민</h3>
                  <p>“{story.concern}”</p>
                  <span className="ng-story-topic">가상 사례 · {TOPICS.find(topic => topic.id === story.topic)?.title}</span>
                </div>
                <div className="ng-story-mentor">
                  <h3>멘토와 나눈 대화</h3>
                  <p>{story.mentor}</p>
                </div>
                <div>
                  <h3>다음 만남에서</h3>
                  <p>{story.followUp}</p>
                </div>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function NextGenerationPage() {
  const me = useOptionalMe();
  const [topicIndex, setTopicIndex] = useState(0);
  const [journeyIndex, setJourneyIndex] = useState(0);
  const [roleIndex, setRoleIndex] = useState(0);
  const topic = TOPICS[topicIndex];
  const journey = JOURNEY[journeyIndex];
  const role = ROLES[roleIndex];

  function moveRole(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number | undefined;
    if (event.key === 'ArrowRight') next = (index + 1) % ROLES.length;
    if (event.key === 'ArrowLeft') next = (index + ROLES.length - 1) % ROLES.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = ROLES.length - 1;
    if (next !== undefined) {
      event.preventDefault();
      setRoleIndex(next);
      document.getElementById(`ng-role-${ROLES[next].id}`)?.focus();
    }
  }

  return (
    <div className="pub ng-page">
      <PubNav me={me} />
      <main id="main">
        <section className="ng-hero" aria-labelledby="ng-title">
          <div className="ng-container">
            <div className="ng-hero-grid">
              <div className="ng-hero-copy">
                <p className="ng-eyebrow"><span className="ng-sun" aria-hidden="true" />사랑글로벌아카데미 · 다음세대 멘토링</p>
                <h1 id="ng-title">답을 정해주기보다,<br /><em>함께 길을 찾습니다.</em></h1>
                <p className="ng-hero-lead">취업부터 인생의 방향까지.<br />청년의 이야기를 듣고, 작은 실천을 함께 만들고,<br className="ng-desktop-break" /> 그다음 걸음까지 살피는 멘토링입니다.</p>
                <div className="ng-actions">
                  <Link href="/nextgen/workspace" className="ng-button ng-button-primary">내 멘토링 준비하기 <Icon name="arrow" size={18} /></Link>
                  <a href="#ng-stories" className="ng-text-link">가상 사례 {STORIES.length}편 보기 <span aria-hidden="true">↓</span></a>
                  <a href="#ng-journey" className="ng-text-link">8주 여정 살펴보기 <span aria-hidden="true">↓</span></a>
                </div>
                <p className="ng-hero-note">대학부·청년부를 위한 운영 설계 · 8주 파일럿 제안</p>
              </div>
              <div className="ng-hero-visual">
                <figure className="ng-hero-photo"><img src="/images/mentoring.jpg" alt="테이블에 함께 앉아 이야기를 나누는 사람들" width="1600" height="1067" fetchPriority="high" /><figcaption>멘토링 대화를 표현한 참고 이미지</figcaption></figure>
                <div className="ng-hero-card"><span className="ng-round-icon"><Icon name="users" size={22} /></span><div><strong>내 이야기를 듣는 한 사람</strong><p>지속되는 동행을 돕는 운영팀</p></div><span className="ng-card-dot" aria-hidden="true" /></div>
                <div className="ng-photo-label"><span aria-hidden="true">＋</span> 경험을 나누고, 가능성을 발견하는 시간</div>
              </div>
            </div>
            <div className="ng-format-strip" aria-label="제안하는 프로그램 구성"><div><strong>8주</strong><span>나의 속도를 찾는 과정</span></div><div><strong>4번</strong><span>목표를 함께 살피는 만남</span></div><div><strong>1분</strong><span>매 회기 뒤 솔직한 피드백</span></div><div><strong>30일 후</strong><span>다음 걸음의 후속 확인</span></div></div>
          </div>
        </section>

        <section className="ng-origin"><div className="ng-container ng-origin-grid"><p className="ng-origin-label">이어온 사역 위에<br /><strong>새로운 동행의 틀을</strong></p><div><p>SaGA 다음세대선교그룹은 <strong>‘갓생 멘토링’</strong>으로 대학생과 청년을 섬겨왔습니다. 멘토 한 분 한 분의 소중한 경험에 공통 준비, 대화의 틀, 피드백과 후속 확인을 더합니다.</p><a className="ng-source-link" href={SAGA_SOURCE} target="_blank" rel="noopener noreferrer">SaGA 공식 소식지 · 2025.03.31 <span aria-hidden="true">↗</span></a></div></div></section>

        <MentoringStories />

        <section id="ng-topics" className="ng-section"><div className="ng-container">
          <SectionHeading number="01" eyebrow="어떤 이야기든, 여기서 시작" title="지금, 어떤 고민이 있나요?">가까운 주제를 골라보세요. 대화의 출발점과 해볼 수 있는 작은 행동을 보여드립니다.</SectionHeading>
          <div className="ng-topic-layout"><div className="ng-topic-buttons" aria-label="고민 주제 선택">{TOPICS.map((item, i) => <button key={item.id} type="button" className={`ng-topic-button${i === topicIndex ? ' is-active' : ''}`} aria-pressed={i === topicIndex} aria-controls="ng-topic-detail" onClick={() => setTopicIndex(i)}><span className="ng-topic-icon"><Icon name={TOPIC_ICONS[i]} size={23} /></span><span>{item.title}</span><span className="ng-topic-arrow" aria-hidden="true">↗</span></button>)}</div>
            <div id="ng-topic-detail" className="ng-topic-detail" aria-live="polite" aria-atomic="true"><p className="ng-mini-label">이런 질문에서 출발합니다</p><h3>“{topic.question}”</h3><div className="ng-topic-guidance"><div><span className="ng-small-icon"><Icon name="stairs" size={18} /></span><div><h4>이번 주, 작은 한 걸음</h4><p>{topic.action}</p></div></div><div><span className="ng-small-icon"><Icon name="compass" size={18} /></span><div><h4>함께 살필 멘토</h4><p>{topic.mentor}</p></div></div></div><details className="ng-question-details"><summary>대화를 여는 질문 더 보기</summary><ul>{topic.questions.map(question => <li key={question}>{question}</li>)}</ul></details></div>
          </div>
          <p className="ng-soft-note"><Icon name="users" size={18} /> 아직 고민이 잘 정리되지 않아도 괜찮습니다. 첫 만남에서 함께 정리합니다.</p>
        </div></section>

        <section id="ng-journey" className="ng-section ng-sage"><div className="ng-container">
          <SectionHeading number="02" eyebrow="만남 뒤에도 이어지는 변화" title="8주, 그리고 그다음의 한 걸음">준비부터 종료 30일 후까지. 아래 단계를 누르면 그 시점에 무엇을 함께 만들지 볼 수 있습니다.</SectionHeading>
          <div className="ng-journey-layout"><ol className="ng-journey-list">{JOURNEY.map((item, i) => <li key={item.step}><button type="button" className={`ng-journey-button${i === journeyIndex ? ' is-active' : ''}`} aria-pressed={i === journeyIndex} aria-controls="ng-journey-detail" onClick={() => setJourneyIndex(i)}><span className="ng-step-number">{String(i + 1).padStart(2, '0')}</span><span><span className="ng-step-week">{item.week}</span><strong>{item.title}</strong></span><Icon name="arrow" size={18} /></button></li>)}</ol><div className="ng-journey-detail" id="ng-journey-detail" aria-live="polite" aria-atomic="true"><span className="ng-journey-large" aria-hidden="true">{String(journeyIndex + 1).padStart(2, '0')}</span><p className="ng-mini-label">{journey.week}</p><h3>{journey.title}</h3><p>{journey.description}</p><div className="ng-output"><Icon name="file" size={21} /><div><h4>함께 남길 것</h4><p>{journey.output}</p></div></div><p className="ng-journey-foot">서로의 일정을 확인하고, 청년의 상황에 맞게 속도를 조정합니다.</p></div></div>
          <p className="ng-caption">8주·4회기는 KeepMentor가 제안하는 파일럿 구성입니다. 참고 기관의 프로그램 기간과 효과를 그대로 적용한 것이 아닙니다.</p>
        </div></section>

        <section id="ng-session" className="ng-section"><div className="ng-container">
          <div className="ng-heading-with-side"><SectionHeading number="03" eyebrow="경험을 공통 운영의 힘으로" title="좋은 대화를 만드는 60분">경청에서 시작해, 청년이 직접 고른 실천으로 마칩니다. 주제와 상황에 따라 시간을 조정할 수 있습니다.</SectionHeading><div className="ng-time-badge"><Icon name="clock" size={24} /><strong>60</strong><span>분의 대화</span></div></div>
          <ol className="ng-session-flow">{SESSION_FLOW.map((item, i) => <li key={item.title}><div className="ng-flow-top"><span>{String(i + 1).padStart(2, '0')}</span><strong>{item.minutes}분</strong></div><h3>{item.title}</h3><p className="ng-session-question">{item.question}</p><p className="ng-session-output">{item.output}</p></li>)}</ol>
          <div className="ng-listening-note"><Icon name="users" size={25} /><p><strong>먼저 충분히 듣습니다.</strong> 조언을 하기 전 허락을 구하고, 멘토의 경험을 여러 선택지 중 하나로 나눕니다. 기도와 신앙 대화도 청년의 의사와 필요를 존중합니다.</p></div>
        </div></section>

        <section id="ng-roles" className="ng-section ng-paper"><div className="ng-container">
          <SectionHeading number="04" eyebrow="각자의 역할이 만날 때" title="청년·멘토·운영팀, 함께 걷습니다">누가 무엇을 준비하고, 어떤 도움을 주고받을지 처음부터 분명하게 합니다.</SectionHeading>
          <div className="ng-role-tabs" role="tablist" aria-label="참여 역할">{ROLES.map((item, i) => <button key={item.id} type="button" id={`ng-role-${item.id}`} role="tab" aria-selected={roleIndex === i} aria-controls="ng-role-panel" tabIndex={roleIndex === i ? 0 : -1} onClick={() => setRoleIndex(i)} onKeyDown={event => moveRole(event, i)} className={roleIndex === i ? 'is-active' : ''}><Icon name={item.icon} size={19} />{item.label}</button>)}</div>
          <div id="ng-role-panel" role="tabpanel" aria-labelledby={`ng-role-${role.id}`} tabIndex={0} className="ng-role-panel"><div className="ng-role-summary"><p className="ng-mini-label">{role.label}의 동행 안내</p><h3>{role.title}</h3><p>{role.intro}</p><Link className="ng-text-link" href="/nextgen/workspace">{role.cta} <Icon name="arrow" size={17} /></Link></div><ol className="ng-role-steps">{role.steps.map(([title, body], i) => <li key={title}><span>{i + 1}</span><div><h4>{title}</h4><p>{body}</p></div></li>)}</ol></div>
          <div id="training" className="ng-training"><div><span className="ng-tag"><Icon name="book" size={16} /> 멘토 사전교육 · 120분 제안</span><h3>좋은 의도를, 준비된 역량으로</h3><p>공통 교육과 짧은 역할 연습으로 첫 만남을 준비합니다.</p></div><div className="ng-training-grid">{MENTOR_TRAINING.map((item, i) => <div key={item.title}><div className="ng-training-top"><span>{String(i + 1).padStart(2, '0')}</span><strong>{item.duration}분</strong></div><h4>{item.title}</h4><p>{item.description}</p></div>)}</div></div>
        </div></section>

        <section id="ng-growth" className="ng-section"><div className="ng-container">
          <SectionHeading number="05" eyebrow="변화를 돌아보는 기준" title="사람을 채점하지 않고, 변화를 살핍니다">시작·중간·종결에 같은 질문으로 스스로 돌아봅니다. 응답은 선택이며 건너뛸 수 있습니다. 점수는 대화를 돕는 참고이며, 진단이나 신앙 평가가 아닙니다.</SectionHeading>
          <div className="ng-growth-grid">{CHECKIN_ITEMS.map((item, i) => <article className="ng-growth-card" key={item.id}><span className="ng-growth-icon"><Icon name={['compass', 'stairs', 'users'][i]} size={26} /></span><p className="ng-mini-label">체크인 {String(i + 1).padStart(2, '0')}</p><h3>{item.label}</h3><p>{['내가 바라는 변화와 중요한 선택을 내 말로 설명할 수 있는지 돌아봅니다.', '작은 행동을 시작하고, 막히면 방법을 바꿔 다시 해볼 수 있는지 살핍니다.', '혼자 버티지 않고 도움을 구할 사람과 방법을 알고 있는지 확인합니다.'][i]}</p></article>)}</div>
          <div className="ng-review-grid"><div><h3><Icon name="pen" size={20} /> 만남마다, 1분 피드백</h3><p>충분히 들었나요? 내 선택을 존중받았나요? 다음 행동이 분명해졌나요? 운영팀의 도움이 필요한가요?</p></div><div><h3><Icon name="loop" size={20} /> 종결할 때, 함께 쓰는 성장 기록</h3><p>처음의 목표, 실제로 해본 일, 달라진 점, 남은 고민과 30일 뒤 확인할 행동을 함께 정리합니다.</p></div></div>
          <p className="ng-caption">자체 제작한 비임상 문항입니다. 개인 간 순위·신앙 점수·인격 등급을 만들지 않으며, 운영 지표에는 응답 인원과 기준을 함께 표시합니다.</p>
        </div></section>

        <section id="ng-benchmarks" className="ng-section ng-sage"><div className="ng-container">
          <SectionHeading number="06" eyebrow="공식 사례에서 배운 운영 원칙" title="좋은 동행에는, 함께 지키는 방식이 있습니다">기관이 직접 공개한 자료를 확인하고, 우리 공동체에 적용할 요소를 구분했습니다.</SectionHeading>
          <div className="ng-benchmark-grid">{BENCHMARKS.map(item => <article key={item.id} className="ng-benchmark-card"><div className="ng-benchmark-meta"><span>{item.type === 'church' ? '교회·기독교 사역' : item.type === 'university' ? '대학·교육기관' : '멘토링 운영 기준'}</span><span>{item.dateNote}</span></div><h3>{item.name}</h3><p>{item.fact}</p><div className="ng-adaptation"><span>이번 설계에 반영</span><p>{item.adaptation}</p></div><a href={item.url} className="ng-source-link" target="_blank" rel="noopener noreferrer" aria-label={`${item.name} 공식 자료 보기 (새 창)`}>공식 자료 보기 <span aria-hidden="true">↗</span></a></article>)}</div>
          <p className="ng-caption">참고 사례이며 해당 기관의 제휴·인증을 뜻하지 않습니다. 공개 자료에서 확인한 운영 방식을 참고했으며 동일한 효과를 보장하지 않습니다.</p>
        </div></section>

        <section id="ng-faq" className="ng-section"><div className="ng-container ng-faq-layout"><div><SectionHeading number="07" eyebrow="시작하기 전, 궁금한 점" title="편안한 만남을 위한 약속" /><div id="care" className="ng-care-note"><Icon name="shield" size={25} /><p><strong>청년의 선택을 중심에 둡니다.</strong><br />참여·기록·공유의 동의를 확인하고, 관계를 바꾸거나 잠시 멈출 선택을 존중합니다.</p></div></div><div className="ng-faq">{FAQ.map(item => <details key={item.q}><summary>{item.q}<span aria-hidden="true">+</span></summary><p>{item.a}</p></details>)}</div></div></section>

        <section className="ng-closing"><div className="ng-container"><p className="ng-eyebrow">작은 대화가 다음 걸음이 되도록</p><h2>지금의 고민에서,<br />함께 시작해볼까요?</h2><p>완성된 계획이 없어도 괜찮습니다.<br />나의 이야기를 정리하는 것부터 시작합니다.</p><Link href="/nextgen/workspace" className="ng-button ng-button-gold">다음세대 멘토링 준비하기 <Icon name="arrow" size={19} /></Link><p className="ng-closing-note">KeepMentor의 운영 설계와 준비 공간입니다.<br />실제 모집 일정·멘토 배정·후속 지원은 담당 운영자의 확인을 거쳐 진행합니다.</p></div></section>
      </main>
      <PubFooter me={me} />
    </div>
  );
}
