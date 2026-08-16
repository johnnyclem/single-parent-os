import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  addDays,
  format,
  isSameDay,
  parseISO,
  startOfWeek,
} from "date-fns";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { SeverityBadge } from "@/components/severity";
import { useSpos } from "@/lib/spos/store";
import type { CalEvent, EventKind } from "@/lib/spos/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/schedule")({ component: SchedulePage });

const KIND_LABEL: Record<EventKind, string> = {
  school: "School",
  sports: "Sports",
  medical: "Medical",
  work: "Work",
  custody: "Custody",
  personal: "Personal",
};

function SchedulePage() {
  const events = useSpos((s) => s.events);
  const conflicts = useSpos((s) => s.conflicts);
  const ingestDraft = useSpos((s) => s.ingestDraft);
  const setIngestDraft = useSpos((s) => s.setIngestDraft);
  const ingestCustody = useSpos((s) => s.ingestCustody);
  const resolveConflict = useSpos((s) => s.resolveConflict);
  const [selected, setSelected] = useState<string | null>(null);

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 0 });
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart],
  );

  const conflictedIds = useMemo(() => {
    const s = new Set<string>();
    for (const c of conflicts) {
      if (!c.resolved) c.eventIds.forEach((id) => s.add(id));
    }
    return s;
  }, [conflicts]);

  const selectedEvent = events.find((e) => e.id === selected);

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[12px] font-medium tracking-[0.16em] text-faint uppercase">
          Schedule & logistics
        </p>
        <h1 className="mt-1 font-display text-4xl tracking-tight">The real week</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          School, sport, medical, work, and the other house — conflict-aware.
          Paste decree language below to ingest more.
        </p>
      </header>

      <div className="grid gap-3 lg:grid-cols-[1.4fr_0.8fr]">
        <div className="overflow-x-auto rounded-2xl bg-surface p-3 shadow-[var(--shadow-border)]">
          <div className="grid min-w-[640px] grid-cols-7 gap-1">
            {days.map((d) => {
              const dayEvents = events
                .filter((e) => isSameDay(parseISO(e.start), d))
                .sort((a, b) => +parseISO(a.start) - +parseISO(b.start));
              const isToday = isSameDay(d, new Date());
              return (
                <div key={d.toISOString()} className="min-h-64">
                  <div className="px-1.5 pt-1 pb-2">
                    <p className="text-[10px] tracking-wider text-faint uppercase">
                      {format(d, "EEE")}
                    </p>
                    <p
                      className={cn(
                        "font-display text-xl tabular-nums",
                        isToday && "text-accent",
                      )}
                    >
                      {format(d, "d")}
                    </p>
                  </div>
                  <ul className="space-y-1">
                    {dayEvents.map((e) => (
                      <li key={e.id}>
                        <button
                          type="button"
                          onClick={() => setSelected(e.id)}
                          className={cn(
                            "w-full rounded-md px-1.5 py-1.5 text-left transition-colors",
                            selected === e.id ? "bg-raised" : "hover:bg-raised/60",
                            conflictedIds.has(e.id) && "ring-1 ring-danger/50",
                          )}
                        >
                          <p className="font-mono text-[10px] tabular-nums text-faint">
                            {format(parseISO(e.start), "HH:mm")}
                          </p>
                          <p className="text-[12px] leading-snug">{e.title}</p>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="space-y-3">
          <section className="rounded-2xl bg-surface p-5 shadow-[var(--shadow-border)]">
            <h2 className="font-display text-xl tracking-tight">Conflicts</h2>
            <ul className="mt-4 space-y-4">
              {conflicts.map((c) => (
                <li key={c.id} className="space-y-2">
                  <SeverityBadge severity={c.severity} />
                  <p className="text-sm leading-snug">{c.summary}</p>
                  <p className="text-xs leading-relaxed text-muted">{c.detail}</p>
                  {c.resolved ? (
                    <p className="text-xs text-ok">Resolved</p>
                  ) : (
                    <Button size="sm" variant="outline" onClick={() => resolveConflict(c.id)}>
                      Mark coordinated
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          </section>

          {selectedEvent && <EventCard event={selectedEvent} />}
        </aside>
      </div>

      <section className="rounded-2xl bg-surface p-5 shadow-[var(--shadow-border)]">
        <h2 className="font-display text-xl tracking-tight">Ingest custody language</h2>
        <p className="mt-1 text-sm text-muted">
          Natural language in, structured events out. Try the sample or paste your own.
        </p>
        <Textarea
          className="mt-4"
          value={ingestDraft}
          onChange={(e) => setIngestDraft(e.target.value)}
          placeholder="Alex has every other weekend starting Friday 6pm, return Sunday 5pm. Wednesday dinners 5:30–7:30."
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setIngestDraft(
                "Alex has every other weekend starting Friday 6pm, return Sunday 5pm. Wednesday dinners 5:30–7:30 at Alex's. Spring break alternates, even years to Jordan.",
              )
            }
          >
            Load sample
          </Button>
          <Button
            size="sm"
            onClick={() => {
              const r = ingestCustody(ingestDraft);
              toast(r.summary);
            }}
            disabled={!ingestDraft.trim()}
          >
            Structure and write
          </Button>
        </div>
      </section>
    </div>
  );
}

function EventCard({ event }: { event: CalEvent }) {
  return (
    <section className="rounded-2xl bg-surface p-5 shadow-[var(--shadow-border)]">
      <p className="text-[11px] tracking-wider text-faint uppercase">
        {KIND_LABEL[event.kind]}
        {event.childId ? ` · ${event.childId}` : ""}
      </p>
      <h3 className="mt-1 font-display text-xl tracking-tight">{event.title}</h3>
      <p className="mt-2 font-mono text-xs tabular-nums text-muted">
        {format(parseISO(event.start), "EEE d MMM · HH:mm")}
        {" – "}
        {format(parseISO(event.end), "HH:mm")}
      </p>
      {event.location && <p className="mt-2 text-sm text-muted">{event.location}</p>}
      <p className="mt-3 text-xs text-faint">Source · {event.source}</p>
      {event.notes && <p className="mt-3 text-sm leading-relaxed text-muted">{event.notes}</p>}
    </section>
  );
}
