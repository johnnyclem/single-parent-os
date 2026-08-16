import { create } from "zustand";
import { formatISO } from "date-fns";
import { hashChain, uid } from "@/lib/utils";
import { buildSeed, dentalSlotIso } from "./seed";
import type {
  AgentPulse,
  Attention,
  CalEvent,
  ChildId,
  Credential,
  Expense,
  FamilyState,
  LedgerEntry,
  VoiceCall,
} from "./types";

type SposStore = FamilyState & {
  resolveAttention: (id: string) => void;
  resolveConflict: (id: string) => void;
  markAssignment: (id: string, status: "submitted" | "missing") => void;
  markMessageRead: (id: string) => void;
  addFunds: (childId: ChildId, amount: number) => void;
  rotateCredential: (id: string) => void;
  revokeCredential: (id: string) => void;
  appendLedger: (entry: Omit<LedgerEntry, "id" | "hash" | "prev" | "at"> & { at?: string }) => void;
  pulse: (p: Omit<AgentPulse, "at"> & { at?: string }) => void;
  runPoll: () => void;
  setIngestDraft: (v: string) => void;
  ingestCustody: (text: string) => { added: number; summary: string };
  addExpense: (e: Omit<Expense, "id">) => void;
  setCloneEnabled: (v: boolean) => void;
  startCall: (purpose: string, to: string, clone: boolean) => string;
  appendTranscript: (callId: string, speaker: VoiceCall["transcript"][0]["speaker"], text: string) => void;
  setCallStatus: (callId: string, status: VoiceCall["status"]) => void;
  completeDentalBooking: (callId: string) => CalEvent | null;
  addEvent: (e: Omit<CalEvent, "id">) => string;
  resetDemo: () => void;
};

function appendHash(
  ledger: LedgerEntry[],
  partial: Omit<LedgerEntry, "id" | "hash" | "prev" | "at"> & { at?: string },
): LedgerEntry {
  const prev = ledger[ledger.length - 1]?.hash ?? "hv_genesis";
  const at = partial.at ?? formatISO(new Date());
  const id = uid("led");
  const hash = hashChain(prev, `${at}|${partial.actor}|${partial.action}|${partial.target}`);
  return { ...partial, id, at, hash, prev };
}

