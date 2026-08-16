import { addDays, addHours, formatISO, setHours, setMinutes, startOfWeek } from "date-fns";
import { hashChain } from "@/lib/utils";
import type {
  Assignment,
  AttendanceDay,
  Attention,
  CalEvent,
  Child,
  Conflict,
  Credential,
  Expense,
  FamilyState,
  Grade,
  LedgerEntry,
  MedicalNote,
  PortalMessage,
} from "./types";

const CHILDREN: Child[] = [
  {
    id: "coco",
    name: "Coco Hale",
    short: "Coco",
    grade: "5th",
    school: "Wiederstein Elementary",
    dob: "2015-11-04",
    teacher: "Ms. Okonkwo",
  },
  {
    id: "miles",
    name: "Miles Hale",
    short: "Miles",
    grade: "2nd",
    school: "Wiederstein Elementary",
    dob: "2018-03-21",
    teacher: "Mr. Paredes",
  },
];

function at(day: Date, h: number, m = 0) {
  return formatISO(setMinutes(setHours(day, h), m));
}

function ledger(
  entries: Omit<LedgerEntry, "id" | "hash" | "prev">[],
): LedgerEntry[] {
  let prev = "hv_genesis";
  return entries.map((e, i) => {
    const id = `led_seed_${String(i + 1).padStart(2, "0")}`;
    const hash = hashChain(prev, `${e.at}|${e.actor}|${e.action}|${e.target}`);
    const row: LedgerEntry = { ...e, id, hash, prev };
    prev = hash;
    return row;
  });
}

export const DEMO_NOW = new Date("2026-08-16T17:51:00-05:00");

