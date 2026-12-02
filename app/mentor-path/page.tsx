'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Icon } from '@/components/icons';
import { PubFooter, PubNav, useOptionalMe } from '@/components/Public';
import {
  AREAS, CERTS, CRITERIA, ETHICS, EVIDENCE, FAQ, POSITIONS, ROADMAP, ROLES, SOURCES,
  evaluate, profileDraft, recommend, suggestAreas, type Degree, type Position, type Profile, type Verdict,
} from '@/lib/mentor-path';

const EMPTY: Profile = {
  career: '', degree: 'bachelor', years: 10, rdYears: 0, position: 'manager', employed: true,
  certs: [], founder: 'none', investor: false, mentoringCount: 0, areas: [],
};

const EXAMPLE: Profile = {
  career: '대기업 IT서비스 기업 클라우드·SI 사업 영업·기획 18년\n중국 법인 주재원 4년(현지 B2B 영업, 파트너 발굴)\n신사업 TF에서 SaaS 사업계획 수립',
  degree: 'bachelor', years: 18, rdYears: 0, position: 'director', employed: true,
  certs: [], founder: 'none', investor: false, mentoringCount: 2, areas: ['ict', 'sales', 'global', 'strategy'],
};

const STATUS = {
  ok: { label: '지금 지원 가능', cls: 'badge blue' },
  near: { label: '조금만 보완', cls: 'badge warn' },
  no: { label: '해당 없음·장기 과제', cls: 'badge' },
} as const;