export const useSpos = create<SposStore>()((set) => ({
  ...buildSeed(),

  resolveAttention: (id) =>
    set((s) => ({
      attention: s.attention.map((a) => (a.id === id ? { ...a, resolved: true } : a)),
    })),

  resolveConflict: (id) =>
    set((s) => {
      const led = [
        ...s.ledger,
        appendHash(s.ledger, {
          actor: "parent",
          action: "conflict.resolve",
          target: id,
          why: "Parent accepted the proposed coordination",
        }),
      ];
      return {
        conflicts: s.conflicts.map((c) => (c.id === id ? { ...c, resolved: true } : c)),
        attention: s.attention.map((a) =>
          a.id === "att-tryouts" && id === "cf-sat" ? { ...a, resolved: true } : a,
        ),
        ledger: led,
      };
    }),

  markAssignment: (id, status) =>
    set((s) => {
      const led = [
        ...s.ledger,
        appendHash(s.ledger, {
          actor: "school.agent",
          action: status === "submitted" ? "assignment.mark_submitted" : "assignment.reopen",
          target: id,
          why: "Parent confirmed local status against the portal delta",
        }),
      ];
      return {
        assignments: s.assignments.map((a) => (a.id === id ? { ...a, status } : a)),
        attention: s.attention.map((a) =>
          a.id === "att-science" && id === "as-science" && status === "submitted"
            ? { ...a, resolved: true }
            : a,
        ),
        ledger: led,
      };
    }),

  markMessageRead: (id) =>
    set((s) => ({
      messages: s.messages.map((m) => (m.id === id ? { ...m, unread: false } : m)),
    })),

  addFunds: (childId, amount) =>
    set((s) => {
      const led = [
        ...s.ledger,
        appendHash(s.ledger, {
          actor: "parent",
          action: "lunch.reload",
          target: childId,
          why: `Manual reload $${amount.toFixed(2)}`,
        }),
      ];
      return {
        lunch: s.lunch.map((l) =>
          l.childId === childId ? { ...l, balance: Math.round((l.balance + amount) * 100) / 100 } : l,
        ),
        attention: s.attention.map((a) =>
          a.id === "att-lunch" && childId === "miles" ? { ...a, resolved: true } : a,
        ),
        expenses: [
          {
            id: uid("ex"),
            title: `Lunch reload · ${childId === "miles" ? "Miles" : "Coco"}`,
            amount,
            category: "School",
            date: formatISO(new Date(), { representation: "date" }),
            childId,
          },
          ...s.expenses,
        ],
        ledger: led,
      };
    }),

  rotateCredential: (id) =>
    set((s) => {
      const now = new Date();
      const led = [
        ...s.ledger,
        appendHash(s.ledger, {
          actor: "hypervault",
          action: "credential.rotate",
          target: id,
          why: "Ephemeral key rotated; previous token revoked",
        }),
      ];
      return {
        credentials: s.credentials.map((c) =>
          c.id === id
            ? {
                ...c,
                issuedAt: formatISO(now),
                expiresAt: formatISO(new Date(now.getTime() + 8 * 3600_000)),
                status: "active" as const,
                lastUsed: formatISO(now),
              }
            : c,
        ),
        ledger: led,
      };
    }),

  revokeCredential: (id) =>
    set((s) => {
      const led = [
        ...s.ledger,
        appendHash(s.ledger, {
          actor: "parent",
          action: "credential.revoke",
          target: id,
          why: "Immediate kill switch",
        }),
      ];
      return {
        credentials: s.credentials.map((c) =>
          c.id === id ? { ...c, status: "revoked" as const } : c,
        ),
        ledger: led,
      };
    }),

  appendLedger: (entry) => set((s) => ({ ledger: [...s.ledger, appendHash(s.ledger, entry)] })),

  pulse: (p) =>
    set((s) => ({
      pulses: [{ ...p, at: p.at ?? formatISO(new Date()) }, ...s.pulses].slice(0, 12),
    })),

  runPoll: () =>
    set((s) => {
      const now = formatISO(new Date());
      const led = [
        ...s.ledger,
        appendHash(s.ledger, {
          actor: "school.monitor",
          action: "poll.complete",
          target: "Skyward",
          why: "On-demand poll · no new deltas",
        }),
      ];
      return {
        lastPollAt: now,
        ledger: led,
        pulses: [
          { phase: "monitor" as const, label: "On-demand Skyward poll · clean", at: now },
          ...s.pulses,
        ].slice(0, 12),
      };
    }),

  setIngestDraft: (v) => set({ ingestDraft: v }),

  ingestCustody: (text) => {
    const t = text.trim();
    if (!t) return { added: 0, summary: "Nothing to ingest." };
    const now = new Date();
    const added: CalEvent[] = [];
    const lower = t.toLowerCase();
    if (lower.includes("every other weekend") || lower.includes("eow")) {
      added.push({
        id: uid("ev"),
        title: "Alex weekend (ingested)",
        start: formatISO(new Date(now.getTime() + 5 * 86400_000)),
        end: formatISO(new Date(now.getTime() + 7 * 86400_000)),
        kind: "custody",
        source: "Ingested · natural language",
        notes: t.slice(0, 240),
      });
    }
    if (lower.includes("wednesday")) {
      added.push({
        id: uid("ev"),
        title: "Wednesday dinner · Alex (ingested)",
        start: formatISO(new Date(now.getTime() + 3 * 86400_000)),
        end: formatISO(new Date(now.getTime() + 3 * 86400_000 + 2 * 3600_000)),
        kind: "custody",
        source: "Ingested · natural language",
        notes: t.slice(0, 240),
      });
    }
    if (added.length === 0) {
      added.push({
        id: uid("ev"),
        title: "Custody note",
        start: formatISO(now),
        end: formatISO(new Date(now.getTime() + 30 * 60_000)),
        kind: "custody",
        source: "Ingested · natural language",
        notes: t.slice(0, 400),
      });
    }
    set((s) => {
      const led = [
        ...s.ledger,
        appendHash(s.ledger, {
          actor: "calendar",
          action: "ingest.decree",
          target: `${added.length} events`,
          why: t.slice(0, 180),
        }),
      ];
      return {
        events: [...s.events, ...added],
        ingestDraft: "",
        ledger: led,
        pulses: [
          {
            phase: "act" as const,
            label: `Ingested ${added.length} custody event${added.length === 1 ? "" : "s"}`,
            at: formatISO(now),
          },
          ...s.pulses,
        ].slice(0, 12),
      };
    });
    return {
      added: added.length,
      summary: `Wrote ${added.length} structured event${added.length === 1 ? "" : "s"} and logged the ingest.`,
    };
  },

  addExpense: (e) => set((s) => ({ expenses: [{ ...e, id: uid("ex") }, ...s.expenses] })),

  setCloneEnabled: (v) =>
    set((s) => {
      const led = [
        ...s.ledger,
        appendHash(s.ledger, {
          actor: "parent",
          action: v ? "clone.enable" : "clone.disable",
          target: "voice.clone",
          why: v ? "Opt-in · gated, per-action consent still required" : "Kill switch",
        }),
      ];
      return { cloneEnabled: v, ledger: led };
    }),

  startCall: (purpose, to, clone) => {
    const id = uid("call");
    const call: VoiceCall = {
      id,
      to,
      purpose,
      status: "dialing",
      startedAt: formatISO(new Date()),
      transcript: [
        {
          speaker: "system",
          text: clone
            ? "Clone session · disclosure will play at connect. Recording on."
            : "Live agent · recording and transcript on. No clone.",
          at: formatISO(new Date()),
        },
      ],
      disclosure: true,
      cloneUsed: clone,
    };
    set((s) => ({ calls: [call, ...s.calls] }));
    return id;
  },

  appendTranscript: (callId, speaker, text) =>
    set((s) => ({
      calls: s.calls.map((c) =>
        c.id === callId
          ? {
              ...c,
              transcript: [...c.transcript, { speaker, text, at: formatISO(new Date()) }],
            }
          : c,
      ),
    })),

  setCallStatus: (callId, status) =>
    set((s) => ({
      calls: s.calls.map((c) =>
        c.id === callId
          ? {
              ...c,
              status,
              endedAt: status === "complete" ? formatISO(new Date()) : c.endedAt,
            }
          : c,
      ),
    })),

  completeDentalBooking: (callId) => {
    const slot = dentalSlotIso();
    const ev: CalEvent = {
      id: uid("ev"),
      title: "Dental cleaning · Coco",
      childId: "coco",
      start: slot.start,
      end: slot.end,
      kind: "medical",
      location: "Schertz Pediatric Dentistry",
      source: "Voice agent",
    };
    set((s) => {
      const led = [
        ...s.ledger,
        appendHash(s.ledger, {
          actor: "voice.runtime",
          action: "appointment.book",
          target: ev.title,
          why: `Booked ${slot.label} after calendar confirm · call ${callId}`,
        }),
      ];
      return {
        events: [...s.events, ev],
        calls: s.calls.map((c) =>
          c.id === callId
            ? { ...c, bookedSlot: slot.label, status: "complete" as const, endedAt: formatISO(new Date()) }
            : c,
        ),
        attention: s.attention.map((a) => (a.id === "att-dental" ? { ...a, resolved: true } : a)),
        ledger: led,
        pulses: [
          { phase: "act" as const, label: `Booked Coco dental · ${slot.label}`, at: formatISO(new Date()) },
          { phase: "log" as const, label: "Ledger + calendar written", at: formatISO(new Date()) },
          ...s.pulses,
        ].slice(0, 12),
      };
    });
    return ev;
  },

  addEvent: (e) => {
    const id = uid("ev");
    set((s) => ({ events: [...s.events, { ...e, id }] }));
    return id;
  },

  resetDemo: () => set({ ...buildSeed() }),
}));

export function openAttention(list: Attention[]) {
  return list.filter((a) => !a.resolved);
}

export function activeCredentials(list: Credential[]) {
  return list.filter((c) => c.status !== "revoked");
}
