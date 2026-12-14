import type { Row, User } from './schema';
import type { Store } from './store';
import {
  NEXTGEN_PROGRAM, NEXTGEN_TOPICS, NextGenError, isNextGen,
  type NextGenApplyInput, type NextGenAssignInput, type NextGenCheckin,
  type NextGenCheckinInput, type NextGenFeedback, type NextGenFeedbackInput,
  type NextGenHome, type NextGenMember, type NextGenMetrics, type NextGenRecord,
  type NextGenReflection, type NextGenSession, type NextGenSessionInput, type NextGenView,
} from './nextgen';

const fail = (message: string): never => { throw new NextGenError(message); };
const stamp = () => new Date().toISOString();
const normalizeEmail = (value: unknown) => String(value ?? '').trim().toLowerCase();
type StoredSession = NextGenSession & { recorded_by: string };
const FOLLOWUP_DELAY_MS = 30 * 86400000;
const phases = ['baseline', 'midpoint', 'closing', 'followup'] as const;
const terminal = new Set(['closed', 'withdrawn']);
function object(value: unknown, allowed: string[], label: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return fail(`${label} 입력을 확인하세요.`);
  const row = value as Record<string, unknown>;
  if (Object.keys(row).some((key) => !allowed.includes(key))) fail(`${label}에 허용되지 않은 항목이 있습니다.`);
  return row;
}
function text(value: unknown, label: string, max: number, required = true): string {
  if (typeof value !== 'string') return fail(`${label}을(를) 문자로 입력하세요.`);
  const result = value.trim();
  if ((required && !result) || result.length > max) fail(`${label}은(는) ${required ? '1' : '0'}~${max}자 이내로 입력하세요.`);
  return result;
}
function rating(value: unknown, label: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 5) return fail(`${label}은(는) 1~5 정수로 선택하세요.`);
  return value;
}
function round(value: unknown): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1 || value > 4) return fail('회기는 1~4회로 선택하세요.');
  return value;
}
function date(value: unknown, label: string, required = true): string {
  const result = text(value, label, 10, required);
  if (!result && !required) return '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(result) || Number.isNaN(Date.parse(result)) || new Date(result).toISOString().slice(0, 10) !== result) fail(`${label}의 실제 날짜를 확인하세요.`);
  return result;
}
function entries<T>(record: NextGenRecord, prefix: string): T[] {
  return [1, 2, 3, 4].map((n) => record[`${prefix}_${n}`]).filter(Boolean) as T[];
}
function checkins(record: NextGenRecord): NextGenCheckin[] {
  return phases.map((phase) => record[`ng_checkin_${phase}`]).filter(Boolean) as NextGenCheckin[];
}
function followupDue(record: NextGenRecord) {
  if (!record.ng_closed_at || !Number.isFinite(Date.parse(record.ng_closed_at))) return null;
  return new Date(Date.parse(record.ng_closed_at) + FOLLOWUP_DELAY_MS).toISOString();
}
const supportRequested = (record: NextGenRecord) => !!record.ng_support_requested_at && (!record.ng_support_resolved_at || record.ng_support_requested_at > record.ng_support_resolved_at);
function average(values: number[]) { return Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 100) / 100; }
const newestJourneyFirst = (a: NextGenRecord, b: NextGenRecord) =>
  (Number(b.ng_generation) || 0) - (Number(a.ng_generation) || 0) || b.created_at.localeCompare(a.created_at) || b.id.localeCompare(a.id);

