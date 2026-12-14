import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const output = mkdtempSync(join(tmpdir(), 'keepmentor-nextgen-'));
execFileSync('node_modules/.bin/tsc', ['lib/actions.ts', 'lib/maintenance.ts', '--module', 'commonjs', '--moduleResolution', 'node', '--target', 'ES2020', '--lib', 'ES2021,DOM', '--outDir', output, '--skipLibCheck', '--esModuleInterop']);
const require = createRequire(import.meta.url);
const { createActions } = require(join(output, 'actions.js'));
const { blocksWrite } = require(join(output, 'maintenance.js'));
after(() => rmSync(output, { recursive: true, force: true }));

const mentor = { id: 'mentor', name: '멘토', email: 'mentor@example.test' };
const mentee = { id: 'mentee', name: '청년', email: 'mentee@example.test' };
const outsider = { id: 'other', name: '다른 청년', email: 'other@example.test' };
const admin = { id: 'admin', name: '운영자', email: 'operator@example.test', is_admin: true };
const applyInput = {
  topic: 'identity', goal: '개인 목표 원문은 운영자에게 보여 주지 않는다',
  preferences: { format: 'either', availability: '토요일 오전', mentor_preference: '차분히 듣는 분' },
  adult_confirmed: true, privacy_consent: true, participation_consent: true,
};
const assignInput = { mentor_email: mentor.email, training_confirmed: true, conflict_confirmed: true };
const session = (round_no = 1) => ({ round_no, date: '2026-01-01', summary: '서로 합의한 요약', action: '이번 주 가능한 작은 실천', next_date: '2026-01-15' });
const feedback = (round_no = 1) => ({ round_no, safety: 4, listening: 5, agency: 4, comment: '나만의 비공개 피드백' });
const checkin = (phase = 'baseline') => ({ phase, clarity: 2, confidence: 3, support: 4, reflection: '나만의 비공개 성찰' });
const reflection = { learning: '발견한 변화', next_step: '30일 실천', support_plan: '도움 요청 방법' };

function fixture() {
  const tables = { Users: [mentor, mentee, outsider, admin], Engagements: [], AuditLog: [], Companies: [], Programs: [] };
  let beforeCompare = null;
  const store = {
    async list(name) { return structuredClone(tables[name] ?? []); },
    async insert(name, row) { if ((tables[name] ?? []).some((r) => r.id === row.id)) throw new Error('duplicate primary key'); (tables[name] ??= []).push(structuredClone(row)); return structuredClone(row); },
    async update(name, id, patch) { const row = tables[name].find((r) => r.id === id); assert.ok(row); Object.assign(row, structuredClone(patch)); return structuredClone(row); },
    async compareAndUpdate(name, id, expected, patch) {
      if (beforeCompare) { const hook = beforeCompare; beforeCompare = null; await hook(); }
      const row = tables[name].find((r) => r.id === id);
      if (!row || row.updated_at !== expected.updated_at || row.ng_revision !== expected.ng_revision) return null;
      Object.assign(row, structuredClone(patch)); return structuredClone(row);
    },
  };
  const actions = (user) => createActions(store, user);
  async function apply() { return (await actions(mentee).nextgenApply(structuredClone(applyInput))).id; }
  async function active() {
    const id = await apply();
    await actions(admin).nextgenAssign(id, assignInput);
    await actions(mentee).nextgenRespond(id, 'accept');
    await actions(mentor).nextgenMentorRespond(id, 'accept');
    return id;
  }
  return { tables, actions, apply, active, setBeforeCompare: (hook) => { beforeCompare = hook; } };
}

