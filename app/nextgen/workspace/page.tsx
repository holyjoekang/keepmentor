'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PubNav } from '@/components/Public';
import { TopBar, downloadText } from '@/components/ui';
import { call, currentUser, MODE, type Me } from '@/lib/client';
import { TOPICS, SESSION_FLOW, CHECKIN_ITEMS } from '@/lib/nextgen-content';
import type { NextGenHome, NextGenView, NextGenApplyInput, NextGenTopic, NextGenPhase, NextGenSession, NextGenQueue } from '@/lib/nextgen';
import './workspace.css';

const STATUS = { pending: '연결 기다리는 중', proposed: '서로의 수락 기다리는 중', active: '함께하는 중', rematch: '새로운 연결 요청', closed: '8주 돌아보기 완료', withdrawn: '참여 철회' };
const FORMAT = { online: '온라인', inperson: '대면', either: '둘 다 가능' };
const PHASES: { id: NextGenPhase; title: string; when: string }[] = [
  { id: 'baseline', title: '시작점', when: '첫 만남 전' },
  { id: 'midpoint', title: '중간 점검', when: '두 번째 만남 이후' },
  { id: 'closing', title: '마무리', when: '네 번째 만남 이후' },
  { id: 'followup', title: '30일 후', when: '종결 뒤 이어간 변화' },
];
const topicTitle = (topic: string) => TOPICS.find(t => t.id === topic)?.title ?? topic;
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const displayDate = (date: string) => date ? new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', year: 'numeric', month: 'short', day: 'numeric' }).format(new Date(date)) : '미정';
type Run = (work: () => Promise<unknown>, message: string) => Promise<boolean>;

export default function NextGenWorkspace() {
  const [me, setMe] = useState<Me | null | undefined>();
  const [data, setData] = useState<NextGenHome | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<'mine' | 'mentoring' | 'operations'>('mine');
  const [selected, setSelected] = useState('');
  const [showApply, setShowApply] = useState(false);

  async function load() { const result = await call('nextgenHome'); setData(result); return result; }
  useEffect(() => {
    let active = true;
    currentUser().then(async user => {
      if (!active) return;
      setMe(user);
      if (user) {
        try {
          const result = await call('nextgenHome');
          if (!active) return;
          setData(result);
          if (!result.mine.length && result.mentoring.length) setTab('mentoring');
          else if (!result.mine.length && result.is_operator) setTab('operations');
        } catch (e) { if (active) setError((e as Error).message); }
      }
    }).catch(e => { if (active) { setError((e as Error).message); setMe(null); } });
    return () => { active = false; };
  }, []);

  const run: Run = async (work, message) => {
    setBusy(true); setError(''); setNotice('');
    try { await work(); await load(); setNotice(message); return true; }
    catch (e) { setError((e as Error).message); return false; }
    finally { setBusy(false); }
  };
  const items = tab === 'mentoring' ? data?.mentoring ?? [] : data?.mine ?? [];
  const view = items.find(item => item.id === selected) ?? items.find(item => item.status !== 'withdrawn') ?? items[0];
  const canApply = !!data && !data.mine.some(item => !['closed', 'withdrawn'].includes(item.status));

  return <div className="ng-workspace">
    {me ? <TopBar me={me} /> : <PubNav />}
    <main id="main" className="ngw-wrap">
      <Link href="/nextgen" className="ngw-back">← 다음세대 멘토링 안내</Link>
      <header className="ngw-heading">
        <div><p className="eyebrow">Next Generation · 나의 동행</p><h1>함께 걷는 다음 한 걸음</h1><p>고민을 정리하고, 만나고, 작은 실천을 돌아보는 공간입니다.</p></div>
        {me && <div className="ngw-person">{me.name}님<span>기존 KeepMentor 계정</span></div>}
      </header>
      {MODE === 'demo' && <div className="ngw-banner"><strong>기능 체험 모드</strong> 이 브라우저에만 저장되는 가상 체험입니다. 실제 신청이나 운영 DB 저장이 아닙니다. 개인 사연과 연락처 대신 가상 내용을 사용하세요.</div>}
      <div className="ngw-feedback" aria-live="polite" aria-atomic="true">{notice && <p className="ngw-success">{notice}</p>}{error && <p role="alert" className="ngw-error">{error}</p>}</div>
      {me === undefined && <p role="status">계정 확인 중…</p>}
      {me === null && <section className="ngw-card ngw-welcome">
        <span className="ngw-stepmark">01</span><h2>내 계정에서 동행을 시작하세요</h2><p>기존 KeepMentor 이메일과 접근 코드를 사용합니다. 계정이 없다면 기존 KeepMentor 운영자에게 등록을 요청해 주세요.</p>
        <Link href="/login?next=%2Fnextgen%2Fworkspace" className="btn primary">로그인하고 계속하기</Link>
        <p className="ngw-fine">기록은 로그인한 본인과 수락한 담당 멘토에게 필요한 범위에서만 보입니다. 운영자는 배정과 진행 상태를 확인합니다.</p>
      </section>}
      {me && !data && !error && <p role="status">동행 기록을 불러오는 중…</p>}
      {me && data && <>
        <div className="ngw-tabs" aria-label="동행 역할별 화면">
          <button aria-pressed={tab === 'mine'} onClick={() => { setTab('mine'); setSelected(''); }}>나의 동행 <span>{data.mine.length}</span></button>
          <button aria-pressed={tab === 'mentoring'} onClick={() => { setTab('mentoring'); setSelected(''); }}>멘토로 함께하기 <span>{data.mentoring.length}</span></button>
          {data.is_operator && <button aria-pressed={tab === 'operations'} onClick={() => setTab('operations')}>운영 현황</button>}
        </div>
        {tab === 'operations' && data.is_operator ? <Operations data={data} run={run} busy={busy} /> : <>
          {tab === 'mine' && canApply && <div className="ngw-start-row"><p>지금 가장 다루고 싶은 질문 하나에서 출발합니다.</p><button className="primary" onClick={() => setShowApply(v => !v)} aria-expanded={showApply}>{showApply ? '신청서 닫기' : '다음세대 멘토링 신청'}</button></div>}
          {tab === 'mine' && canApply && showApply && <ApplyForm busy={busy} onSave={async input => { const ok = await run(() => call('nextgenApply', input), '신청을 저장했습니다. 운영자가 희망 조건을 확인하고 멘토를 제안합니다.'); if (ok) setShowApply(false); }} />}
          {!items.length && !(tab === 'mine' && showApply) && <section className="ngw-card ngw-empty"><h2>{tab === 'mine' ? '아직 시작한 동행이 없습니다' : '배정받은 동행이 없습니다'}</h2><p>{tab === 'mine' ? '청년이 직접 정한 목표와 선호를 바탕으로 운영자가 연결을 돕습니다.' : '운영자가 교육 이수와 활동 가능 여부를 확인한 뒤 제안합니다. 제안이 오면 주제와 일정을 확인하고 수락할 수 있습니다.'}</p><Link href="/nextgen#training" className="ngw-textlink">멘토 준비 과정과 역할 보기 →</Link></section>}
          {!!items.length && <div className="ngw-work-grid">
            <aside className="ngw-list" aria-label="내 동행 목록">{items.map(item => <button key={item.id} aria-pressed={view?.id === item.id} onClick={() => setSelected(item.id)}><span className={`ngw-status ngw-status-${item.status}`}>{STATUS[item.status]}</span><strong>{topicTitle(item.topic)}</strong><span>{item.role === 'mentor' ? item.mentee.name : (item.mentor?.name ?? '운영자 연결 대기')}</span><small>{item.sessions.length} / 4회 만남</small></button>)}</aside>
            {view && <JourneyDetail key={view.id} view={view} busy={busy} run={run} />}
          </div>}
        </>}
      </>}
      <footer className="ngw-footer">내 이야기를 말하는 범위와 다음 행동은 내가 정합니다. <Link href="/nextgen#care">동행 원칙과 도움 연결</Link></footer>
    </main>
  </div>;
}