export function buildSeed(now = DEMO_NOW): FamilyState {
  const week = startOfWeek(now, { weekStartsOn: 0 });
  const sun = week;
  const mon = addDays(week, 1);
  const tue = addDays(week, 2);
  const wed = addDays(week, 3);
  const thu = addDays(week, 4);
  const fri = addDays(week, 5);
  const sat = addDays(week, 6);
  const nextWed = addDays(week, 10);

  const events: CalEvent[] = [
    {
      id: "ev-work-mon",
      title: "On-site at Randolph",
      start: at(mon, 8, 30),
      end: at(mon, 17, 0),
      kind: "work",
      location: "JBSA Randolph",
      source: "Google Calendar",
    },
    {
      id: "ev-miles-speech",
      title: "Speech therapy",
      childId: "miles",
      start: at(mon, 15, 30),
      end: at(mon, 16, 15),
      kind: "medical",
      location: "Cibolo Pediatric Therapy",
      source: "Ingested · custody notes",
    },
    {
      id: "ev-coco-soccer-tue",
      title: "Soccer practice",
      childId: "coco",
      start: at(tue, 16, 15),
      end: at(tue, 17, 30),
      kind: "sports",
      location: "Town Creek Park",
      source: "TeamSnap",
    },
    {
      id: "ev-coco-soccer-wed",
      title: "Soccer practice",
      childId: "coco",
      start: at(wed, 16, 15),
      end: at(wed, 17, 30),
      kind: "sports",
      location: "Town Creek Park",
      source: "TeamSnap",
    },
    {
      id: "ev-alex-dinner",
      title: "Wednesday dinner · Alex",
      childId: "coco",
      start: at(wed, 17, 30),
      end: at(wed, 19, 30),
      kind: "custody",
      location: "Alex · Schertz",
      source: "Decree · ingested",
      notes: "Both children. Pickup at Wiederstein if after school; else Jordan's.",
    },
    {
      id: "ev-alex-dinner-m",
      title: "Wednesday dinner · Alex",
      childId: "miles",
      start: at(wed, 17, 30),
      end: at(wed, 19, 30),
      kind: "custody",
      location: "Alex · Schertz",
      source: "Decree · ingested",
    },
    {
      id: "ev-science-due",
      title: "Science project due",
      childId: "coco",
      start: at(thu, 8, 0),
      end: at(thu, 8, 30),
      kind: "school",
      location: "Wiederstein · Ms. Okonkwo",
      source: "Skyward",
    },
    {
      id: "ev-ptc",
      title: "Parent conference · Coco",
      childId: "coco",
      start: at(thu, 16, 0),
      end: at(thu, 16, 20),
      kind: "school",
      location: "Wiederstein, room 14",
      source: "Skyward",
    },
    {
      id: "ev-picture-day",
      title: "Picture day",
      start: at(fri, 8, 0),
      end: at(fri, 11, 0),
      kind: "school",
      location: "Wiederstein gym",
      source: "Skyward announcement",
    },
    {
      id: "ev-alex-pickup",
      title: "Alex weekend pickup",
      start: at(fri, 18, 0),
      end: at(fri, 18, 20),
      kind: "custody",
      location: "Jordan's driveway",
      source: "Decree · ingested",
    },
    {
      id: "ev-tryouts",
      title: "Club soccer tryouts",
      childId: "coco",
      start: at(sat, 9, 0),
      end: at(sat, 11, 30),
      kind: "sports",
      location: "Cibolo Sportsplex",
      source: "Team email",
    },
    {
      id: "ev-alex-weekend",
      title: "Alex weekend",
      start: at(fri, 18, 0),
      end: at(addDays(week, 7), 17, 0),
      kind: "custody",
      location: "Alex",
      source: "Decree · ingested",
    },
    {
      id: "ev-return",
      title: "Return to Jordan",
      start: at(addDays(week, 7), 17, 0),
      end: at(addDays(week, 7), 17, 20),
      kind: "custody",
      location: "Jordan's driveway",
      source: "Decree · ingested",
    },
  ];

  const conflicts: Conflict[] = [
    {
      id: "cf-wed",
      eventIds: ["ev-coco-soccer-wed", "ev-alex-dinner"],
      severity: "watch",
      summary: "Wednesday soccer ends as Alex arrives",
      detail:
        "Coco's practice at Town Creek runs until 5:30. Alex's decree pickup is 5:30 at the house. Twelve-minute drive. Someone has to absorb the overlap.",
      resolved: false,
    },
    {
      id: "cf-sat",
      eventIds: ["ev-tryouts", "ev-alex-weekend"],
      severity: "critical",
      summary: "Saturday tryouts fall on Alex's weekend",
      detail:
        "Club tryouts are 9:00–11:30 at Cibolo Sportsplex. The decree gives Alex the weekend starting Friday 6pm. Needs a written exception or Alex has to take her.",
      resolved: false,
    },
  ];

  const attention: Attention[] = [
    {
      id: "att-science",
      severity: "critical",
      title: "Coco's science project is due Thursday",
      body: "Skyward still shows nothing submitted. Rubric is a 3-panel board on water cycles. Ms. Okonkwo flagged it Friday.",
      childId: "coco",
      href: "/app/school",
      action: "Open portal delta",
      resolved: false,
    },
    {
      id: "att-tryouts",
      severity: "critical",
      title: "Tryouts collide with Alex's weekend",
      body: "Coco cannot miss Saturday. The decree is silent on tryouts. Draft a coordination note or book the exception.",
      childId: "coco",
      href: "/app/schedule",
      action: "Resolve conflict",
      resolved: false,
    },
    {
      id: "att-slip",
      severity: "watch",
      title: "Picture-day slip is due Friday",
      body: "Packet is in the backpack. Form is a Skyward e-sign — the agent can submit with an explicit grant.",
      href: "/app/school",
      action: "Review form",
      resolved: false,
    },
    {
      id: "att-lunch",
      severity: "watch",
      title: "Miles lunch balance is $3.12",
      body: "Two meals left at current pricing. Auto-reload is off. District cuts off at zero without notice.",
      childId: "miles",
      href: "/app/school",
      action: "Add funds",
      resolved: false,
    },
    {
      id: "att-dental",
      severity: "watch",
      title: "Coco is four months past a cleaning",
      body: "Last visit 11 April. First afternoon after 3pm next week is open at Schertz Pediatric Dentistry.",
      childId: "coco",
      href: "/app/voice",
      action: "Book the chair",
      resolved: false,
    },
    {
      id: "att-reg",
      severity: "info",
      title: "2026–27 registration opens Monday",
      body: "SCUC window is 48 hours for current families. Proof of residency is already in the vault.",
      href: "/app/school",
      action: "Queue reminder",
      resolved: false,
    },
  ];

  const grades: Grade[] = [
    { childId: "coco", course: "Science", letter: "B", percent: 84, trend: "down" },
    { childId: "coco", course: "Math", letter: "A", percent: 93, trend: "flat" },
    { childId: "coco", course: "ELA", letter: "A-", percent: 91, trend: "up" },
    { childId: "coco", course: "Social studies", letter: "B+", percent: 88, trend: "flat" },
    { childId: "miles", course: "Reading", letter: "B+", percent: 87, trend: "up" },
    { childId: "miles", course: "Math", letter: "A", percent: 94, trend: "flat" },
    { childId: "miles", course: "Writing", letter: "B", percent: 85, trend: "down" },
  ];

  const assignments: Assignment[] = [
    {
      id: "as-science",
      childId: "coco",
      course: "Science",
      title: "Water-cycle board",
      due: formatISO(thu),
      status: "missing",
    },
    {
      id: "as-math",
      childId: "coco",
      course: "Math",
      title: "Fractions packet 4.3",
      due: formatISO(wed),
      status: "upcoming",
    },
    {
      id: "as-read",
      childId: "miles",
      course: "Reading",
      title: "Owl Moon response",
      due: formatISO(fri),
      status: "upcoming",
    },
    {
      id: "as-spell",
      childId: "miles",
      course: "Writing",
      title: "Spelling list 6",
      due: formatISO(tue),
      status: "submitted",
    },
  ];

  const attendance: AttendanceDay[] = [
    ...[0, 1, 2, 3, 4].map((i) => ({
      childId: "coco" as const,
      date: formatISO(addDays(week, i), { representation: "date" }),
      status: (i === 2 ? "tardy" : "present") as AttendanceDay["status"],
    })),
    ...[0, 1, 2, 3, 4].map((i) => ({
      childId: "miles" as const,
      date: formatISO(addDays(week, i), { representation: "date" }),
      status: "present" as const,
    })),
  ];

  const messages: PortalMessage[] = [
    {
      id: "msg-okonkwo",
      childId: "coco",
      from: "Ms. Okonkwo",
      subject: "Science board — nothing on file",
      preview:
        "Jordan — I don't have Coco's water-cycle board in the portal and the due date is Thursday. Happy to take a photo if the physical board is in progress.",
      unread: true,
      at: formatISO(addHours(now, -18)),
    },
    {
      id: "msg-nurse",
      childId: "miles",
      from: "Campus nurse",
      subject: "Inhaler on file expires October",
      preview:
        "Friendly reminder that Miles's rescue inhaler on file expires 12 Oct. Please send a replacement before picture day if you can.",
      unread: true,
      at: formatISO(addHours(now, -40)),
    },
    {
      id: "msg-paredes",
      childId: "miles",
      from: "Mr. Paredes",
      subject: "Reading group move",
      preview:
        "Miles is moving to the teal reading group starting Tuesday. No action needed — just a heads up.",
      unread: false,
      at: formatISO(addHours(now, -72)),
    },
  ];

  const credentials: Credential[] = [
    {
      id: "cred-skyward",
      name: "Skyward Family Access",
      system: "SCUC ISD",
      scope: "grades.read, attendance.read, messages.read, forms.submit",
      issuedAt: formatISO(addHours(now, -3)),
      expiresAt: formatISO(addHours(now, 5)),
      status: "active",
      lastUsed: formatISO(addHours(now, -0.1)),
      rotatable: true,
    },
    {
      id: "cred-gcal",
      name: "Google Calendar",
      system: "Google",
      scope: "calendar.events.readwrite",
      issuedAt: formatISO(addHours(now, -20)),
      expiresAt: formatISO(addHours(now, 4)),
      status: "expiring",
      lastUsed: formatISO(addHours(now, -2)),
      rotatable: true,
    },
    {
      id: "cred-apple",
      name: "Apple Calendar",
      system: "iCloud",
      scope: "caldav.readwrite",
      issuedAt: formatISO(addHours(now, -20)),
      expiresAt: formatISO(addHours(now, 28)),
      status: "active",
      lastUsed: formatISO(addHours(now, -6)),
      rotatable: true,
    },
    {
      id: "cred-bcbs",
      name: "Blue Cross member",
      system: "BCBS TX",
      scope: "claims.read, providers.search",
      issuedAt: formatISO(addHours(now, -48)),
      expiresAt: formatISO(addHours(now, 1.5)),
      status: "expiring",
      lastUsed: formatISO(addHours(now, -30)),
      rotatable: true,
    },
  ];

  const medical: MedicalNote[] = [
    {
      id: "med-coco-dental",
      childId: "coco",
      kind: "Dental",
      title: "Cleaning overdue",
      date: "2026-04-11",
      detail: "Last cleaning and bitewings at Schertz Pediatric Dentistry. Recare every 6 months.",
    },
    {
      id: "med-miles-asthma",
      childId: "miles",
      kind: "Pulmonary",
      title: "Mild intermittent asthma",
      date: "2025-09-02",
      detail: "Albuterol PRN. Inhaler on file at Wiederstein expires 12 Oct 2026. No daily controller.",
    },
    {
      id: "med-miles-speech",
      childId: "miles",
      kind: "Therapy",
      title: "Articulation · /r/ and /th/",
      date: "2026-01-14",
      detail: "Weekly 45-min sessions. Insurance: 20 visits remaining this plan year.",
    },
  ];

  const expenses: Expense[] = [
    {
      id: "ex-soccer",
      title: "Club soccer deposit",
      amount: 185,
      category: "Activities",
      date: formatISO(addDays(now, -12), { representation: "date" }),
      childId: "coco",
    },
    {
      id: "ex-lunch",
      title: "Lunch account · last reload",
      amount: 40,
      category: "School",
      date: formatISO(addDays(now, -21), { representation: "date" }),
      childId: "miles",
    },
    {
      id: "ex-speech",
      title: "Speech copay",
      amount: 25,
      category: "Medical",
      date: formatISO(addDays(now, -7), { representation: "date" }),
      childId: "miles",
    },
  ];

  const led = ledger([
    {
      at: formatISO(addHours(now, -72)),
      actor: "orchestrator",
      action: "session.persist",
      target: "Skyward Family Access",
      why: "Establish read-only monitor for SCUC portal",
    },
    {
      at: formatISO(addHours(now, -48)),
      actor: "calendar",
      action: "ingest.decree",
      target: "custody.2-2-3 + every-other-weekend",
      why: "Natural-language decree ingested; 14 recurring events written",
    },
    {
      at: formatISO(addHours(now, -18)),
      actor: "school.monitor",
      action: "delta.surface",
      target: "Coco · science board missing",
      why: "Portal poll: assignment still unsubmitted 72h before due",
    },
    {
      at: formatISO(addHours(now, -6)),
      actor: "calendar",
      action: "conflict.detect",
      target: "tryouts ∩ Alex weekend",
      why: "Saturday 9:00 tryouts overlap Alex custody window",
    },
    {
      at: formatISO(addHours(now, -0.1)),
      actor: "school.monitor",
      action: "poll.complete",
      target: "Skyward",
      why: "Periodic poll · 3 deltas, 1 new message",
    },
  ]);

  return {
    parentName: "Jordan Hale",
    coparentName: "Alex Hale",
    district: "Schertz-Cibolo-Universal City ISD",
    portal: "Skyward Family Access",
    children: CHILDREN,
    events,
    conflicts,
    attention,
    grades,
    assignments,
    attendance,
    messages,
    credentials,
    ledger: led,
    medical,
    expenses,
    calls: [],
    pulses: [
      {
        phase: "monitor",
        label: "Skyward poll complete · 3 deltas",
        at: formatISO(addHours(now, -0.1)),
      },
      {
        phase: "prioritize",
        label: "Science board ranked critical",
        at: formatISO(addHours(now, -0.09)),
      },
      {
        phase: "log",
        label: "Ledger appended hv poll.complete",
        at: formatISO(addHours(now, -0.08)),
      },
    ],
    lunch: [
      { childId: "coco", balance: 18.4 },
      { childId: "miles", balance: 3.12 },
    ],
    cloneEnabled: false,
    lastPollAt: formatISO(addHours(now, -0.1)),
    ingestDraft: "",
  };
}

export const DENTAL_SLOT_HINT = "next Wednesday 15:30";

export function dentalSlotIso(now = DEMO_NOW) {
  const week = startOfWeek(now, { weekStartsOn: 0 });
  const nextWed = addDays(week, 10);
  return {
    start: at(nextWed, 15, 30),
    end: at(nextWed, 16, 15),
    label: `${formatISO(nextWed, { representation: "date" })} · 3:30–4:15 pm`,
  };
}