test('application uses one existing Engagements row and validates consent, shape, types and lengths', async () => {
  const f = fixture(), a = f.actions(mentee);
  await assert.rejects(a.nextgenApply({ ...applyInput, privacy_consent: false }), /동의/);
  await assert.rejects(a.nextgenApply({ ...applyInput, adult_confirmed: 'true' }), /동의/);
  await assert.rejects(a.nextgenApply({ ...applyInput, topic: 'clinical' }), /분야/);
  await assert.rejects(a.nextgenApply({ ...applyInput, goal: 'a'.repeat(601) }), /600/);
  await assert.rejects(a.nextgenApply({ ...applyInput, mentor_email: outsider.email }), /허용되지/);
  await assert.rejects(a.nextgenApply({ ...applyInput, preferences: null }), /선호/);
  const id = await f.apply();
  assert.match(id, /^NG-[0-9a-f]{64}$/);
  assert.equal(f.tables.Engagements.length, 1);
  assert.equal(f.tables.Companies.length, 0);
  assert.equal(f.tables.Programs.length, 0);
  assert.equal(f.tables.Engagements[0].kind, 'nextgen');
  assert.equal(f.tables.Engagements[0].stage, undefined);
  await assert.rejects(f.apply(), /진행 중/);
});

test('legacy company, AI, role assignment and meeting APIs cannot expose or change nextgen records', async () => {
  const f = fixture(), id = await f.active();
  for (const user of [mentee, mentor, admin, outsider]) {
    const a = f.actions(user);
    assert.deepEqual(await a.home(), { asMentor: [], asMentee: [], asAdmin: [] });
    await assert.rejects(a.bundle(id), /전용 화면/);
    await assert.rejects(a.saveSession(id, session()), /전용 화면/);
    await assert.rejects(a.createJob(id, 'J1'), /전용 화면/);
    assert.deepEqual(await a.linkableEngagements(), []);
  }
  assert.deepEqual(await f.actions(admin).engagementAssignments(), []);
  await assert.rejects(f.actions(admin).assignEngagementRoles(id, { mentor_email: admin.email, mentee_emails: [admin.email], institution_emails: [] }), /전용 화면/);
  const m = await f.actions(admin).saveMeeting({ date: '2026-01-01', title: '회의', linked_eng_ids: [id] });
  assert.deepEqual(m.linked_eng_ids, []);
});

test('operator queue contains matching metadata only and excludes personal goals and feedback', async () => {
  const f = fixture(), id = await f.active();
  await f.actions(mentee).nextgenCheckin(id, checkin());
  await f.actions(mentor).nextgenSaveSession(id, session());
  await f.actions(mentee).nextgenFeedback(id, feedback());
  const op = await f.actions(admin).nextgenHome();
  const serialized = JSON.stringify(op);
  assert.equal(op.queue.length, 1);
  assert.equal(op.metrics.suppressed, true);
  assert.equal(op.metrics.participants, null);
  assert.equal(op.metrics.avg_safety, null);
  assert.ok(!serialized.includes(applyInput.goal));
  assert.ok(!serialized.includes('나만의'));
  assert.ok(!serialized.includes('서로 합의한 요약'));
  assert.ok(!serialized.includes('access_code'));
  const stranger = await f.actions(outsider).nextgenHome();
  assert.deepEqual(stranger.mine, []); assert.deepEqual(stranger.mentoring, []); assert.deepEqual(stranger.queue, []); assert.deepEqual(stranger.mentors, []); assert.equal(stranger.metrics, null);
});

test('both people must accept; proposed mentor sees only matching metadata', async () => {
  const f = fixture(), id = await f.apply();
  await assert.rejects(f.actions(mentor).nextgenAssign(id, assignInput), /운영 담당자/);
  await assert.rejects(f.actions(admin).nextgenAssign(id, { ...assignInput, training_confirmed: false }), /교육/);
  await assert.rejects(f.actions(admin).nextgenAssign(id, { ...assignInput, conflict_confirmed: false }), /이해상충/);
  await assert.rejects(f.actions(admin).nextgenAssign(id, { ...assignInput, mentor_email: mentee.email }), /본인/);
  await assert.rejects(f.actions(admin).nextgenAssign(id, { ...assignInput, mentor_email: 'nobody@example.test' }), /기존 등록/);
  await f.actions(admin).nextgenAssign(id, assignInput);
  let proposed = (await f.actions(mentor).nextgenHome()).mentoring[0];
  assert.equal(proposed.goal, ''); assert.deepEqual(proposed.sessions, []);
  await f.actions(mentor).nextgenMentorRespond(id, 'accept');
  assert.equal((await f.actions(mentee).nextgenHome()).mine[0].status, 'proposed');
  await assert.rejects(f.actions(mentor).nextgenSaveSession(id, session()), /주멘토/);
  await assert.rejects(f.actions(outsider).nextgenRespond(id, 'accept'), /본인/);
  await f.actions(mentee).nextgenRespond(id, 'accept');
  const matched = (await f.actions(mentor).nextgenHome()).mentoring[0];
  assert.equal(matched.status, 'active'); assert.equal(matched.goal, applyInput.goal);
  assert.deepEqual(matched.match, { mentee_accepted: true, mentor_accepted: true });
});

