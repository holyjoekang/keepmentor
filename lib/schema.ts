// 시트(테이블) 정의. 첫 컬럼은 항상 id.
// Apps Script의 setup 작업이 이 정의대로 시트와 헤더를 만든다.
// 객체·배열 값은 JSON 문자열로 저장된다.

export const SHEETS = {
  Users: ['id', 'email', 'name', 'affiliation', 'access_code', 'is_admin', 'consent_ai', 'conflict_disclosure', 'created_at'],
  Programs: ['id', 'org_name', 'name', 'year', 'session_count', 'interval_weeks', 'created_at'],
  Companies: [
    'id', 'name', 'biz_reg_no', 'founded_date', 'industry', 'tech_tags', 'team_type', 'headcount',
    'ceo_weekly_hours', 'runway_months', 'website', 'summary',
    'issue_symptom', 'issue_tried', 'issue_wanted', 'consent_ai', 'updated_at',
  ],
  Engagements: [
    'id', 'program_id', 'company_id', 'mentor_email', 'mentee_emails', 'status',
    'stage', 'stage_transition_reason', 'gates', 'red_flags', 'issue_codes',
    'goals', 'bottlenecks', 'mentor_own_bottleneck', 'ai_briefing', 'briefing_choice_reason',
    'mentor_biggest_change', 'mentee_biggest_change', 'final_report',
    'start_date', 'created_at', 'updated_at',
    'kind', 'mentor_name', 'recorder_email', 'institution_emails',
    'ng_program', 'ng_intake', 'ng_match', 'ng_mentee_accepted_at', 'ng_mentor_accepted_at',
    'ng_support_requested_at', 'ng_support_resolved_at', 'ng_reflection', 'ng_closed_at', 'ng_consent_version', 'ng_last_event', 'ng_revision', 'ng_generation',
    'ng_session_1', 'ng_session_2', 'ng_session_3', 'ng_session_4',
    'ng_feedback_1', 'ng_feedback_2', 'ng_feedback_3', 'ng_feedback_4',
    'ng_checkin_baseline', 'ng_checkin_midpoint', 'ng_checkin_closing', 'ng_checkin_followup',
  ],
  Assessments: [
    'id', 'eng_id', 'round', 'rater', 'q_code', 'score_input', 'evidence_type', 'evidence_note',
    'evidence_grade', 'score_final', 'override_reason', 'origin', 'updated_at',
  ],
  Sessions: [
    'id', 'eng_id', 'round_no', 'date', 'issue_codes',
    'mentor_own_summary', 'mentor_next_check',
    'advice_3lines', 'decisions', 'mentor_confidence', 'next_date', 'private_note',
    'content_origin', 'mentee_own_summary', 'mentee_own_tasks', 'mentee_ack', 'mentee_comment', 'mentee_rating',
    'created_at', 'updated_at',
    'meeting_notes', 'meeting_notes_raw', 'notes_source', 'action_items',
  ],
  Experiments: [
    'id', 'eng_id', 'session_id', 'hypothesis', 'method', 'success_metric', 'target_value', 'due_date',
    'result_value', 'learning', 'decision', 'status', 'origin', 'created_at', 'updated_at',
  ],
  AIJobs: [
    'id', 'eng_id', 'task_type', 'schema_version', 'ref_id', 'packet_text', 'exported_by', 'exported_at',
    'status', 'result_json', 'reject_reason', 'imported_at', 'confirmed_by',
  ],
  PanelRuns: ['id', 'job_id', 'eng_id', 'result_json', 'mentor_decision', 'created_at'],
  MentorMeetings: [
    'id', 'owner_email', 'date', 'title', 'participants', 'share_emails', 'tags', 'summary', 'next_steps', 'details',
    'my_takeaways', 'notes_source', 'meeting_notes', 'deleted_at', 'deleted_by', 'created_at', 'updated_at', 'linked_eng_ids',
  ],
  AuditLog: ['id', 'ts', 'user_email', 'action', 'sheet', 'row_id', 'detail'],
} as const;

export type SheetName = keyof typeof SHEETS;
export type Row = Record<string, unknown> & { id: string };