// Counts represent unique participants. A participant with four feedback forms
// never counts as four people for disclosure thresholds or averages.
function metrics(records: NextGenRecord[]): NextGenMetrics {
  const rows = records.filter((r) => r.status !== 'withdrawn');
  const grouped = new Map<string, NextGenRecord[]>();
  for (const row of rows) {
    const key = row.mentee_emails[0];
    grouped.set(key, [...(grouped.get(key) ?? []), row]);
  }
  const people = [...grouped.values()];
  // A returning participant contributes only their newest journey with the
  // respective data. Paired change always uses two responses from that same
  // journey, never a baseline from an old match and a later unrelated endpoint.
  const feedback = people.map((rs) => {
    const latest = rs.filter((r) => entries(r, 'ng_feedback').length).sort(newestJourneyFirst)[0];
    return latest ? entries<NextGenFeedback>(latest, 'ng_feedback') : [];
  }).filter((rs) => rs.length);
  const paired = people.map((rs) => rs.filter((r) => r.ng_checkin_baseline && r.ng_checkin_closing).sort(newestJourneyFirst)[0]).filter(Boolean) as NextGenRecord[];
  const suppressed = people.length < 5;
  const feedbackVisible = !suppressed && feedback.length >= 5;
  const pairsVisible = !suppressed && paired.length >= 5;
  const delta = (key: 'clarity' | 'confidence' | 'support') => average(paired.map((r) => (r.ng_checkin_closing as NextGenCheckin)[key] - (r.ng_checkin_baseline as NextGenCheckin)[key]));
  return {
    suppressed,
    participants: suppressed ? null : people.length,
    active: suppressed ? null : rows.filter((r) => r.status === 'active').length,
    completed: suppressed ? null : rows.filter((r) => r.status === 'closed').length,
    sessions: suppressed ? null : rows.reduce((sum, r) => sum + entries(r, 'ng_session').length, 0),
    feedback_participants: feedbackVisible ? feedback.length : null,
    avg_safety: feedbackVisible ? average(feedback.map((fs) => average(fs.map((f) => f.safety)))) : null,
    avg_listening: feedbackVisible ? average(feedback.map((fs) => average(fs.map((f) => f.listening)))) : null,
    avg_agency: feedbackVisible ? average(feedback.map((fs) => average(fs.map((f) => f.agency)))) : null,
    paired_participants: pairsVisible ? paired.length : null,
    clarity_change: pairsVisible ? delta('clarity') : null,
    confidence_change: pairsVisible ? delta('confidence') : null,
    support_change: pairsVisible ? delta('support') : null,
  };
}