test('mentor records sequential sessions, learner records feedback; all write types are validated', async () => {
  const f = fixture(), id = await f.active();
  await assert.rejects(f.actions(mentee).nextgenSaveSession(id, session()), /주멘토/);
  await assert.rejects(f.actions(mentor).nextgenSaveSession(id, session(2)), /앞 회기/);
  await assert.rejects(f.actions(mentor).nextgenSaveSession(id, { ...session(), date: '2026-02-30' }), /날짜/);
  await assert.rejects(f.actions(mentor).nextgenSaveSession(id, { ...session(), date: '2099-01-01' }), /이전 날짜/);
  await assert.rejects(f.actions(mentor).nextgenSaveSession(id, { ...session(), round_no: '1' }), /회기/);
  await assert.rejects(f.actions(mentee).nextgenFeedback(id, feedback()), /회기 기록/);
  await f.actions(mentor).nextgenSaveSession(id, session());
  await assert.rejects(f.actions(mentor).nextgenFeedback(id, feedback()), /본인/);
  await assert.rejects(f.actions(mentee).nextgenFeedback(id, { ...feedback(), safety: 2.5 }), /정수/);
  await assert.rejects(f.actions(mentee).nextgenFeedback(id, { ...feedback(), agency: '5' }), /정수/);
  await assert.rejects(f.actions(mentee).nextgenFeedback(id, { ...feedback(), role: 'admin' }), /허용되지/);
  await f.actions(mentee).nextgenFeedback(id, feedback());
  assert.equal((await f.actions(mentee).nextgenHome()).mine[0].feedback.length, 1);
  assert.deepEqual((await f.actions(mentor).nextgenHome()).mentoring[0].feedback, []);
});

test('private feedback stays private when a mentor is also an operator', async () => {
  const f = fixture(), id = await f.apply();
  const dual = { ...mentor, is_admin: true };
  await f.actions(admin).nextgenAssign(id, assignInput);
  await f.actions(mentee).nextgenRespond(id, 'accept'); await f.actions(dual).nextgenMentorRespond(id, 'accept');
  await f.actions(mentee).nextgenCheckin(id, checkin());
  await f.actions(dual).nextgenSaveSession(id, session()); await f.actions(mentee).nextgenFeedback(id, feedback());
  const data = await f.actions(dual).nextgenHome();
  assert.deepEqual(data.mentoring[0].feedback, []); assert.deepEqual(data.mentoring[0].checkins, []);
  assert.ok(!JSON.stringify(data).includes('나만의'));
  await f.actions(mentee).nextgenRequestSupport(id);
  assert.equal((await f.actions(dual).nextgenHome()).queue[0].support_requested, false);
  assert.equal((await f.actions(admin).nextgenHome()).queue[0].support_requested, true);
  await assert.rejects(f.actions(dual).nextgenResolveSupport(id), /다른 운영 담당자/);
  await f.actions(admin).nextgenResolveSupport(id);
});

test('support can be requested before a session, with no content disclosure, and resolved by operator', async () => {
  const f = fixture(), id = await f.apply();
  await f.actions(mentee).nextgenRequestSupport(id);
  assert.equal((await f.actions(admin).nextgenHome()).queue[0].support_requested, true);
  await assert.rejects(f.actions(mentor).nextgenResolveSupport(id), /운영 담당자/);
  await assert.rejects(f.actions(outsider).nextgenRequestSupport(id), /본인/);
  await f.actions(admin).nextgenResolveSupport(id);
  assert.equal((await f.actions(mentee).nextgenHome()).mine[0].support_requested, false);
});