export interface User extends Row {
  email: string; name: string; affiliation?: string; access_code?: string; is_admin?: boolean;
}
export interface Program extends Row {
  org_name: string; name: string; year?: number; session_count?: number; interval_weeks?: number;
}
export interface Company extends Row {
  name: string; biz_reg_no?: string; founded_date?: string; industry?: string; tech_tags?: string;
  team_type?: string; headcount?: number; ceo_weekly_hours?: number; runway_months?: number;
  website?: string; summary?: string; issue_symptom?: string; issue_tried?: string; issue_wanted?: string;
  consent_ai?: boolean;
}
export interface Goal { text: string; success: string; q_codes: string[] }
export interface Engagement extends Row {
  program_id?: string; company_id: string; mentor_email: string; mentee_emails: string[]; status: string;
  stage?: string; stage_transition_reason?: string; gates?: Record<string, { met: boolean; note: string }>;
  red_flags?: string[]; issue_codes?: string[]; goals?: Goal[]; bottlenecks?: string[];
  mentor_own_bottleneck?: string; ai_briefing?: Record<string, unknown> | null; briefing_choice_reason?: string;
  mentor_biggest_change?: string; mentee_biggest_change?: string; final_report?: Record<string, unknown> | null;
  start_date?: string; created_at?: string; updated_at?: string;
  // kind 'received': 외부 멘토에게 받는 멘토링. recorder(멘티 본인)가 직접 기록한다.
  kind?: 'given' | 'received' | 'nextgen'; mentor_name?: string; recorder_email?: string;
  institution_emails?: string[];
}
export interface Assessment extends Row {
  eng_id: string; round: number; rater: 'self' | 'mentor'; q_code: string; score_input: number;
  evidence_type: string; evidence_note?: string; evidence_grade: string; score_final: number;
  override_reason?: string; origin?: string;
}
export interface Session extends Row {
  eng_id: string; round_no: number; date: string; issue_codes?: string[];
  mentor_own_summary?: string; mentor_next_check?: string;
  advice_3lines?: string; decisions?: string; mentor_confidence?: number; next_date?: string; private_note?: string;
  content_origin?: string; mentee_own_summary?: string; mentee_own_tasks?: string; mentee_ack?: boolean;
  mentee_comment?: string; mentee_rating?: number; created_at?: string; updated_at?: string;
  meeting_notes?: string; meeting_notes_raw?: string; notes_source?: string; action_items?: string[];
}
export interface Experiment extends Row {
  eng_id: string; session_id?: string; hypothesis: string; method?: string; success_metric?: string;
  target_value?: string; due_date?: string; result_value?: string; learning?: string; decision?: string;
  status: 'open' | 'done'; origin?: string; created_at?: string; updated_at?: string;
}
export interface AIJob extends Row {
  eng_id: string; task_type: string; schema_version: string; ref_id?: string; packet_text: string;
  exported_by: string; exported_at: string; status: 'exported' | 'imported' | 'rejected';
  result_json?: Record<string, unknown> | null; reject_reason?: string; imported_at?: string; confirmed_by?: string;
}
export interface PanelRun extends Row {
  job_id: string; eng_id: string; result_json: Record<string, unknown>; mentor_decision?: string; created_at: string;
}

export interface MentorMeeting extends Row {
  deleted_at?: string; deleted_by?: string;
  owner_email: string; date: string; title: string; participants?: string; share_emails?: string[]; tags?: string[];
  summary?: string; next_steps?: string[]; details?: string[]; my_takeaways?: string; notes_source?: string; meeting_notes?: string;
  created_at?: string; updated_at?: string;
  // 연결한 멘토링 건 (건을 통해 기업과도 연결된다)
  linked_eng_ids?: string[];
}

export interface Bundle {
  engagement: Engagement;
  company: Company;
  program?: Program;
  role: 'mentor' | 'mentee' | 'admin';
  can_record?: boolean;
  assessments: Assessment[];
  sessions: Session[];
  experiments: Experiment[];
  jobs: AIJob[];
  panels: PanelRun[];
}

export function newId(prefix: string): string {
  const d = new Date();
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const rand = Math.random().toString(16).slice(2, 6);
  return `${prefix}-${ymd}-${rand}`;
}

export const nowIso = () => new Date().toISOString();