function ApplyForm({ busy, onSave }: { busy: boolean; onSave: (input: NextGenApplyInput) => Promise<void> }) {
  const [f, setF] = useState<NextGenApplyInput>({ topic: 'career', goal: '', preferences: { format: 'either', availability: '', mentor_preference: '' }, adult_confirmed: false, privacy_consent: false, participation_consent: false });
  const topic = TOPICS.find(t => t.id === f.topic)!;
  return <section className="ngw-card"><p className="eyebrow">신청 · 약 5분</p><h2>어떤 고민을 함께 이야기하고 싶나요?</h2><p className="ngw-muted">자세한 사연 대신 기대하는 변화만 적어주세요. 이 화면은 만 19세 이상 청년의 자발적 참여를 위한 시작 과정입니다. 만 19세 미만은 담당 사역자에게 별도 절차를 문의해 주세요.</p>
    <form className="ngw-form" onSubmit={e => { e.preventDefault(); onSave(f); }}>
      <fieldset disabled={busy}><legend>지금 다룰 주제 한 가지</legend><div className="ngw-topic-choices">{TOPICS.map(t => <label key={t.id} className={f.topic === t.id ? 'chosen' : ''}><input type="radio" name="topic" value={t.id} checked={f.topic === t.id} onChange={() => setF({ ...f, topic: t.id as NextGenTopic })} />{t.title}</label>)}</div></fieldset>
      <div className="ngw-prompt"><strong>이런 질문에서 시작해도 좋아요</strong><p>{topic.question}</p></div>
      <label htmlFor="ng-goal">8주 뒤 조금 달라지기를 바라는 것 <span>담당 멘토 수락 후 공유</span></label><textarea id="ng-goal" value={f.goal} required maxLength={600} placeholder="예: 하고 싶은 일이 막연해요. 관심 있는 직무 두 가지를 비교하고 현직자에게 한 번 질문해보고 싶어요." onChange={e => setF({ ...f, goal: e.target.value })} />
      <p className="ngw-fine">진단명, 주민등록번호, 금융정보, 제3자의 사연은 적지 마세요. 신앙 대화나 기도는 원하는 경우에만 함께합니다.</p>
      <div className="ngw-two"><div><label htmlFor="ng-format">만남 방식</label><select id="ng-format" value={f.preferences.format} onChange={e => setF({ ...f, preferences: { ...f.preferences, format: e.target.value as 'online' | 'inperson' | 'either' } })}>{Object.entries(FORMAT).map(([key, value]) => <option key={key} value={key}>{value}</option>)}</select></div><div><label htmlFor="ng-availability">가능한 시간 <span>운영자·제안된 멘토에게 공유</span></label><input id="ng-availability" required maxLength={160} value={f.preferences.availability} placeholder="예: 평일 저녁 / 토요일 오전" onChange={e => setF({ ...f, preferences: { ...f.preferences, availability: e.target.value } })} /></div></div>
      <label htmlFor="ng-preference">바라는 멘토의 경험·대화 방식 <span>선택 · 운영자·제안된 멘토에게 공유</span></label><input id="ng-preference" maxLength={240} value={f.preferences.mentor_preference} placeholder="예: 첫 직장 경험을 듣고 싶어요 / 먼저 충분히 들어주시면 좋겠어요" onChange={e => setF({ ...f, preferences: { ...f.preferences, mentor_preference: e.target.value } })} />
      <details className="ngw-disclosure"><summary>기록과 공유 범위 확인하기</summary><p>신청 목적은 멘토 연결과 8주 동행 운영입니다. 기존 계정 이름·이메일, 선택 주제·시간·선호·동의 시각을 사용합니다. 목표와 합의한 회기 기록은 본인과 양측 수락을 마친 담당 멘토가 봅니다. 개인 피드백과 자가점검은 본인에게만 보이며, 운영자는 응답자 5명 이상일 때 집계값을 확인합니다.</p><p>참여 철회 시 이 기능의 목표·회기·피드백·자가점검·성찰 내용을 삭제하고 기본 계정과 참여·철회 식별 기록은 유지합니다. 운영진에게 지원을 요청하면 요청 여부와 계정 연락처가 운영 화면에 표시됩니다. 상담 내용은 AI로 자동 전송되지 않습니다.</p><p>참여하지 않거나 질문을 건너뛰어도 기존 KeepMentor 계정 이용에는 영향이 없습니다. 실제 기수의 일정과 보존 기간, 연락 담당자는 운영 안내를 함께 확인하세요.</p></details>
      <label className="ngw-checkbox"><input type="checkbox" required checked={f.adult_confirmed} onChange={e => setF({ ...f, adult_confirmed: e.target.checked })} />만 19세 이상입니다.</label>
      <label className="ngw-checkbox"><input type="checkbox" required checked={f.privacy_consent} onChange={e => setF({ ...f, privacy_consent: e.target.checked })} />기록의 목적·공유 범위와 철회 방법을 확인했고, 필요한 기록 저장에 동의합니다.</label>
      <label className="ngw-checkbox"><input type="checkbox" required checked={f.participation_consent} onChange={e => setF({ ...f, participation_consent: e.target.checked })} />자발적으로 참여하며, 상호 존중·비밀 유지·재매칭과 중단 선택을 이해했습니다.</label>
      <button type="submit" className="primary" disabled={busy}>{busy ? '저장 중…' : MODE === 'demo' ? '가상 신청 저장하기' : '신청 저장하기'}</button>
    </form>
  </section>;
}