test('rematching revokes former mentor immediately and both people must accept the replacement', async () => {
  const f = fixture(), id = await f.active();
  await f.actions(mentor).nextgenSaveSession(id, session());
  await f.actions(mentee).nextgenRespond(id, 'rematch');
  assert.deepEqual((await f.actions(mentor).nextgenHome()).mentoring, []);
  await assert.rejects(f.actions(mentor).nextgenSaveSession(id, session(2)), /주멘토/);
  await f.actions(admin).nextgenAssign(id, { ...assignInput, mentor_email: outsider.email });
  const proposed = (await f.actions(outsider).nextgenHome()).mentoring[0];
  assert.equal(proposed.goal, ''); assert.deepEqual(proposed.sessions, []);
  await f.actions(outsider).nextgenMentorRespond(id, 'decline');
  assert.equal((await f.actions(mentee).nextgenHome()).mine[0].status, 'rematch');
});

test('withdrawal clears private content and prevents stale concurrent session writes from restoring it', async () => {
  const f = fixture(), id = await f.active();
  await f.actions(mentee).nextgenCheckin(id, checkin());
  await f.actions(mentor).nextgenSaveSession(id, session());
  await f.actions(mentee).nextgenFeedback(id, feedback());
  f.setBeforeCompare(() => f.actions(mentee).nextgenRespond(id, 'withdraw'));
  await assert.rejects(f.actions(mentor).nextgenSaveSession(id, { ...session(), summary: '철회와 동시에 쓰려는 기록' }), /변경되었습니다/);
  const raw = JSON.stringify(f.tables.Engagements[0]);
  for (const secret of [applyInput.goal, '나만의', '서로 합의한', '철회와 동시에', '토요일']) assert.ok(!raw.includes(secret));
  assert.equal(f.tables.Engagements[0].status, 'withdrawn');
  assert.equal(f.tables.Engagements[0].mentor_email, '');
  assert.deepEqual((await f.actions(admin).nextgenHome()).queue, []);
  await assert.rejects(f.actions(mentee).nextgenFeedback(id, feedback()), /본인/);
  assert.notEqual(await f.apply(), id);
});

test('check-in phases and closure preserve learner ownership and require all four sessions', async () => {
  const f = fixture(), id = await f.active();
  await assert.rejects(f.actions(mentor).nextgenCheckin(id, checkin()), /본인/);
  await assert.rejects(f.actions(mentee).nextgenCheckin(id, checkin('midpoint')), /2회기/);
  await assert.rejects(f.actions(mentee).nextgenReflect(id, reflection), /4회기/);
  await f.actions(mentee).nextgenCheckin(id, checkin());
  await f.actions(mentor).nextgenSaveSession(id, session());
  await assert.rejects(f.actions(mentee).nextgenCheckin(id, checkin()), /첫 회기/);
  await f.actions(mentor).nextgenSaveSession(id, session(2)); await f.actions(mentee).nextgenCheckin(id, checkin('midpoint'));
  await f.actions(mentor).nextgenSaveSession(id, session(3)); await f.actions(mentor).nextgenSaveSession(id, session(4));
  await f.actions(mentee).nextgenCheckin(id, { ...checkin('closing'), clarity: 4 });
  await f.actions(mentee).nextgenReflect(id, reflection);
  const closed = (await f.actions(mentee).nextgenHome()).mine[0];
  assert.ok(closed.completed_at);
  assert.equal(Date.parse(closed.followup_due_at) - Date.parse(closed.completed_at), 30 * 86400000);
  await assert.rejects(f.actions(mentee).nextgenCheckin(id, checkin('followup')), /30일 후/);
  await f.actions(mentee).nextgenReflect(id, { ...reflection, learning: '새롭게 표현한 변화' });
  assert.equal((await f.actions(mentee).nextgenHome()).mine[0].completed_at, closed.completed_at);
  // Test time is advanced in the fixture only; production never accepts a
  // client-supplied completion date or a fabricated early follow-up timestamp.
  f.tables.Engagements[0].ng_closed_at = new Date(Date.now() - 31 * 86400000).toISOString();
  await f.actions(mentee).nextgenCheckin(id, checkin('followup'));
  const mine = (await f.actions(mentee).nextgenHome()).mine[0];
  assert.equal(mine.status, 'closed'); assert.equal(mine.checkins.length, 4); assert.equal(mine.reflection.learning, '새롭게 표현한 변화');
  assert.equal((await f.actions(mentor).nextgenHome()).mentoring[0].reflection, null);
  await assert.rejects(f.actions(mentor).nextgenSaveSession(id, session()), /진행 중/);
});