export function createNextGenActions(store: Store, me: User) {
  const email = normalizeEmail(me.email);
  const operator = String(me.is_admin) === 'true';
  const own = (r: NextGenRecord) => r.mentee_emails.some((value) => normalizeEmail(value) === email);
  const ownsSession = (session: StoredSession) => session.recorded_by === me.id;
  const acceptedMentor = (r: NextGenRecord) => normalizeEmail(r.mentor_email) === email && !!r.ng_mentee_accepted_at && !!r.ng_mentor_accepted_at && ['active', 'closed'].includes(r.status);
  async function all(): Promise<NextGenRecord[]> {
    return ((await store.list('Engagements')).filter(isNextGen) as NextGenRecord[]).map((r) => ({
      ...r, status: r.status === 'proposed' && r.ng_mentee_accepted_at && r.ng_mentor_accepted_at ? 'active' as const : r.status,
    }));
  }
  async function load(id: string) {
    const key = text(id, '멘토링 번호', 100);
    const record = (await all()).find((r) => r.id === key);
    if (!record) return fail('멘토링을 찾을 수 없거나 접근 권한이 없습니다.');
    return record;
  }
  async function owner(id: string, allowWithdrawn = false) {
    const record = await load(id);
    if (!own(record) || (!allowWithdrawn && record.status === 'withdrawn')) fail('본인 멘토링에서만 할 수 있는 작업입니다.');
    return record;
  }
  async function patch(record: NextGenRecord, change: Record<string, unknown>, action: string) {
    const at = stamp();
    // One atomic row patch per mutation avoids orphaned applications or lost
    // cross-role updates; each session/feedback/check-in has its own top-level key.
    if (!store.compareAndUpdate) fail('이 저장소는 안전한 동시 수정을 지원하지 않습니다. 운영 담당자에게 문의하세요.');
    const saved = await store.compareAndUpdate!('Engagements', record.id, record, { ...change, updated_at: at, ng_revision: globalThis.crypto.randomUUID(), ng_last_event: { action, by: email, at } });
    if (!saved) fail('다른 창에서 기록이나 동의가 변경되었습니다. 새로고침 후 다시 확인해 주세요.');
    return true;
  }
  return {
    async nextgenHome(): Promise<NextGenHome> {
      const [records, users] = await Promise.all([all(), store.list<User>('Users')]);
      const member = (address: string): NextGenMember => {
        const user = users.find((u) => normalizeEmail(u.email) === normalizeEmail(address));
        return { email: address, name: user?.name ?? '등록 사용자' };
      };
      const view = (r: NextGenRecord, role: 'mentee' | 'mentor'): NextGenView => ({
        id: r.id, status: r.status, topic: r.ng_intake.topic, goal: role === 'mentee' || acceptedMentor(r) ? r.ng_intake.goal : '',
        preferences: r.ng_intake.preferences, mentee: member(r.mentee_emails[0]),
        mentor: r.mentor_email ? member(r.mentor_email) : null, role,
        match: r.ng_match ? { mentee_accepted: !!r.ng_mentee_accepted_at, mentor_accepted: !!r.ng_mentor_accepted_at } : null,
        support_requested: role === 'mentee' ? supportRequested(r) : false,
        sessions: role === 'mentee' || acceptedMentor(r) ? entries<StoredSession>(r, 'ng_session').map((session) => {
          if (role === 'mentor' && !ownsSession(session)) return {
            round_no: session.round_no, date: session.date,
            summary: '이전 만남의 기록은 청년에게만 공개됩니다.', action: '', next_date: '',
            updated_at: session.updated_at, read_only: true, history_private: true,
          };
          return {
            round_no: session.round_no, date: session.date, summary: session.summary,
            action: session.action, next_date: session.next_date, updated_at: session.updated_at,
          };
        }) : [],
        feedback: role === 'mentee' ? entries<NextGenFeedback>(r, 'ng_feedback') : [],
        checkins: role === 'mentee' ? checkins(r) : [],
        reflection: role === 'mentee' ? r.ng_reflection ?? null : null,
        created_at: r.created_at, updated_at: r.updated_at,
        completed_at: r.ng_closed_at || null, followup_due_at: followupDue(r),
      });
      const ordered = records.sort((a, b) => b.created_at.localeCompare(a.created_at));
      return {
        mine: ordered.filter(own).map((r) => view(r, 'mentee')),
        mentoring: ordered.filter((r) => !own(r) && (acceptedMentor(r) || (r.status === 'proposed' && normalizeEmail(r.mentor_email) === email))).map((r) => view(r, 'mentor')),
        queue: operator ? ordered.filter((r) => r.status !== 'withdrawn').map((r) => ({
          id: r.id, status: r.status, topic: r.ng_intake.topic, preferences: r.ng_intake.preferences,
          mentee: member(r.mentee_emails[0]), mentor: r.mentor_email ? member(r.mentor_email) : null,
          sessions_done: entries(r, 'ng_session').length,
          support_requested: normalizeEmail(r.mentor_email) !== email && supportRequested(r),
          created_at: r.created_at,
        })) : [],
        mentors: operator ? users.map((u) => ({ email: u.email, name: u.name, active_load: records.filter((r) => normalizeEmail(r.mentor_email) === normalizeEmail(u.email) && ['active', 'proposed'].includes(r.status)).length })) : [],
        metrics: operator ? metrics(records) : null,
        is_operator: operator,
      };
    },

    async nextgenApply(input: NextGenApplyInput) {
      const p = object(input, ['topic', 'goal', 'preferences', 'adult_confirmed', 'privacy_consent', 'participation_consent'], '신청');
      if (!NEXTGEN_TOPICS.includes(p.topic as NextGenApplyInput['topic'])) fail('고민 분야를 선택하세요.');
      if (p.adult_confirmed !== true || p.privacy_consent !== true || p.participation_consent !== true) fail('만 19세 이상과 참여·개인정보 안내 동의를 확인하세요.');
      const pref = object(p.preferences, ['format', 'availability', 'mentor_preference'], '만남 선호');
      if (!['online', 'inperson', 'either'].includes(String(pref.format))) fail('만남 방식을 선택하세요.');
      const intake: NextGenApplyInput = {
        topic: p.topic as NextGenApplyInput['topic'], goal: text(p.goal, '함께 나눌 목표', 600),
        preferences: { format: pref.format as NextGenApplyInput['preferences']['format'], availability: text(pref.availability, '가능 시간', 160), mentor_preference: text(pref.mentor_preference, '멘토 선호', 240, false) },
        adult_confirmed: true, privacy_consent: true, participation_consent: true,
      };
      const ownRecords = (await all()).filter(own);
      if (ownRecords.some((r) => !terminal.has(r.status))) fail('이미 진행 중인 신청이 있습니다. 내 멘토링에서 이어가세요.');
      const previous = ownRecords.sort(newestJourneyFirst)[0];
      const predecessor = previous?.id ?? 'first';
      // Two simultaneous submissions calculate the same opaque ID. The existing
      // DB primary key, rather than a read-then-write check, enforces uniqueness.
      const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${NEXTGEN_PROGRAM}\n${email}\n${predecessor}`));
      const identifier = `NG-${Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
      const at = stamp();
      const record: NextGenRecord = {
        id: identifier, kind: 'nextgen', ng_program: NEXTGEN_PROGRAM,
        company_id: '', mentor_email: '', mentee_emails: [email], institution_emails: [], status: 'pending',
        ng_intake: intake, ng_consent_version: '2026-12-14-v1', ng_last_event: { action: 'apply', by: email, at }, ng_revision: globalThis.crypto.randomUUID(), ng_generation: (Number(previous?.ng_generation) || 0) + 1,
        created_at: at, updated_at: at,
      };
      try { await store.insert('Engagements', record); }
      catch (error) {
        if (/HTTP 409|이미 존재|duplicate/i.test(String((error as Error).message))) fail('같은 신청이 이미 저장되었습니다. 새로고침 후 내 멘토링에서 이어가세요.');
        throw error;
      }
      return { id: record.id };
    },

    async nextgenAssign(id: string, input: NextGenAssignInput) {
      if (!operator) fail('운영 담당자만 멘토를 배정할 수 있습니다.');
      const p = object(input, ['mentor_email', 'training_confirmed', 'conflict_confirmed'], '멘토 배정');
      if (p.training_confirmed !== true || p.conflict_confirmed !== true) fail('멘토 교육과 이해상충 점검을 확인하세요.');
      const mentor = normalizeEmail(text(p.mentor_email, '멘토 이메일', 254));
      const r = await load(id);
      if (!['pending', 'proposed', 'rematch'].includes(r.status)) fail('매칭 대기 또는 재매칭 요청에서 배정하세요.');
      if (r.mentee_emails.some((m) => normalizeEmail(m) === mentor)) fail('본인을 멘토로 배정할 수 없습니다.');
      if (!(await store.list<User>('Users')).some((u) => normalizeEmail(u.email) === mentor)) fail('기존 등록 사용자를 선택하세요.');
      const loadCount = (await all()).filter((row) => row.id !== r.id && normalizeEmail(row.mentor_email) === mentor && ['active', 'proposed'].includes(row.status)).length;
      if (loadCount >= 3) fail('현재 3건 이상 배정되어 있습니다. 담당 가능 범위를 확인하고 다른 멘토를 선택하세요.');
      return patch(r, { mentor_email: mentor, status: 'proposed', ng_match: { training_confirmed: true, conflict_confirmed: true, assigned_at: stamp() }, ng_mentee_accepted_at: '', ng_mentor_accepted_at: '' }, 'assign');
    },

    async nextgenRespond(id: string, response: 'accept' | 'rematch' | 'withdraw') {
      const r = await owner(id);
      if (!['accept', 'rematch', 'withdraw'].includes(response)) fail('매칭 응답을 확인하세요.');
      if (response === 'withdraw') {
        const cleared: Record<string, unknown> = {
          status: 'withdrawn', mentor_email: '', ng_match: null, ng_reflection: null, ng_closed_at: '',
          ng_mentee_accepted_at: '', ng_mentor_accepted_at: '', ng_support_requested_at: '', ng_support_resolved_at: '',
          ng_intake: { topic: r.ng_intake.topic, goal: '', preferences: { format: 'either', availability: '', mentor_preference: '' }, adult_confirmed: true, privacy_consent: false, participation_consent: false },
        };
        for (let n = 1; n <= 4; n++) { cleared[`ng_session_${n}`] = null; cleared[`ng_feedback_${n}`] = null; }
        for (const phase of phases) cleared[`ng_checkin_${phase}`] = null;
        return patch(r, cleared, 'withdraw_and_clear');
      }
      if (terminal.has(r.status)) fail('종료된 멘토링은 매칭을 바꿀 수 없습니다.');
      if (response === 'accept') {
        if (r.status !== 'proposed' || !r.mentor_email || !r.ng_match) fail('운영자가 제안한 멘토를 먼저 확인하세요.');
        return patch(r, { status: r.ng_mentor_accepted_at ? 'active' : 'proposed', ng_mentee_accepted_at: stamp() }, 'accept');
      }
      if (!['proposed', 'active'].includes(r.status)) fail('제안되거나 진행 중인 멘토링에서 재매칭을 요청하세요.');
      return patch(r, { status: 'rematch', mentor_email: '', ng_match: null, ng_mentee_accepted_at: '', ng_mentor_accepted_at: '' }, 'rematch');
    },

    async nextgenMentorRespond(id: string, response: 'accept' | 'decline') {
      const r = await load(id);
      if (normalizeEmail(r.mentor_email) !== email || r.status !== 'proposed') fail('본인에게 제안된 매칭만 응답할 수 있습니다.');
      if (!['accept', 'decline'].includes(response)) fail('매칭 응답을 확인하세요.');
      if (response === 'decline') return patch(r, { status: 'rematch', mentor_email: '', ng_match: null, ng_mentee_accepted_at: '', ng_mentor_accepted_at: '' }, 'mentor_decline');
      return patch(r, { status: r.ng_mentee_accepted_at ? 'active' : 'proposed', ng_mentor_accepted_at: stamp() }, 'mentor_accept');
    },

    async nextgenRequestSupport(id: string) {
      const r = await owner(id);
      return patch(r, { ng_support_requested_at: stamp(), ng_support_resolved_at: '' }, 'request_support');
    },

    async nextgenResolveSupport(id: string) {
      if (!operator) fail('운영 담당자만 연락 요청을 처리할 수 있습니다.');
      const r = await load(id);
      if (r.status === 'withdrawn') fail('철회한 신청은 처리할 수 없습니다.');
      if (normalizeEmail(r.mentor_email) === email) fail('본인이 담당 멘토인 지원 요청은 다른 운영 담당자가 처리해야 합니다.');
      return patch(r, { ng_support_resolved_at: stamp() }, 'resolve_support');
    },

    async nextgenSaveSession(id: string, input: NextGenSessionInput) {
      const p = object(input, ['round_no', 'date', 'summary', 'action', 'next_date'], '회기 기록');
      const r = await load(id);
      if (!acceptedMentor(r) || r.status !== 'active') fail('청년이 수락한 주멘토만 진행 중 회기를 기록할 수 있습니다.');
      const n = round(p.round_no);
      const existing = r[`ng_session_${n}`] as StoredSession | undefined;
      if (existing && !ownsSession(existing)) fail('이전 멘토가 작성한 회기는 수정할 수 없습니다. 다음 회기에서 새롭게 합의한 내용을 기록하세요.');
      if (n > 1 && !r[`ng_session_${n - 1}`]) fail('앞 회기 기록을 먼저 남겨 주세요.');
      const day = date(p.date, '만난 날짜');
      const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
      if (day > today) fail('진행한 회기는 오늘 또는 이전 날짜로 기록하세요.');
      const next = date(p.next_date, '다음 만남 날짜', false);
      if (next && next < day) fail('다음 만남은 이번 회기 이후 날짜를 선택하세요.');
      const previous = r[`ng_session_${n - 1}`] as NextGenSession | undefined;
      if (previous && day < previous.date) fail('앞 회기 이후 날짜를 입력하세요.');
      const session: StoredSession = { round_no: n, date: day, summary: text(p.summary, '합의한 핵심', 1500), action: text(p.action, '청년이 선택한 작은 실천', 600), next_date: next, updated_at: stamp(), recorded_by: me.id };
      return patch(r, { [`ng_session_${n}`]: session }, `session_${n}`);
    },

    async nextgenFeedback(id: string, input: NextGenFeedbackInput) {
      const p = object(input, ['round_no', 'safety', 'listening', 'agency', 'comment', 'support_requested'], '피드백');
      const r = await owner(id);
      const n = round(p.round_no);
      if (!r[`ng_session_${n}`]) fail('해당 회기 기록 후 피드백을 남겨 주세요.');
      if (p.support_requested !== undefined && typeof p.support_requested !== 'boolean') fail('담당자 연락 요청을 확인하세요.');
      const feedback: NextGenFeedback = { round_no: n, safety: rating(p.safety, '안전감'), listening: rating(p.listening, '경청'), agency: rating(p.agency, '자기결정'), comment: text(p.comment ?? '', '나만의 피드백', 600, false), support_requested: p.support_requested === true, updated_at: stamp() };
      return patch(r, { [`ng_feedback_${n}`]: feedback, ...(feedback.support_requested ? { ng_support_requested_at: stamp(), ng_support_resolved_at: '' } : {}) }, `feedback_${n}`);
    },

    async nextgenCheckin(id: string, input: NextGenCheckinInput) {
      const p = object(input, ['phase', 'clarity', 'confidence', 'support', 'reflection'], '자가점검');
      const r = await owner(id);
      if (!phases.includes(p.phase as NextGenCheckinInput['phase'])) fail('자가점검 시점을 선택하세요.');
      const phase = p.phase as NextGenCheckinInput['phase'];
      if (phase === 'baseline' && r.ng_session_1) fail('시작 자가점검은 첫 회기 전에만 입력·수정할 수 있습니다.');
      if (phase === 'midpoint' && !r.ng_session_2) fail('중간 자가점검은 2회기 이후에 남겨 주세요.');
      if (phase === 'closing' && !r.ng_session_4) fail('종결 자가점검은 4회기 이후에 남겨 주세요.');
      if (phase === 'followup') {
        const due = followupDue(r);
        if (r.status !== 'closed' || !due) fail('후속 자가점검은 종합 성찰을 마친 뒤 남겨 주세요.');
        if (Date.now() < Date.parse(due!)) fail('후속 자가점검은 종결 30일 후부터 남길 수 있습니다. 표시된 확인일에 다시 돌아와 주세요.');
      }
      const checkin: NextGenCheckin = { phase, clarity: rating(p.clarity, '목표 명료성'), confidence: rating(p.confidence, '작은 행동 자신감'), support: rating(p.support, '도움 요청 자신감'), reflection: text(p.reflection ?? '', '나만의 돌아보기', 600, false), updated_at: stamp() };
      return patch(r, { [`ng_checkin_${phase}`]: checkin }, `checkin_${phase}`);
    },

    async nextgenReflect(id: string, input: NextGenReflection) {
      const p = object(input, ['learning', 'next_step', 'support_plan'], '종합 성찰');
      const r = await owner(id);
      if (!['active', 'closed'].includes(r.status) || !r.ng_session_4) fail('4회기를 마친 뒤 종합 성찰을 남겨 주세요. 자가점검 응답은 선택입니다.');
      const reflection: NextGenReflection = { learning: text(p.learning, '발견한 변화', 1000), next_step: text(p.next_step, '다음 30일의 작은 실천', 600), support_plan: text(p.support_plan, '도움을 요청할 방법', 600) };
      return patch(r, { ng_reflection: reflection, status: 'closed', ng_closed_at: r.ng_closed_at || stamp() }, 'reflect');
    },
  };
}