function JourneyDetail({ view: v, busy, run }: { view: NextGenView; busy: boolean; run: Run }) {
  const [section, setSection] = useState<'sessions' | 'checkin' | 'review'>('sessions');
  const [withdrawConfirm, setWithdrawConfirm] = useState(false);
  const own = v.role === 'mentee';
  const active = v.status === 'active';
  const done = v.status === 'closed';
  const topic = TOPICS.find(t => t.id === v.topic)!;
  const allowed = !['withdrawn'].includes(v.status);
  const requestSupport = () => run(() => call('nextgenRequestSupport', v.id), '운영 화면에 대화 요청을 표시했습니다. 운영자가 기존 계정 연락처로 후속 안내할 수 있습니다.');
  return <div className="ngw-detail">
    <section className="ngw-card"><div className="ngw-row"><span className={`ngw-status ngw-status-${v.status}`}>{STATUS[v.status]}</span><span className="ngw-muted">신청 {displayDate(v.created_at)}</span></div><h2>{topicTitle(v.topic)}</h2>
      {v.goal && <blockquote className="ngw-goal">{v.goal}</blockquote>}
      <dl className="ngw-match"><div><dt>청년</dt><dd>{v.mentee.name}</dd></div><div><dt>멘토</dt><dd>{v.mentor?.name ?? '연결 대기'}</dd></div><div><dt>만남</dt><dd>{FORMAT[v.preferences.format]} · {v.preferences.availability || '미정'}</dd></div></dl>
      {v.preferences.mentor_preference && <p className="ngw-muted">희망: {v.preferences.mentor_preference}</p>}
      {done && v.followup_due_at && <p className="ngw-prompt">다음 돌아보기: {displayDate(v.followup_due_at)}부터 30일 후 점검을 남길 수 있습니다. 자동 알림은 발송되지 않습니다.</p>}
      {v.status === 'withdrawn' && <p>참여를 철회했습니다. 이 동행의 개인 기록이 삭제되었고 담당 멘토의 접근도 종료되었습니다.</p>}
      {v.status === 'proposed' && <div className="ngw-proposal"><h3>서로의 동의로 연결됩니다</h3><p>주제와 가능한 시간을 확인해 주세요. 양측이 수락하면 목표를 공유하고 첫 만남을 준비합니다.</p><p className="ngw-fine">청년 {v.match?.mentee_accepted ? '수락 완료' : '확인 전'} · 멘토 {v.match?.mentor_accepted ? '수락 완료' : '확인 전'}</p><div className="ngw-actions">{own ? <><button className="primary" disabled={busy || v.match?.mentee_accepted} onClick={() => run(() => call('nextgenRespond', v.id, 'accept'), '멘토 연결 제안을 수락했습니다.')}>이 멘토와 함께하기</button><button disabled={busy} onClick={() => run(() => call('nextgenRespond', v.id, 'rematch'), '다른 멘토 연결을 요청했습니다.')}>다른 연결 요청</button></> : <><button className="primary" disabled={busy || v.match?.mentor_accepted} onClick={() => run(() => call('nextgenMentorRespond', v.id, 'accept'), '멘토로서 제안을 수락했습니다.')}>멘토로 수락하기</button><button disabled={busy} onClick={() => run(() => call('nextgenMentorRespond', v.id, 'decline'), '운영자에게 이번 제안을 맡기기 어렵다고 알렸습니다.')}>이번 제안 사양하기</button></>}</div></div>}
      {(v.status === 'pending' || v.status === 'rematch') && <p className="ngw-prompt">운영자가 주제·가능 시간·선호를 확인하고 멘토를 제안합니다. 제안 전에는 목표 내용이 다른 멘토에게 공개되지 않습니다.</p>}
      {own && allowed && <div className="ngw-actions"><button disabled={busy || v.support_requested} onClick={requestSupport}>{v.support_requested ? '운영팀 대화 요청 중' : '운영팀과 따로 대화 요청'}</button>{active && <button disabled={busy} onClick={() => run(() => call('nextgenRespond', v.id, 'rematch'), '재매칭을 요청했습니다. 기존 멘토의 기록 접근이 종료되었습니다.')}>멘토 재매칭 요청</button>}<button className="ngw-quiet" onClick={() => setWithdrawConfirm(!withdrawConfirm)} aria-expanded={withdrawConfirm}>참여 철회</button></div>}
      {own && allowed && withdrawConfirm && <div className="ngw-dangerbox"><strong>이 동행의 개인 기록을 삭제하고 참여를 철회할까요?</strong><p>목표·회기 기록·피드백·자가점검·성찰을 삭제하며 되돌릴 수 없습니다. 기본 계정과 신청·철회 식별 기록은 유지됩니다. 필요하다면 먼저 내 기록을 내려받으세요.</p><div className="ngw-actions"><button disabled={busy} onClick={() => exportJourney(v)}>내 기록 내려받기</button><button disabled={busy} onClick={() => run(() => call('nextgenRespond', v.id, 'withdraw'), '참여 철회와 개인 기록 삭제를 완료했습니다.')}>삭제하고 철회하기</button><button onClick={() => setWithdrawConfirm(false)}>계속 참여하기</button></div></div>}
    </section>
    {allowed && (own || active || done) && <>
      <div className="ngw-tabs ngw-detail-tabs" aria-label="기록 보기"><button aria-pressed={section === 'sessions'} onClick={() => setSection('sessions')}>만남 기록</button>{own && <><button aria-pressed={section === 'checkin'} onClick={() => setSection('checkin')}>나의 돌아보기</button><button aria-pressed={section === 'review'} onClick={() => setSection('review')}>종합 성찰</button></>}</div>
      {section === 'sessions' && <>
        <section className="ngw-card"><div className="ngw-row"><h2>8주, 네 번의 만남</h2><span>{v.sessions.length} / 4회 기록</span></div><ol className="ngw-progress">{['관계와 목표', '선택과 실천', '중간 점검', '마무리'].map((label, i) => <li key={label} className={v.sessions.some(s => s.round_no === i + 1) ? 'complete' : ''}><span>{i + 1}</span><strong>{label}</strong><small>{[1, 3, 5, 8][i]}주</small></li>)}</ol>
          {!v.sessions.length && <p className="ngw-muted">첫 만남에서는 기대와 대화 방식을 맞추고 목표 한 가지를 정합니다. 회기 후 멘토가 합의한 핵심만 남깁니다.</p>}
          {v.sessions.map(s => <article key={s.round_no} className="ngw-session"><div className="ngw-row"><h3>{s.round_no}회차 · {s.date}</h3>{s.next_date && <span className="ngw-muted">다음 {s.next_date}</span>}</div><p className="ngw-preline">{s.summary}</p>{s.action && <p className="ngw-actionline"><strong>함께 정한 실천</strong>{s.action}</p>}{own && (active || done) && <FeedbackForm key={`${s.round_no}-${v.updated_at}`} view={v} round={s.round_no} busy={busy} run={run} />}</article>)}
        </section>
        {!own && active && <SessionEditor key={v.updated_at} view={v} busy={busy} run={run} />}
        <section className="ngw-card"><h2>오늘의 대화를 돕는 질문</h2><ul className="ngw-questions">{topic.questions.map(q => <li key={q}>{q}</li>)}</ul><details className="ngw-disclosure"><summary>60분 진행 가이드 펼치기</summary><ol className="ngw-session-flow">{SESSION_FLOW.map(s => <li key={s.title}><strong>{s.minutes}분 · {s.title}</strong><p>{s.question}</p><small>{s.output}</small></li>)}</ol></details></section>
      </>}
      {own && section === 'checkin' && <CheckinForm key={v.updated_at} view={v} busy={busy} run={run} />}
      {own && section === 'review' && <ReflectionForm key={v.updated_at} view={v} busy={busy} run={run} />}
    </>}
  </div>;
}

