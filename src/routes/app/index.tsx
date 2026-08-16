import { createFileRoute, Link } from "@tanstack/react-router";
import { format, formatDistanceToNow } from "date-fns";
import { ArrowRight, Check, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SeverityBadge } from "@/components/severity";
import { useSpos } from "@/lib/spos/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/")({ component: CommandCenter });

function CommandCenter() {
  const attention = useSpos((s) => s.attention);
  const pulses = useSpos((s) => s.pulses);
  const parentName = useSpos((s) => s.parentName);
  const children = useSpos((s) => s.children);
  const lastPollAt = useSpos((s) => s.lastPollAt);
  const allConflicts = useSpos((s) => s.conflicts);
  const resolveAttention = useSpos((s) => s.resolveAttention);
  const open = attention.filter((a) => !a.resolved);
  const done = attention.filter((a) => a.resolved);
  const conflicts = allConflicts.filter((c) => !c.resolved);

  return (
    <div className="stagger-in space-y-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12px] font-medium tracking-[0.16em] text-faint uppercase">
            This week · {parentName}
          </p>
          <h1 className="mt-1 font-display text-4xl tracking-tight">
            {open.length === 0 ? "Quiet. For now." : `${open.length} need you`}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            {children.map((c) => c.short).join(" and ")} · Wiederstein · SCUC.
            Last Skyward poll{" "}
            <span className="tabular-nums">
              {formatDistanceToNow(new Date(lastPollAt), { addSuffix: true })}
            </span>
            .
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-faint">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-ok opacity-40" />
            <span className="relative inline-flex size-2 rounded-full bg-ok" />
          </span>
          Cloud agent up
        </div>
      </header>

      <section className="grid gap-3">
        {open.map((item) => (
          <article
            key={item.id}
            className="rounded-2xl bg-surface p-5 shadow-[var(--shadow-border)]"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <SeverityBadge severity={item.severity} />
                  {item.childId && (
                    <span className="text-[11px] tracking-wide text-faint uppercase">
                      {item.childId}
                    </span>
                  )}
                </div>
                <h2 className="mt-3 font-display text-2xl tracking-tight">{item.title}</h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                  {item.body}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button asChild size="sm" variant="outline">
                  <Link to={item.href}>
                    {item.action ?? "Open"}
                    <ArrowRight />
                  </Link>
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => resolveAttention(item.id)}
                >
                  <Check />
                  Done
                </Button>
              </div>
            </div>
          </article>
        ))}
        {open.length === 0 && (
          <div className="rounded-2xl bg-surface px-5 py-10 text-center shadow-[var(--shadow-border)]">
            <p className="font-display text-2xl">Inbox is clear.</p>
            <p className="mt-2 text-sm text-muted">
              The monitor is still watching Skyward and the calendar.
            </p>
          </div>
        )}
      </section>

      <div className="grid gap-3 lg:grid-cols-5">
        <section className="rounded-2xl bg-surface p-5 shadow-[var(--shadow-border)] lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl tracking-tight">Agent graph</h2>
            <Radio className="size-4 text-accent" />
          </div>
          <p className="mt-1 text-xs text-faint">Monitor → Prioritize → Act → Log</p>
          <ol className="mt-5 space-y-3">
            {pulses.slice(0, 6).map((p) => (
              <li key={p.at + p.label} className="flex items-start gap-3">
                <span
                  className={cn(
                    "mt-0.5 font-mono text-[10px] tracking-wider uppercase",
                    p.phase === "act"
                      ? "text-accent"
                      : p.phase === "prioritize"
                        ? "text-warn"
                        : "text-faint",
                  )}
                >
                  {p.phase}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm">{p.label}</p>
                  <p className="text-[11px] text-faint tabular-nums">
                    {format(new Date(p.at), "EEE HH:mm")}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-2xl bg-surface p-5 shadow-[var(--shadow-border)] lg:col-span-2">
          <h2 className="font-display text-xl tracking-tight">Open conflicts</h2>
          <ul className="mt-4 space-y-3">
            {conflicts.length === 0 && (
              <li className="text-sm text-muted">None. Calendar is coherent.</li>
            )}
            {conflicts.map((c) => (
              <li key={c.id}>
                <Link to="/app/schedule" className="block">
                  <SeverityBadge severity={c.severity} />
                  <p className="mt-2 text-sm leading-snug">{c.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
          {done.length > 0 && (
            <p className="mt-6 text-xs text-faint">
              {done.length} cleared this session
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
