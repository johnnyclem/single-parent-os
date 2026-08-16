export type ChildId = "coco" | "miles";
export type Severity = "critical" | "watch" | "info";
export type EventKind =
  | "school"
  | "sports"
  | "medical"
  | "work"
  | "custody"
  | "personal";
export type AssignmentStatus = "missing" | "upcoming" | "submitted";
export type CredentialStatus = "active" | "expiring" | "revoked";
export type CallStatus = "idle" | "dialing" | "hold" | "live" | "complete";
export type AgentPhase = "monitor" | "prioritize" | "act" | "log";

export type Child = {
  id: ChildId;
  name: string;
  short: string;
  grade: string;
  school: string;
  dob: string;
  teacher: string;
};

export type CalEvent = {
  id: string;
  title: string;
  childId?: ChildId;
  start: string;
  end: string;
  kind: EventKind;
  location?: string;
  source: string;
  notes?: string;
};

export type Conflict = {
  id: string;
  eventIds: string[];
  severity: Severity;
  summary: string;
  detail: string;
  resolved: boolean;
};

export type Attention = {
  id: string;
  severity: Severity;
  title: string;
  body: string;
  childId?: ChildId;
  href: string;
  action?: string;
  resolved: boolean;
};

export type Grade = {
  childId: ChildId;
  course: string;
  letter: string;
  percent: number;
  trend: "up" | "down" | "flat";
};

export type Assignment = {
  id: string;
  childId: ChildId;
  course: string;
  title: string;
  due: string;
  status: AssignmentStatus;
};

export type AttendanceDay = {
  childId: ChildId;
  date: string;
  status: "present" | "tardy" | "absent";
};

export type PortalMessage = {
  id: string;
  childId: ChildId;
  from: string;
  subject: string;
  preview: string;
  unread: boolean;
  at: string;
};

export type Credential = {
  id: string;
  name: string;
  system: string;
  scope: string;
  issuedAt: string;
  expiresAt: string;
  status: CredentialStatus;
  lastUsed: string;
  rotatable: boolean;
};

export type LedgerEntry = {
  id: string;
  at: string;
  actor: string;
  action: string;
  target: string;
  why: string;
  hash: string;
  prev: string;
};

export type MedicalNote = {
  id: string;
  childId: ChildId;
  kind: string;
  title: string;
  date: string;
  detail: string;
};

export type Expense = {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  childId?: ChildId;
};

export type TranscriptLine = {
  speaker: "agent" | "human" | "system";
  text: string;
  at: string;
};

export type VoiceCall = {
  id: string;
  to: string;
  purpose: string;
  status: CallStatus;
  startedAt?: string;
  endedAt?: string;
  transcript: TranscriptLine[];
  bookedSlot?: string;
  disclosure: boolean;
  cloneUsed: boolean;
};

export type AgentPulse = {
  phase: AgentPhase;
  label: string;
  at: string;
};

export type FamilyState = {
  parentName: string;
  coparentName: string;
  district: string;
  portal: string;
  children: Child[];
  events: CalEvent[];
  conflicts: Conflict[];
  attention: Attention[];
  grades: Grade[];
  assignments: Assignment[];
  attendance: AttendanceDay[];
  messages: PortalMessage[];
  credentials: Credential[];
  ledger: LedgerEntry[];
  medical: MedicalNote[];
  expenses: Expense[];
  calls: VoiceCall[];
  pulses: AgentPulse[];
  lunch: { childId: ChildId; balance: number }[];
  cloneEnabled: boolean;
  lastPollAt: string;
  ingestDraft: string;
};