function SessionEditor({ view, busy, run }: { view: NextGenView; busy: boolean; run: Run }) {
  const editableRounds = [1, 2, 3, 4].filter(n => !view.sessions.find(s => s.round_no === n)?.read_only);
  const empty = (round = editableRounds.find(n => !view.sessions.some(s => s.round_no === n)) ?? editableRounds[editableRounds.length - 1] ?? 1) => ({ round_no: round, date: today(), summary: '', action: '', next_date: '' });
  const [f, setF] = useState(empty());
  function selectRound(round: number) { const s = view.sessions.find(s => s.round_no === round); setF(s ? { round_no: s.round_no, date: s.date, summary: s.summary, action: s.action, next_date: s.next_date } : empty(round)); }
  if (!editableRounds.length) return <section className="ngw-card"><h2>앞선 만남을 존중합니다</h2><p>네 회기의 기록은 이전 멘토와 작성한 내용입니다. 새 멘토에게 원문은 공유되지 않으며 수정할 수 없습니다. 추가 동행은 운영팀과 상의해 주세요.</p></section>;
  return <section className="ngw-card"><p className="eyebrow">멘토 기록 · 함께 확인한 내용</p><h2>이번 만남의 핵심을 남겨주세요</h2><p className="ngw-muted">청년에게 보여줄 합의한 요약과 작은 행동만 적습니다. 평가·추측·상담 원문은 적지 않습니다.</p><form className="ngw-form" onSubmit={async e => { e.preventDefault(); await run(() => call('nextgenSaveSession', view.id, f), '합의한 만남 기록을 저장했습니다.'); }}><div className="ngw-two"><div><label htmlFor="ng-round">회차</label><select id="ng-round" value={f.round_no} onChange={e => selectRound(Number(e.target.value))}>{[1, 2, 3, 4].map(n => <option key={n} value={n} disabled={view.sessions.find(s => s.round_no === n)?.read_only}>{n}회차{view.sessions.find(s => s.round_no === n)?.read_only ? ' · 이전 멘토 기록' : view.sessions.some(s => s.round_no === n) ? ' · 수정' : ''}</option>)}</select></div><div><label htmlFor="ng-session-date">만난 날짜 (한국 시간)</label><input id="ng-session-date" type="date" required value={f.date} onChange={e => setF({ ...f, date: e.target.value })} /></div></div><label htmlFor="ng-summary">청년과 함께 확인한 핵심</label><textarea id="ng-summary" required maxLength={1200} value={f.summary} onChange={e => setF({ ...f, summary: e.target.value })} /><label htmlFor="ng-action">청년이 선택한 다음 실천 한 가지</label><input id="ng-action" required maxLength={600} value={f.action} onChange={e => setF({ ...f, action: e.target.value })} /><label htmlFor="ng-next-date">다음 만남 날짜 (선택)</label><input id="ng-next-date" type="date" value={f.next_date} onChange={e => setF({ ...f, next_date: e.target.value })} /><button className="primary" disabled={busy}>만남 기록 저장</button></form></section>;
}