test('privacy thresholds use unique participants and separately suppress too-small feedback and paired samples', async () => {
  const f = fixture(), id = await f.active();
  const original = f.tables.Engagements[0];
  original.ng_feedback_1 = feedback(); original.ng_feedback_2 = feedback(2); original.ng_feedback_3 = feedback(3); original.ng_feedback_4 = feedback(4);
  original.ng_checkin_baseline = checkin(); original.ng_checkin_closing = { ...checkin('closing'), clarity: 4 };
  for (let n = 1; n <= 4; n++) f.tables.Engagements.push({ ...structuredClone(original), id: `repeat-${n}` });
  let m = (await f.actions(admin).nextgenHome()).metrics;
  assert.equal(m.suppressed, true); assert.equal(m.avg_safety, null);
  f.tables.Engagements.splice(1);
  for (let n = 1; n <= 4; n++) {
    const row = structuredClone(original); row.id = `person-${n}`; row.mentee_emails = [`person${n}@example.test`];
    delete row.ng_feedback_1; delete row.ng_feedback_2; delete row.ng_feedback_3; delete row.ng_feedback_4; delete row.ng_checkin_closing;
    f.tables.Engagements.push(row);
  }
  m = (await f.actions(admin).nextgenHome()).metrics;
  assert.equal(m.suppressed, false); assert.equal(m.participants, 5); assert.equal(m.avg_safety, null); assert.equal(m.clarity_change, null);
  for (const row of f.tables.Engagements) { row.ng_feedback_1 = feedback(); row.ng_checkin_closing = { ...checkin('closing'), clarity: 4 }; }
  m = (await f.actions(admin).nextgenHome()).metrics;
  assert.equal(m.feedback_participants, 5); assert.equal(m.avg_safety, 4); assert.equal(m.paired_participants, 5); assert.equal(m.clarity_change, 2);
});

test('read-only switch preserves nextgen dashboard but blocks every mutation', () => {
  assert.equal(blocksWrite('nextgenHome', '1'), false);
  for (const action of ['nextgenApply', 'nextgenAssign', 'nextgenRespond', 'nextgenMentorRespond', 'nextgenSaveSession', 'nextgenFeedback', 'nextgenCheckin', 'nextgenReflect', 'nextgenRequestSupport', 'nextgenResolveSupport']) assert.equal(blocksWrite(action, '1'), true);
});

test('simultaneous applications resolve to one opaque DB primary key', async () => {
  const f = fixture();
  const results = await Promise.allSettled([f.apply(), f.apply()]);
  assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1);
  assert.equal(results.filter((r) => r.status === 'rejected').length, 1);
  assert.equal(f.tables.Engagements.length, 1);
  const first = f.tables.Engagements[0].id;
  assert.ok(!first.includes(mentee.email));
  await f.actions(mentee).nextgenRespond(first, 'withdraw');
  const ids = new Set([first]);
  for (let n = 0; n < 4; n++) {
    const id = await f.apply();
    assert.ok(!ids.has(id)); ids.add(id);
    // Equal timestamps must not make a preceding generation the latest record.
    f.tables.Engagements.forEach((row) => { row.created_at = '2026-01-01T00:00:00.000Z'; });
    await f.actions(mentee).nextgenRespond(id, 'withdraw');
  }
  assert.equal(ids.size, 5);
});

test('Sheets-style omitted empty mentor email does not break application listing or assignment', async () => {
  const f = fixture(), id = await f.apply();
  delete f.tables.Engagements[0].mentor_email;
  assert.equal((await f.actions(mentee).nextgenHome()).mine[0].mentor, null);
  assert.equal((await f.actions(admin).nextgenHome()).queue.length, 1);
  await f.actions(admin).nextgenAssign(id, assignInput);
  assert.equal((await f.actions(mentor).nextgenHome()).mentoring.length, 1);
});

