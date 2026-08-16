import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Phone, PhoneOff, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { dentalSlotIso } from "@/lib/spos/seed";
import { useSpos } from "@/lib/spos/store";
import { cn } from "@/lib/utils";

type VoiceSearch = { q?: string; mode?: "attendance" | "book" };

export const Route = createFileRoute("/app/voice")({
  validateSearch: (s: Record<string, unknown>): VoiceSearch => ({
    q: typeof s.q === "string" ? s.q : undefined,
    mode: s.mode === "attendance" ? "attendance" : undefined,
  }),
  component: VoicePage,
});

const DENTAL_SCRIPT = [
  { delay: 700, status: "dialing" as const, speaker: "system" as const, text: "Dialing Schertz Pediatric Dentistry · main desk" },
  { delay: 1600, status: "hold" as const, speaker: "system" as const, text: "Connected. Hold queue · estimated 40 seconds" },
  { delay: 2800, status: "live" as const, speaker: "human" as const, text: "Schertz Pediatric, this is Dana, how can I help?" },
  {
    delay: 4000,
    status: "live" as const,
    speaker: "agent" as const,
    text: "Hi Dana — this is Jordan Hale’s assistant calling with permission to schedule. I need a recare cleaning for Coco Hale, date of birth November 4, 2015. First available afternoon after 3pm next week.",
  },
  {
    delay: 6200,
    status: "live" as const,
    speaker: "human" as const,
    text: "Let me look… I have Wednesday at 3:30 with Dr. Ruiz, or Friday at 4:10.",
  },
  {
    delay: 7800,
    status: "live" as const,
    speaker: "agent" as const,
    text: "Wednesday 3:30 works. Confirming against the master calendar — no conflict. Please book Coco Hale, guardian Jordan Hale, member ID on file.",
  },
  {
    delay: 9600,
    status: "live" as const,
    speaker: "human" as const,
    text: "You’re set. We’ll send the reminder to the number on file. Anything else?",
  },
  {
    delay: 11000,
    status: "live" as const,
    speaker: "agent" as const,
    text: "That’s all. Thank you, Dana.",
  },
];

const ATTENDANCE_SCRIPT = [
  { delay: 600, status: "dialing" as const, speaker: "system" as const, text: "Dialing Wiederstein attendance line" },
  { delay: 1500, status: "live" as const, speaker: "system" as const, text: "Line open · automated attendant" },
  {
    delay: 2400,
    status: "live" as const,
    speaker: "agent" as const,
    text: "This is a pre-authorized message for Jordan Hale. Reporting a planned absence for Coco Hale, fifth grade, Ms. Okonkwo, for tomorrow. Reason: medical appointment. Callback 210-555-0144.",
  },
  { delay: 4200, status: "live" as const, speaker: "system" as const, text: "Attendance recorded. Confirmation 4F19." },
];