function Rating({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (value: string) => void }) {
  return <div className="ngw-rating"><label htmlFor={id}>{label}</label><select id={id} value={value} required onChange={e => onChange(e.target.value)}><option value="">선택</option><option value="1">1 · 전혀 그렇지 않다</option><option value="2">2 · 그렇지 않다</option><option value="3">3 · 보통이다</option><option value="4">4 · 그렇다</option><option value="5">5 · 매우 그렇다</option></select></div>;
}

function FeedbackForm({ view, round, busy, run }: { view: NextGenView; round: number; busy: boolean; run: Run }) {
  const old = view.feedback.find(f => f.round_no === round);
  const [f, setF] = useState({ safety: old ? String(old.safety) : '', listening: old ? String(old.listening) : '', agency: old ? String(old.agency) : '', comment: old?.comment ?? '', support_requested: old?.support_requested ?? false });
  return <details className="ngw-disclosure ngw-feedback-form"><summary>{old ? '저장한 1분 피드백 확인·수정' : '이 만남의 1분 피드백 남기기'}</summary><p className="ngw-fine">작성은 선택입니다. 원문은 멘토에게 공개되지 않습니다. 운영자는 5명 이상 응답의 집계만 보며, 따로 요청한 지원 여부는 확인할 수 있습니다.</p><form className="ngw-form" onSubmit={e => { e.preventDefault(); run(() => call('nextgenFeedback', view.id, { ...f, round_no: round, safety: Number(f.safety), listening: Number(f.listening), agency: Number(f.agency) }), '피드백을 저장했습니다. 담당 멘토에게 원문은 공개되지 않습니다.'); }}><Rating id={`safety-${round}`} label="안전하고 편안하게 이야기할 수 있었다" value={f.safety} onChange={safety => setF({ ...f, safety })} /><Rating id={`listening-${round}`} label="내 이야기를 충분히 들어주었다" value={f.listening} onChange={listening => setF({ ...f, listening })} /><Rating id={`agency-${round}`} label="내 의견과 선택을 존중받았다" value={f.agency} onChange={agency => setF({ ...f, agency })} /><label htmlFor={`comment-${round}`}>나를 위한 메모 (선택 · 본인만 열람)</label><textarea id={`comment-${round}`} maxLength={600} value={f.comment} onChange={e => setF({ ...f, comment: e.target.value })} /><label className="ngw-checkbox"><input type="checkbox" checked={f.support_requested} onChange={e => setF({ ...f, support_requested: e.target.checked })} />운영팀과 따로 대화하고 싶어요.</label><button disabled={busy}>피드백 저장</button></form></details>;
}