test('replacement mentor cannot read or edit old mentor sessions, but can continue the next round', async () => {
  const f = fixture(), id = await f.active();
  await f.actions(mentor).nextgenSaveSession(id, { ...session(), summary: '이전 멘토와 청년의 고유한 합의', action: '이전 동행의 작은 행동' });
  await f.actions(mentee).nextgenRespond(id, 'rematch');
  await f.actions(admin).nextgenAssign(id, { ...assignInput, mentor_email: outsider.email });
  await f.actions(mentee).nextgenRespond(id, 'accept'); await f.actions(outsider).nextgenMentorRespond(id, 'accept');
  const replacement = (await f.actions(outsider).nextgenHome()).mentoring[0];
  assert.equal(replacement.sessions.length, 1);
  assert.equal(replacement.sessions[0].read_only, true);
  assert.equal(replacement.sessions[0].history_private, true);
  assert.equal(replacement.sessions[0].action, '');
  assert.ok(!JSON.stringify(replacement).includes('이전 멘토와 청년의 고유한 합의'));
  assert.ok(!JSON.stringify(replacement).includes('recorded_by'));
  await assert.rejects(f.actions(outsider).nextgenSaveSession(id, { ...session(), summary: '이전 회기 수정 시도' }), /이전 멘토/);
  await f.actions(outsider).nextgenSaveSession(id, session(2));
  const updated = (await f.actions(outsider).nextgenHome()).mentoring[0];
  assert.equal(updated.sessions[1].history_private, undefined);
  assert.equal(updated.sessions[1].summary, session(2).summary);
  assert.equal((await f.actions(mentee).nextgenHome()).mine[0].sessions[0].summary, '이전 멘토와 청년의 고유한 합의');
});

test('learner can close the journey without optional ratings and cannot backdate completion', async () => {
  const f = fixture(), id = await f.active();
  for (let n = 1; n <= 4; n++) await f.actions(mentor).nextgenSaveSession(id, session(n));
  await assert.rejects(f.actions(mentee).nextgenReflect(id, { ...reflection, ng_closed_at: '2000-01-01' }), /허용되지/);
  await f.actions(mentee).nextgenReflect(id, reflection);
  const view = (await f.actions(mentee).nextgenHome()).mine[0];
  assert.equal(view.status, 'closed'); assert.deepEqual(view.checkins, []);
  assert.ok(view.completed_at); assert.ok(view.followup_due_at);
  await assert.rejects(f.actions(mentee).nextgenCheckin(id, checkin('followup')), /30일 후/);
  assert.equal((await f.actions(admin).nextgenHome()).metrics.paired_participants, null);
});

test('returning participants contribute their latest available same-journey outcome and feedback', async () => {
  const f = fixture();
  await f.active();
  const original = f.tables.Engagements[0];
  const rows = [];
  for (let n = 0; n < 5; n++) {
    for (let generation = 1; generation <= 2; generation++) {
      rows.push({
        ...structuredClone(original), id: `person-${n}-journey-${generation}`,
        mentee_emails: [`person${n}@example.test`], status: 'closed', ng_generation: generation,
        created_at: `2026-0${generation}-01T00:00:00.000Z`,
        ng_feedback_1: { ...feedback(), safety: generation === 1 ? 1 : 5 },
        ng_checkin_baseline: { ...checkin(), clarity: generation === 1 ? 2 : 1 },
        ng_checkin_closing: { ...checkin('closing'), clarity: generation === 1 ? 3 : 5 },
      });
    }
  }
  f.tables.Engagements = rows;
  let m = (await f.actions(admin).nextgenHome()).metrics;
  assert.equal(m.participants, 5); assert.equal(m.completed, 10);
  assert.equal(m.avg_safety, 5); assert.equal(m.clarity_change, 4);
  // The newest incomplete pair must never be combined with a different
  // journey's closing answer. Use the newest complete pair for that person.
  delete f.tables.Engagements.find((r) => r.id === 'person-0-journey-2').ng_checkin_closing;
  m = (await f.actions(admin).nextgenHome()).metrics;
  assert.equal(m.avg_safety, 5); assert.equal(m.clarity_change, 3.4);
});