export default function MentorPathPage() {
  const me = useOptionalMe();
  return (
    <div className="pub">
      <PubNav me={me} />

      <section className="ed-hero" style={{ backgroundImage: 'url(/images/mentoring.jpg)', minHeight: 520 }}>
        <div className="pw">
          <div className="ed-kicker">For Mentors</div>
          <h1 className="serif" style={{ marginTop: 18 }}>직장 경력을<br />멘토 경력으로.</h1>
          <p className="lead">정부지원 창업 멘토가 되는 길은 하나가 아닙니다. 어떤 역할이 있는지, 공고는 어떤 기준으로 뽑는지 정리했습니다. 내 경력을 넣으면 지금 지원할 수 있는 곳과 보완할 점을 바로 보여 드립니다.</p>
          <div className="ed-facts">
            <div><strong>{ROLES.length}가지</strong><span>멘토링 역할</span></div>
            <div><strong>{CRITERIA.length}개</strong><span>공고별 자격 기준</span></div>
            <div><strong>1분</strong><span>경력 자가진단</span></div>
            <div><strong>{SOURCES.length}건</strong><span>공고·보도 출처</span></div>
          </div>
        </div>
      </section>

      <section className="ed-sec" id="roles">
        <div className="pw">
          <div className="ed-kicker">Roles</div>
          <h2 className="ed-h2 serif">정부지원 멘토링에는 여섯 갈래가 있습니다</h2>
          <p className="ed-intro">같은 "멘토"라도 하는 일, 뽑는 기관, 요구하는 증빙이 다릅니다. 처음에는 기준만 맞으면 등록되는 Pool형부터 들어가고, 실적이 쌓이면 평가가 까다로운 사업으로 옮겨 가는 것이 일반적입니다.</p>
          <div className="grid grid-3" style={{ gap: 20 }}>
            {ROLES.map((r, i) => (
              <div key={r.id} style={{ borderTop: '3px solid var(--accent)', paddingTop: 14 }}>
                <div className="row" style={{ gap: 8 }}>
                  <strong style={{ fontSize: 20, color: 'var(--accent)' }}>{String(i + 1).padStart(2, '0')}</strong>
                  <strong style={{ fontSize: 17 }}>{r.name}</strong>
                </div>
                <p className="small" style={{ margin: '8px 0' }}>{r.what}</p>
                <div className="xsmall muted" style={{ fontWeight: 700 }}>운영</div>
                <p className="xsmall" style={{ margin: '2px 0 6px' }}>{r.who}</p>
                <div className="xsmall muted" style={{ fontWeight: 700 }}>진입 방법</div>
                <p className="xsmall" style={{ margin: '2px 0 6px' }}>{r.entry}</p>
                <div className="xsmall muted" style={{ fontWeight: 700 }}>보상</div>
                <p className="xsmall" style={{ margin: '2px 0 0' }}>{r.pay}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ed-sec tint" id="criteria">
        <div className="pw">
          <div className="ed-kicker">Criteria</div>
          <h2 className="ed-h2 serif">공고는 이런 기준으로 뽑습니다</h2>
          <p className="ed-intro">대부분 "아래 중 하나 이상 충족"입니다. 학위·직급·전문자격·경력 연수 가운데 하나만 맞으면 서류 자격은 통과하고, 그 뒤에 전문성과 멘토링 실적으로 평가합니다. 기준은 해마다 바뀌므로 근거 연도를 함께 적었습니다.</p>
          <div className="grid grid-2" style={{ gap: 16 }}>
            {CRITERIA.map((c) => (
              <div key={c.id} className="card flat" style={{ margin: 0, borderRadius: 4 }}>
                <h3 style={{ fontSize: 18, margin: '0 0 4px' }}>{c.program}</h3>
                <p className="xsmall muted" style={{ margin: '0 0 10px' }}>{c.basis} {c.source.map((s) => <a key={s} href={`#src-${s + 1}`} style={{ marginLeft: 4 }}>[{s + 1}]</a>)}</p>
                <ul className="small" style={{ paddingLeft: 18, margin: 0 }}>{c.items.map((x) => <li key={x} style={{ margin: '4px 0' }}>{x}</li>)}</ul>
                {c.notes?.map((n) => <p key={n} className="xsmall" style={{ margin: '10px 0 0', padding: '8px 10px', background: 'var(--blue-soft)', borderRadius: 4 }}>{n}</p>)}
              </div>
            ))}
          </div>
          <p className="xsmall muted" style={{ marginTop: 16 }}>선발은 보통 ① 증빙으로 자격 검토 → ② 경력·전문성·창업지원 이해도 평가 → ③ 멘토 교육 이수와 시스템 등록 순서입니다 <a href="#src-2">[2]</a> <a href="#src-13">[13]</a>. 비즈니스지원단 현장클리닉처럼 변호사·회계사·세무사·노무사 등 전문자격자가 맡는 자문 사업도 있습니다 <a href="#src-12">[12]</a>.</p>
        </div>
      </section>

      <Diagnosis />

      <section className="ed-sec tint" id="roadmap">
        <div className="pw">
          <div className="ed-kicker">Roadmap</div>
          <h2 className="ed-h2 serif">첫 공고까지 이렇게 준비하세요</h2>
          <ul className="ed-list">
            {ROADMAP.map((r, i) => (
              <li key={r.title}><span className="n">{String(i + 1).padStart(2, '0')}</span><div><h4>{r.title} <span className="badge" style={{ marginLeft: 6 }}>{r.when}</span></h4><p>{r.body}</p></div></li>
            ))}
          </ul>

          <div className="grid grid-2" style={{ gap: 24, marginTop: 40 }}>
            <div>
              <h3 style={{ fontSize: 20 }}>미리 모아 둘 증빙</h3>
              <table><tbody>{EVIDENCE.map((e) => <tr key={e.doc}><td style={{ fontWeight: 600, width: '40%' }}>{e.doc}</td><td className="small muted">{e.tip}</td></tr>)}</tbody></table>
            </div>
            <div>
              <h3 style={{ fontSize: 20 }}>멘토가 지켜야 할 선</h3>
              <ul className="small" style={{ paddingLeft: 18 }}>{ETHICS.map((e) => <li key={e} style={{ margin: '8px 0' }}>{e}</li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      <section className="ed-sec" id="faq">
        <div className="pw">
          <div className="ed-kicker">FAQ</div>
          <h2 className="ed-h2 serif">자주 묻는 질문</h2>
          {FAQ.map((f) => (
            <details key={f.q} style={{ borderBottom: '1px solid var(--border)', padding: '14px 0' }}>
              <summary style={{ cursor: 'pointer', fontWeight: 700 }}>{f.q}</summary>
              <p className="small" style={{ margin: '8px 0 0', color: 'var(--text-2)' }}>{f.a}</p>
            </details>
          ))}
          <div className="row" style={{ marginTop: 28, gap: 12 }}>
            <Link href="/" className="btn">Keep Mentor 멘토링 방법론 <Icon name="arrow" size={15} /></Link>
            <Link href="/cases" className="btn">멘토링 사례집</Link>
          </div>

          <details style={{ marginTop: 32 }} open>
            <summary className="small" style={{ cursor: 'pointer', fontWeight: 700 }}>출처 {SOURCES.length}건</summary>
            <ol className="xsmall" style={{ paddingLeft: 22, marginTop: 10 }}>
              {SOURCES.map((s, i) => (
                <li key={s.url} id={`src-${i + 1}`} style={{ margin: '4px 0', scrollMarginTop: 90 }}>
                  <a href={s.url} target="_blank" rel="noopener">{s.title}</a> <span className="muted">— {s.outlet}{s.date !== '-' ? `, ${s.date}` : ''}</span>
                </li>
              ))}
            </ol>
            <p className="xsmall muted">이 페이지는 2026년 12월 기준 공개 공고·보도를 요약한 참고 자료입니다. 자격 기준·수당·모집 시기는 사업과 연도마다 달라지므로 지원 전 해당 공고문 원문을 확인하세요.</p>
          </details>
        </div>
      </section>

      <PubFooter />
    </div>
  );
}

function Diagnosis() {
  const [p, setP] = useState<Profile>(EMPTY);
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState(false);
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP((x) => ({ ...x, [k]: v }));
  const toggle = (k: 'certs' | 'areas', v: string) => setP((x) => ({ ...x, [k]: x[k].includes(v) ? x[k].filter((y) => y !== v) : [...x[k], v] }));

  const suggested = useMemo(() => suggestAreas(p.career).filter((c) => !p.areas.includes(c)), [p.career, p.areas]);
  const verdicts = useMemo(() => evaluate(p), [p]);
  const recs = useMemo(() => recommend(p, verdicts), [p, verdicts]);
  const draft = useMemo(() => profileDraft(p), [p]);
  const num = (s: string) => Math.max(0, Math.min(60, Number(s) || 0));

  return (
    <section className="ed-sec" id="diagnose">
      <div className="pw">
        <div className="ed-kicker">Self check</div>
        <h2 className="ed-h2 serif">내 경력으로 어디에 지원할 수 있을까</h2>
        <p className="ed-intro">경력을 적고 항목을 고르면 공고 기준과 바로 대조합니다. 입력한 내용은 이 브라우저 안에서만 계산하며 저장하거나 전송하지 않습니다.</p>

        <div className="grid grid-2" style={{ gap: 28, alignItems: 'start' }}>
          <div className="card" style={{ margin: 0, borderRadius: 4 }}>
            <div className="row between">
              <strong>경력 입력</strong>
              <button className="xsmall" onClick={() => { setP(EXAMPLE); setDone(true); }}>예시로 채우기</button>
            </div>
            <label htmlFor="mp-career">직장 경력 (한 줄에 하나씩, 회사·직무·기간)</label>
            <textarea id="mp-career" value={p.career} onChange={(e) => set('career', e.target.value)} placeholder={'예) ○○전자 해외영업 12년(동남아 B2B)\n○○ 베트남 법인 주재원 3년\n신사업팀에서 스마트팩토리 사업 기획'} style={{ minHeight: 110 }} />
            {!!suggested.length && (
              <p className="xsmall" style={{ margin: '6px 0 0' }}>경력에서 찾은 강점: {suggested.map((c) => (
                <button key={c} className="xsmall" style={{ padding: '2px 10px', minHeight: 0, margin: '2px 4px' }} onClick={() => toggle('areas', c)}>+ {AREAS.find((a) => a.code === c)?.label}</button>
              ))}</p>
            )}

            <div className="grid grid-2" style={{ gap: 12 }}>
              <div>
                <label htmlFor="mp-deg">최종 학위</label>
                <select id="mp-deg" value={p.degree} onChange={(e) => set('degree', e.target.value as Degree)}>
                  <option value="none">학사 미만</option><option value="bachelor">학사</option><option value="master">석사</option><option value="phd">박사</option>
                </select>
              </div>
              <div>
                <label htmlFor="mp-pos">최고 직급·신분</label>
                <select id="mp-pos" value={p.position} onChange={(e) => set('position', e.target.value as Position)}>
                  {POSITIONS.map((x) => <option key={x.code} value={x.code}>{x.label}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="mp-years">해당 분야 실무 경력(년)</label>
                <input id="mp-years" type="number" min={0} max={60} value={p.years} onChange={(e) => set('years', num(e.target.value))} />
              </div>
              <div>
                <label htmlFor="mp-rd">그중 연구개발 경력(년)</label>
                <input id="mp-rd" type="number" min={0} max={60} value={p.rdYears} onChange={(e) => set('rdYears', num(e.target.value))} />
              </div>
              <div>
                <label htmlFor="mp-mc">멘토링·컨설팅 실적(건)</label>
                <input id="mp-mc" type="number" min={0} max={999} value={p.mentoringCount} onChange={(e) => set('mentoringCount', Math.max(0, Number(e.target.value) || 0))} />
              </div>
              <div>
                <label htmlFor="mp-founder">창업 경험</label>
                <select id="mp-founder" value={p.founder} onChange={(e) => set('founder', e.target.value as Profile['founder'])}>
                  <option value="none">없음</option><option value="founded">창업해 본 적 있음</option><option value="exit">매각·상장 경험</option>
                </select>
              </div>
            </div>

            <div className="row" style={{ gap: 18, marginTop: 12, flexWrap: 'wrap' }}>
              <label className="row small" style={{ gap: 6, margin: 0 }}><input type="checkbox" checked={p.employed} onChange={(e) => set('employed', e.target.checked)} /> 현재 재직(소속) 중</label>
              <label className="row small" style={{ gap: 6, margin: 0 }}><input type="checkbox" checked={p.investor} onChange={(e) => set('investor', e.target.checked)} /> 투자심사·엔젤투자 경험</label>
            </div>

            <label>보유 자격</label>
            <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
              {CERTS.map((c) => <Chip key={c} on={p.certs.includes(c)} onClick={() => toggle('certs', c)}>{c}</Chip>)}
            </div>

            <label>강점 분야 (경력에서 자동 제안, 직접 선택 가능)</label>
            <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
              {AREAS.map((a) => <Chip key={a.code} on={p.areas.includes(a.code)} onClick={() => toggle('areas', a.code)}>{a.label}</Chip>)}
            </div>

            <button className="primary" style={{ marginTop: 18, width: '100%', justifyContent: 'center' }} onClick={() => setDone(true)}>진단 결과 보기</button>
          </div>

          <div>
            {!done ? (
              <div className="card flat" style={{ margin: 0, borderRadius: 4, background: 'var(--bg)' }}>
                <p className="small muted" style={{ margin: 0 }}>왼쪽에 경력을 입력하고 <b>진단 결과 보기</b>를 누르세요. 처음이라면 <b>예시로 채우기</b>로 결과 형태를 먼저 볼 수 있습니다.</p>
              </div>
            ) : (
              <Result verdicts={verdicts} recs={recs} draft={draft} areas={p.areas} copied={copied} onCopy={async () => {
                try { await navigator.clipboard.writeText(draft); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* 복사 미지원 브라우저 */ }
              }} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Result({ verdicts, recs, draft, areas, copied, onCopy }: { verdicts: Verdict[]; recs: string[]; draft: string; areas: string[]; copied: boolean; onCopy: () => void }) {
  const order = { ok: 0, near: 1, no: 2 } as const;
  const sorted = [...verdicts].sort((a, b) => order[a.status] - order[b.status]);
  const okCount = verdicts.filter((v) => v.status === 'ok').length;
  const picked = AREAS.filter((a) => areas.includes(a.code));
  return (
    <div>
      <div className="card" style={{ margin: '0 0 16px', borderRadius: 4, borderLeft: '4px solid var(--accent)' }}>
        <div className="xsmall muted" style={{ fontWeight: 700 }}>요약</div>
        <p style={{ margin: '4px 0 0', fontSize: 17, fontWeight: 700 }}>
          {okCount ? `지금 기준을 충족하는 곳이 ${okCount}곳 있습니다.` : '아직 바로 충족하는 기준은 없지만, 보완할 길이 분명합니다.'}
        </p>
      </div>

      <h3 style={{ fontSize: 18, margin: '0 0 8px' }}>공고 기준 대조</h3>
      {sorted.map((v) => (
        <div key={v.id} className="card flat" style={{ margin: '0 0 10px', padding: 14, borderRadius: 4 }}>
          <div className="row between" style={{ gap: 8 }}>
            <strong className="small">{v.program}</strong>
            <span className={STATUS[v.status].cls}>{STATUS[v.status].label}</span>
          </div>
          <p className="xsmall" style={{ margin: '6px 0 2px' }}>{v.why}</p>
          <p className="xsmall muted" style={{ margin: 0 }}>→ {v.next}</p>
        </div>
      ))}

      <h3 style={{ fontSize: 18, margin: '20px 0 8px' }}>이렇게 시작하세요</h3>
      <ol className="small" style={{ paddingLeft: 20, margin: 0 }}>{recs.map((r) => <li key={r} style={{ margin: '6px 0' }}>{r}</li>)}</ol>

      {!!picked.length && (
        <>
          <h3 style={{ fontSize: 18, margin: '20px 0 8px' }}>내 경력이 창업자에게 쓸모 있는 지점</h3>
          <table>
            <thead><tr><th>강점</th><th>도울 수 있는 문제</th><th>맞는 단계</th></tr></thead>
            <tbody>{picked.map((a) => <tr key={a.code}><td className="small" style={{ fontWeight: 600 }}>{a.label}</td><td className="small">{a.mentorTopic}</td><td className="small muted">{a.stage}</td></tr>)}</tbody>
          </table>
          <p className="xsmall muted" style={{ marginTop: 6 }}>단계 코드는 <Link href="/stages">성장 단계 가이드</Link>의 S0(아이디어)~S4(스케일업)입니다.</p>
        </>
      )}

      <div className="row between" style={{ margin: '20px 0 8px' }}>
        <h3 style={{ fontSize: 18, margin: 0 }}>멘토 프로필 초안</h3>
        <button className="xsmall" onClick={onCopy}><Icon name="file" size={13} /> {copied ? '복사됨' : '복사'}</button>
      </div>
      <pre className="small" style={{ whiteSpace: 'pre-wrap', background: 'var(--bg)', padding: 14, borderRadius: 4, margin: 0, fontFamily: 'inherit' }}>{draft}</pre>
      <p className="xsmall muted" style={{ marginTop: 6 }}>괄호 부분은 직접 숫자로 채우세요. 공고의 역량기술서·멘토 스토리북에 그대로 옮겨 다듬어 쓸 수 있습니다.</p>
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} style={{ padding: '5px 12px', minHeight: 0, borderRadius: 999, fontSize: 13, background: on ? 'var(--accent)' : 'var(--surface)', color: on ? '#fff' : 'var(--text)', borderColor: on ? 'var(--accent)' : 'var(--border-strong)' }}>
      {children}
    </button>
  );
}