function CheckinForm({ view, busy, run }: { view: NextGenView; busy: boolean; run: Run }) {
  const [phase, setPhase] = useState<NextGenPhase>(view.status === 'closed' ? 'followup' : view.sessions.length >= 4 ? 'closing' : view.sessions.length >= 2 ? 'midpoint' : 'baseline');
  const old = view.checkins.find(c => c.phase === phase);
  const [f, setF] = useState({ clarity: old ? String(old.clarity) : '', confidence: old ? String(old.confidence) : '', support: old ? String(old.support) : '', reflection: old?.reflection ?? '' });
  const unavailable = phase === 'baseline' && view.sessions.length > 0 ? '시작점은 첫 만남 전 기록으로 보존합니다. 지금의 변화는 다음 시점에 남겨주세요.' : phase === 'midpoint' && view.sessions.length < 2 ? '중간 점검은 두 번째 만남 이후 열립니다.' : phase === 'closing' && view.sessions.length < 4 ? '마무리 점검은 네 번째 만남 이후 열립니다.' : phase === 'followup' && (!view.followup_due_at || Date.now() < Date.parse(view.followup_due_at)) ? (view.followup_due_at ? `30일 후 점검은 ${displayDate(view.followup_due_at)}부터 기록할 수 있습니다.` : '종합 성찰을 마치면 30일 뒤의 확인일이 정해집니다.') : '';
  function selectPhase(p: NextGenPhase) { setPhase(p); const c = view.checkins.find(c => c.phase === p); setF({ clarity: c ? String(c.clarity) : '', confidence: c ? String(c.confidence) : '', support: c ? String(c.support) : '', reflection: c?.reflection ?? '' }); }
  return <section className="ngw-card"><p className="eyebrow">나의 돌아보기 · 1~5점</p><h2>지금 나는 어디쯤 와 있나요?</h2><p className="ngw-muted">나 자신과 비교하는 세 가지 질문입니다. 심리검사나 신앙 평가가 아니며, 다른 사람과의 순위도 없습니다. 응답하지 않은 값은 0점으로 계산하지 않습니다.</p>
    <div className="ngw-phase-buttons">{PHASES.map(p => <button key={p.id} aria-pressed={phase === p.id} onClick={() => selectPhase(p.id)}>{p.title}<small>{p.when}</small>{view.checkins.some(c => c.phase === p.id) && <span>기록됨</span>}</button>)}</div>
    <form className="ngw-form" onSubmit={e => { e.preventDefault(); run(() => call('nextgenCheckin', view.id, { phase, clarity: Number(f.clarity), confidence: Number(f.confidence), support: Number(f.support), reflection: f.reflection }), '나의 돌아보기를 저장했습니다.'); }}>
      {CHECKIN_ITEMS.map(q => <Rating key={q.id} id={`check-${q.id}`} label={q.label} value={f[q.id]} onChange={value => setF({ ...f, [q.id]: value })} />)}
      <label htmlFor="ng-check-reflection">지금의 나에게 남길 말 (선택 · 본인만 열람)</label><textarea id="ng-check-reflection" maxLength={600} value={f.reflection} onChange={e => setF({ ...f, reflection: e.target.value })} /><button disabled={busy || !!unavailable} className="primary">{PHASES.find(p => p.id === phase)?.title} 기록 저장</button>{unavailable && <p className="ngw-prompt">{unavailable}</p>}
    </form>
    {!!view.checkins.length && <div className="ngw-comparison"><h3>내 기록의 변화</h3><div className="ngw-table-scroll"><table><caption>각 시점의 자기 응답 · 빈칸은 미응답</caption><thead><tr><th scope="col">항목</th>{PHASES.map(p => <th scope="col" key={p.id}>{p.title}</th>)}</tr></thead><tbody>{CHECKIN_ITEMS.map(q => <tr key={q.id}><th scope="row">{q.label}</th>{PHASES.map(p => <td key={p.id}>{view.checkins.find(c => c.phase === p.id)?.[q.id] ?? '—'}</td>)}</tr>)}</tbody></table></div><p className="ngw-fine">자기 응답의 변화입니다. 멘토링의 효과를 입증하는 점수나 임상적 변화로 해석하지 않습니다.</p></div>}
  </section>;
}

