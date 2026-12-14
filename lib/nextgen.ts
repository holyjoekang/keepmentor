import type { Row } from './schema';

// A distinct programme in the existing Engagements collection. This is not a
// company assessment and intentionally never enters the startup scoring APIs.
export const NEXTGEN_PROGRAM = 'saga-nextgen-v1';
export const NEXTGEN_TOPICS = ['career', 'identity', 'relationships', 'faith', 'life', 'transition'] as const;
export type NextGenTopic = typeof NEXTGEN_TOPICS[number];
export type NextGenStatus = 'pending' | 'proposed' | 'active' | 'rematch' | 'closed' | 'withdrawn';
export type NextGenPhase = 'baseline' | 'midpoint' | 'closing' | 'followup';
export interface NextGenPreferences {
  format: 'online' | 'inperson' | 'either';
  availability: string;
  mentor_preference: string;
}
export interface NextGenApplyInput {
  topic: NextGenTopic;
  goal: string;
  preferences: NextGenPreferences;
  adult_confirmed: boolean;
  privacy_consent: boolean;
  participation_consent: boolean;
}
export interface NextGenAssignInput {
  mentor_email: string;
  training_confirmed: boolean;
  conflict_confirmed: boolean;
}
export interface NextGenSessionInput {
  round_no: number;
  date: string;
  summary: string;
  action: string;
  next_date: string;
}
export interface NextGenSession extends NextGenSessionInput {
  updated_at: string;
  read_only?: boolean;
  history_private?: boolean;
}
export interface NextGenFeedbackInput {
  round_no: number;
  safety: number;
  listening: number;
  agency: number;
  comment?: string;
  support_requested?: boolean;
}
export interface NextGenFeedback extends NextGenFeedbackInput { updated_at: string }
export interface NextGenCheckinInput {
  phase: NextGenPhase;
  clarity: number;
  confidence: number;
  support: number;
  reflection?: string;
}
export interface NextGenCheckin extends NextGenCheckinInput { updated_at: string }
export interface NextGenReflection {
  learning: string;
  next_step: string;
  support_plan: string;
}
export interface NextGenMember { name: string; email: string; active_load?: number }
export interface NextGenView {
  id: string;
  status: NextGenStatus;
  topic: NextGenTopic;
  goal: string;
  preferences: NextGenPreferences;
  mentee: NextGenMember;
  mentor: NextGenMember | null;
  role: 'mentee' | 'mentor';
  match: { mentee_accepted: boolean; mentor_accepted: boolean } | null;
  support_requested: boolean;
  sessions: NextGenSession[];
  // Never returned to mentors, including mentors who are also administrators.
  feedback: NextGenFeedback[];
  checkins: NextGenCheckin[];
  reflection: NextGenReflection | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  followup_due_at: string | null;
}
export interface NextGenQueue {
  id: string;
  status: NextGenStatus;
  topic: NextGenTopic;
  preferences: NextGenPreferences;
  mentee: NextGenMember;
  mentor: NextGenMember | null;
  sessions_done: number;
  support_requested: boolean;
  created_at: string;
}
export interface NextGenMetrics {
  suppressed: boolean;
  participants: number | null;
  active: number | null;
  completed: number | null;
  sessions: number | null;
  feedback_participants: number | null;
  avg_safety: number | null;
  avg_listening: number | null;
  avg_agency: number | null;
  paired_participants: number | null;
  clarity_change: number | null;
  confidence_change: number | null;
  support_change: number | null;
}
export interface NextGenHome {
  mine: NextGenView[];
  mentoring: NextGenView[];
  queue: NextGenQueue[];
  mentors: NextGenMember[];
  metrics: NextGenMetrics | null;
  is_operator: boolean;
}

export interface NextGenRecord extends Row {
  kind: 'nextgen';
  ng_program: typeof NEXTGEN_PROGRAM;
  company_id: string;
  mentor_email: string;
  mentee_emails: string[];
  institution_emails: string[];
  status: NextGenStatus;
  ng_intake: NextGenApplyInput;
  ng_match?: { training_confirmed: boolean; conflict_confirmed: boolean; assigned_at: string };
  ng_mentee_accepted_at?: string;
  ng_mentor_accepted_at?: string;
  ng_support_requested_at?: string;
  ng_support_resolved_at?: string;
  ng_reflection?: NextGenReflection;
  ng_closed_at?: string;
  ng_consent_version: string;
  ng_last_event: { action: string; by: string; at: string };
  ng_revision: string;
  ng_generation?: number;
  created_at: string;
  updated_at: string;
}

export function isNextGen(record: Row) {
  return record.kind === 'nextgen' || record.ng_program === NEXTGEN_PROGRAM;
}

export class NextGenError extends Error {}