function VoicePage() {
  const search = Route.useSearch();
  const cloneEnabled = useSpos((s) => s.cloneEnabled);
  const setCloneEnabled = useSpos((s) => s.setCloneEnabled);
  const startCall = useSpos((s) => s.startCall);
  const appendTranscript = useSpos((s) => s.appendTranscript);
  const setCallStatus = useSpos((s) => s.setCallStatus);
  const completeDentalBooking = useSpos((s) => s.completeDentalBooking);
  const calls = useSpos((s) => s.calls);
  const [callId, setCallId] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const timers = useRef<number[]>([]);
  const slot = useMemo(() => dentalSlotIso(), []);
  const mode: "book" | "attendance" = search.mode === "attendance" ? "attendance" : "book";

  useEffect(() => {
    return () => {
      timers.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  function stopTimers() {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }

  function placeCall() {
    if (running) return;
    const useClone = mode === "attendance" && cloneEnabled;
    const to =
      mode === "attendance" ? "Wiederstein attendance" : "Schertz Pediatric Dentistry";
    const purpose =
      mode === "attendance"
        ? "Report planned absence · Coco"
        : search.q ?? "Book Coco dental cleaning · first afternoon after 3pm next week";
    const id = startCall(purpose, to, useClone);
    setCallId(id);
    setRunning(true);
    const script = mode === "attendance" ? ATTENDANCE_SCRIPT : DENTAL_SCRIPT;

    script.forEach((line) => {
      const t = window.setTimeout(() => {
        setCallStatus(id, line.status);
        appendTranscript(id, line.speaker, line.text);
      }, line.delay);
      timers.current.push(t);
    });

    const doneAt = script[script.length - 1].delay + 900;
    const t = window.setTimeout(() => {
      if (mode === "book") {
        completeDentalBooking(id);
        toast("Cleaning booked", { description: slot.label });
      } else {
        setCallStatus(id, "complete");
        toast("Absence filed", { description: "Confirmation 4F19 written to the ledger." });
      }
      setRunning(false);
    }, doneAt);
    timers.current.push(t);
  }

  function hangup() {
    stopTimers();
    if (callId) setCallStatus(callId, "complete");
    setRunning(false);
  }

  const active = calls.find((c) => c.id === callId) ?? calls[0];

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[12px] font-medium tracking-[0.16em] text-faint uppercase">
          Live voice runtime
        </p>
        <h1 className="mt-1 font-display text-4xl tracking-tight">The hold music, handled</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          The agent only books against the master calendar. It never invents
          availability. Full recording and transcript go to the ledger.
        </p>
      </header>

      {search.q && (
        <p className="rounded-xl bg-raised px-4 py-3 text-sm text-muted">
          Intent · <span className="text-fg">{search.q}</span>
        </p>
      )}

      <div className="grid gap-3 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-2xl bg-surface p-5 shadow-[var(--shadow-border)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] tracking-wider text-faint uppercase">
                {mode === "attendance" ? "Attendance line" : "Outbound booking"}
              </p>
              <h2 className="mt-1 font-display text-2xl tracking-tight">
                {mode === "attendance" ? "Wiederstein attendance" : "Schertz Pediatric Dentistry"}
              </h2>
              {mode === "book" && (
                <p className="mt-2 text-sm text-muted">
                  First open afternoon after 3pm next week · {slot.label}
                </p>
              )}
            </div>
            <StatusDot status={active?.status ?? "idle"} />
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <Button onClick={placeCall} disabled={running}>
              <Phone />
              Place the call
            </Button>
            <Button variant="outline" onClick={hangup} disabled={!running}>
              <PhoneOff />
              Hang up
            </Button>
          </div>

          <ol className="mt-6 max-h-80 space-y-3 overflow-y-auto">
            {(active?.transcript ?? []).map((line, i) => (
              <li key={i} className="flex gap-3">
                <span
                  className={cn(
                    "mt-0.5 w-14 shrink-0 font-mono text-[10px] tracking-wider uppercase",
                    line.speaker === "agent"
                      ? "text-accent"
                      : line.speaker === "human"
                        ? "text-fg"
                        : "text-faint",
                  )}
                >
                  {line.speaker}
                </span>
                <p className="text-sm leading-relaxed text-muted">{line.text}</p>
              </li>
            ))}
            {!active && (
              <li className="text-sm text-faint">No live session. Place a call to watch the runtime.</li>
            )}
          </ol>
        </section>

        <aside className="space-y-3">
          <section className="rounded-2xl bg-surface p-5 shadow-[var(--shadow-border)]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl tracking-tight">Voice clone</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  Opt-in. Narrow scopes. Disclosure on every connect. Kill switch
                  is immediate.
                </p>
              </div>
              <Switch
                checked={cloneEnabled}
                onCheckedChange={setCloneEnabled}
                aria-label="Enable voice clone"
              />
            </div>
            {cloneEnabled && (
              <div className="mt-4 flex gap-2 rounded-lg bg-raised p-3 text-xs leading-relaxed text-muted">
                <ShieldAlert className="mt-0.5 size-4 shrink-0 text-warn" />
                Clone is armed. Attendance-line calls may use it. Third-party
                booking still uses the live agent voice plus a spoken disclosure.
              </div>
            )}
          </section>

          <section className="rounded-2xl bg-surface p-5 shadow-[var(--shadow-border)]">
            <h2 className="font-display text-xl tracking-tight">Guardrails</h2>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li>Never invents a slot that is not on the master calendar.</li>
              <li>Every call is recorded and hashed into the ledger.</li>
              <li>Clone is off by default and per-action.</li>
              <li>Revoke from Vault at any time.</li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}

function StatusDot({ status }: { status: string }) {
  const label =
    status === "live"
      ? "Live"
      : status === "hold"
        ? "Hold"
        : status === "dialing"
          ? "Dialing"
          : status === "complete"
            ? "Complete"
            : "Idle";
  return (
    <span className="inline-flex items-center gap-2 text-xs text-muted">
      <span
        className={cn(
          "size-2 rounded-full",
          status === "live" || status === "dialing" || status === "hold"
            ? "bg-ok animate-pulse"
            : "bg-faint",
        )}
      />
      {label}
    </span>
  );
}