function ReflectionForm({ view, busy, run }: { view: NextGenView; busy: boolean; run: Run }) {
  const [f, setF] = useState(view.reflection ?? { learning: '', next_step: '', support_plan: '' });
  const ready = view.sessions.length >= 4;
  return <section className="ngw-card"><p className="eyebrow">종합 성찰 · 다음 30일</p><h2>나의 말로 동행을 마무리합니다</h2><p className="ngw-muted">네 번의 만남 뒤 작성합니다. 마무리 자가점검은 선택이며 응답하지 않아도 종결할 수 있습니다. 잘한 점·아직 남은 고민·이어갈 지원을 스스로 정리합니다. 내용은 본인만 열람합니다.</p>
    {!ready && <p className="ngw-prompt">현재 {view.sessions.length}/4회 만남을 기록했습니다. 네 번의 만남을 마친 뒤 나의 말로 돌아봐 주세요.</p>}
    <form className="ngw-form" onSubmit={e => { e.preventDefault(); run(() => call('nextgenReflect', view.id, f), '종합 성찰을 저장했습니다. 다음 30일의 작은 행동을 이어가세요.'); }}><label htmlFor="ng-learning">새롭게 알게 된 점과 직접 해본 것</label><textarea id="ng-learning" required maxLength={1000} value={f.learning} onChange={e => setF({ ...f, learning: e.target.value })} /><label htmlFor="ng-nextstep">다음 30일에 이어갈 행동 한 가지</label><textarea id="ng-nextstep" required maxLength={600} value={f.next_step} onChange={e => setF({ ...f, next_step: e.target.value })} /><label htmlFor="ng-support-plan">도움을 요청할 사람·자원과 남은 질문</label><textarea id="ng-support-plan" required maxLength={600} value={f.support_plan} onChange={e => setF({ ...f, support_plan: e.target.value })} /><div className="ngw-actions"><button disabled={busy || !ready} className="primary">종합 성찰 저장</button><button type="button" onClick={() => exportJourney(view)}>내 동행 기록 내려받기</button></div></form>
    <p className="ngw-fine">다운로드에는 본인의 기록이 포함됩니다. 원하는 사람에게만 직접 공유하세요. 후속 알림은 자동 발송되지 않으므로 멘토와 다음 확인일을 함께 정해 주세요.</p>
  </section>;
}

function Operations({ data, busy, run }: { data: NextGenHome; busy: boolean; run: Run }) {
  const [filter, setFilter] = useState('all');
  const m = data.metrics;
  const rows = data.queue.filter(q => filter === 'all' || (filter === 'support' ? q.support_requested : q.status === filter));
  return <div className="ngw-operations"><section className="ngw-card"><p className="eyebrow">운영자 · 연결과 품질 관리</p><h2>개인의 이야기는 보호하고, 동행은 놓치지 않습니다</h2><p>대기·매칭·회기 수·지원 요청을 확인합니다. 개인 목표, 회기 원문, 자유 피드백, 신앙과 건강에 관한 내용은 이 화면에 제공하지 않습니다.</p><div className="ngw-operator-principles"><span>멘토 교육 이수 확인</span><span>가능 시간·주제 경험 확인</span><span>양측 수락 후 시작</span><span>불편·재매칭 후속 확인</span></div></section>
    {m && <section className="ngw-card"><h2>다음세대 프로그램 누적 운영 지표</h2>{m.suppressed ? <p className="ngw-prompt">참여자 5명 미만입니다. 개인을 추정할 수 있는 소규모 통계는 표시하지 않습니다. 아래 배정 목록은 업무에 필요한 담당자 화면입니다.</p> : <><div className="ngw-metrics">{[['참여자', m.participants], ['진행 중 동행', m.active], ['종결 동행 건수', m.completed], ['기록한 만남', m.sessions]].map(([label, value]) => <div key={String(label)}><strong>{value ?? '—'}</strong><span>{label}</span></div>)}</div><div className="ngw-two"><div><h3>만남의 경험</h3><p className="ngw-fine">응답자 {m.feedback_participants ?? '5명 미만'} · 최근 피드백 동행의 개인별 평균을 집계</p><Metric label="안전감" value={m.avg_safety} /><Metric label="경청" value={m.avg_listening} /><Metric label="선택 존중" value={m.avg_agency} /></div><div><h3>시작점 → 마무리 변화</h3><p className="ngw-fine">동일 응답자 {m.paired_participants ?? '5명 미만'} · 각자의 최근 비교 가능 동행</p><Metric label="목표 명료함" value={m.clarity_change} signed /><Metric label="실천 자신감" value={m.confidence_change} signed /><Metric label="도움 요청 자신감" value={m.support_change} signed /></div></div><p className="ngw-fine">참여자는 고유 사람 수, 진행·종결은 동행 건수입니다. 재참여는 여러 동행으로 집계됩니다. 각 경험·변화 집계도 응답자 5명 이상일 때 표시합니다. 무응답을 0점으로 채우거나 인과적 효과로 해석하지 않습니다.</p></>}</section>}
    <section className="ngw-card"><div className="ngw-row"><h2>배정과 후속 지원</h2><button disabled={busy} onClick={() => run(() => Promise.resolve(), '운영 현황을 새로 확인했습니다.')}>새로 확인</button></div><div className="ngw-form"><label htmlFor="ng-queue-filter">표시할 신청</label><select id="ng-queue-filter" value={filter} onChange={e => setFilter(e.target.value)}><option value="all">전체</option><option value="pending">처음 연결 대기</option><option value="proposed">상호 수락 대기</option><option value="rematch">재매칭 요청</option><option value="support">운영팀 대화 요청</option><option value="active">동행 중</option><option value="closed">종결</option></select></div>
      {!rows.length && <p className="ngw-empty">해당하는 신청이 없습니다. 실제 신청이 들어오면 이곳에서 확인할 수 있습니다.</p>}
      {rows.map(q => <Assignment key={`${q.id}-${q.status}-${q.mentor?.email}`} row={q} mentors={data.mentors} busy={busy} run={run} />)}
    </section><section className="ngw-card"><h2>매 기수 운영 점검</h2><ol className="ngw-questions"><li>전담 코디네이터와 연락 창구, 기수 일정, 보존 기간을 먼저 안내합니다.</li><li>멘토는 공통 교육과 대화 연습 후 배정합니다. 명성이나 직함만으로 선정하지 않습니다.</li><li>운영팀 대화 요청과 재매칭 건을 확인하고 당사자에게 후속 연락합니다.</li><li>첫 만남과 중간 점검에서 일정·관계가 맞는지 양측에 확인합니다.</li><li>기수 종료 후 응답률·진행 현황·후속 지원을 검토하고 다음 기수 운영을 개선합니다.</li></ol><Link href="/nextgen#training" className="ngw-textlink">준비 교육과 운영 설계 보기 →</Link></section>
  </div>;
}

function Metric({ label, value, signed = false }: { label: string; value: number | null; signed?: boolean }) { return <div className="ngw-metric-line"><span>{label}</span><strong>{value === null ? '표시 기준 미충족' : `${signed && value > 0 ? '+' : ''}${value.toFixed(1)}`}</strong></div>; }

function Assignment({ row: q, mentors, busy, run }: { row: NextGenQueue; mentors: NextGenHome['mentors']; busy: boolean; run: Run }) {
  const [mentor, setMentor] = useState(q.mentor?.email ?? '');
  const [training, setTraining] = useState(false);
  const [conflict, setConflict] = useState(false);
  const eligible = mentors.filter(m => m.email !== q.mentee.email);
  return <article className="ngw-assignment"><div className="ngw-row"><h3>{q.mentee.name} · {topicTitle(q.topic)}</h3><span className={`ngw-status ngw-status-${q.status}`}>{STATUS[q.status]}</span></div><p className="ngw-muted">{q.mentee.email} · 신청 {displayDate(q.created_at)} · {q.sessions_done}/4회</p><p>{FORMAT[q.preferences.format]} / {q.preferences.availability || '미정'}</p>{q.preferences.mentor_preference && <p>희망: {q.preferences.mentor_preference}</p>}{q.mentor && <p>제안한 멘토: {q.mentor.name}</p>}
    {q.support_requested && <div className="ngw-support"><div><strong>운영팀과 따로 대화하기를 요청했습니다.</strong><p>당사자와 직접 이야기하고 필요한 지원을 확인해 주세요. 멘토에게 사유가 자동 공유되지 않습니다.</p></div><button disabled={busy} onClick={() => run(() => call('nextgenResolveSupport', q.id), '지원 요청의 확인 완료를 기록했습니다.')}>후속 안내 완료</button></div>}
    {['pending', 'rematch', 'proposed'].includes(q.status) && <form className="ngw-form" onSubmit={e => { e.preventDefault(); run(() => call('nextgenAssign', q.id, { mentor_email: mentor, training_confirmed: training, conflict_confirmed: conflict }), '멘토를 제안했습니다. 양측의 수락 후 동행이 시작됩니다.'); }}><label htmlFor={`assign-${q.id}`}>기존 계정에서 멘토 제안</label><select id={`assign-${q.id}`} required value={mentor} onChange={e => setMentor(e.target.value)}><option value="">멘토를 선택하세요</option>{eligible.map(m => <option key={m.email} value={m.email}>{m.name} · 현재 {m.active_load ?? 0}건 · {m.email}</option>)}</select><label className="ngw-checkbox"><input type="checkbox" required checked={training} onChange={e => setTraining(e.target.checked)} />멘토 교육 이수·주제 경험·일정·담당 가능 여부를 직접 확인했습니다.</label><label className="ngw-checkbox"><input type="checkbox" required checked={conflict} onChange={e => setConflict(e.target.checked)} />사적 이해관계와 권력 관계를 점검하고, 적절한 연결임을 확인했습니다.</label><button className="primary" disabled={busy || !mentor || !training || !conflict}>멘토 연결 제안</button></form>}
  </article>;
}

function exportJourney(v: NextGenView) {
  const lines = ['# 나의 다음세대 멘토링 기록', '', `- 주제: ${topicTitle(v.topic)}`, `- 상태: ${STATUS[v.status]}`, `- 목표: ${v.goal}`, '', '## 만남과 실천'];
  v.sessions.forEach((s: NextGenSession) => lines.push('', `### ${s.round_no}회차 · ${s.date}`, s.summary, '', `다음 실천: ${s.action}`, `다음 만남: ${s.next_date || '미정'}`));
  lines.push('', '## 나의 돌아보기', '자체 운영 문항이며 임상검사나 신앙 평가가 아닙니다.');
  v.checkins.forEach(c => lines.push('', `### ${PHASES.find(p => p.id === c.phase)?.title}`, ...CHECKIN_ITEMS.map(q => `- ${q.label}: ${c[q.id]}/5`), c.reflection || ''));
  if (v.reflection) lines.push('', '## 종합 성찰', v.reflection.learning, '', `다음 30일: ${v.reflection.next_step}`, `도움과 연결: ${v.reflection.support_plan}`);
  lines.push('', '본인의 기록입니다. 원하는 사람에게만 직접 공유하세요.');
  downloadText(`KeepMentor-nextgen-${v.id}.md`, lines.join('\n'));
}
