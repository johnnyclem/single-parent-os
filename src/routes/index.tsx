import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarRange,
  KeyRound,
  Mic,
  Radio,
  School,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Mark } from "@/components/mark";

export const Route = createFileRoute("/")({ component: Landing });

const PILLARS = [
  {
    icon: CalendarRange,
    title: "Schedule intelligence",
    body: "Natural-language custody becomes a conflict-aware calendar. School, sport, medical, work, and the other house — in one week.",
  },
  {
    icon: School,
    title: "School portal agent",
    body: "A persistent session against Skyward, PowerSchool, Infinite Campus. You see the delta. You never log in for routine monitoring.",
  },
  {
    icon: Radio,
    title: "Always-on cloud",
    body: "Not a phone that sleeps. Monitor → prioritize → act → log. Overnight portal updates and registration windows do not wait.",
  },
  {
    icon: Mic,
    title: "Live voice",
    body: "The agent sits on hold, books the chair against the master calendar, and writes the result back with a full transcript.",
  },
  {
    icon: ShieldCheck,
    title: "Delegated voice, gated",
    body: "Optional clone. Per-action consent, time-bound tokens, recording in the ledger, instant kill switch. Never the default.",
  },
  {
    icon: KeyRound,
    title: "HyperVault",
    body: "Ephemeral, rotatable secrets. An append-only ledger of every login, form, call, and write. Export and revoke, instantly.",
  },
];

function Landing() {
  return (
    <div className="min-h-dvh bg-bg text-fg">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Mark />
        <nav className="flex items-center gap-2">
          <Link
            to="/login"
            className="hidden h-11 items-center px-3 text-sm text-muted hover:text-fg sm:inline-flex"
          >
            Sign in
          </Link>
          <Button asChild>
            <Link to="/app">
              Open command center
              <ArrowRight />
            </Link>
          </Button>
        </nav>
      </header>

      <section className="mx-auto grid max-w-6xl items-end gap-10 px-5 pt-8 pb-16 lg:grid-cols-[1.1fr_0.9fr] lg:pt-16">
        <div className="stagger-in">
          <p className="text-[12px] font-medium tracking-[0.18em] text-accent uppercase">
            Single-Parent OS
          </p>
          <h1 className="mt-4 max-w-xl font-display text-5xl leading-[1.05] tracking-tight sm:text-6xl">
            One system that knows the real schedule.
          </h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-muted">
            School portals are adversarial. Appointment booking is phone tag.
            Custody lives in a PDF. SPOS is the permissioned agent runtime
            underneath — voice first, push when it matters, credentials you
            actually own.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/app">
                Enter the Hale household
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/app/voice">Book Coco’s cleaning</Link>
            </Button>
          </div>
          <p className="mt-5 text-xs text-faint">
            Live demo · Schertz-Cibolo-Universal City ISD · Skyward
          </p>
        </div>
        <figure className="overflow-hidden rounded-2xl shadow-[var(--shadow-border),var(--shadow-raise)]">
          <img
            src="/og.jpg"
            alt="Morning table: two lunchboxes, a permission slip, coffee, keys."
            className="aspect-16/10 w-full object-cover"
            crossOrigin="anonymous"
          />
        </figure>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <p className="text-[12px] font-medium tracking-[0.18em] text-faint uppercase">
            Product pillars
          </p>
          <h2 className="mt-3 max-w-xl font-display text-3xl tracking-tight">
            Not another calendar. An ops layer.
          </h2>
          <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map((p) => {
              const Icon = p.icon;
              return (
                <li
                  key={p.title}
                  className="rounded-2xl bg-surface p-5 shadow-[var(--shadow-border)]"
                >
                  <Icon className="size-4 text-accent" />
                  <h3 className="mt-4 font-display text-xl tracking-tight">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{p.body}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-2">
          <div>
            <p className="text-[12px] font-medium tracking-[0.18em] text-faint uppercase">
              This week, in the demo
            </p>
            <h2 className="mt-3 font-display text-3xl tracking-tight">
              Coco’s board is missing. Miles is almost out of lunch. Saturday
              tryouts fall on Alex’s weekend.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              The command center is seeded with a post-divorce household in
              Schertz. Open it. Resolve a conflict. Sit on hold with the dentist.
              Rotate a Skyward token. Every action hits the ledger.
            </p>
          </div>
          <ol className="space-y-3">
            {[
              "Coco · science project due Thursday · portal empty",
              "Saturday tryouts ∩ Alex weekend · exception needed",
              "Miles lunch $3.12 · two meals left",
              "Coco dental · four months overdue",
              "Picture-day slip · e-sign sitting in Skyward",
            ].map((line, i) => (
              <li
                key={line}
                className="flex gap-4 rounded-xl bg-surface px-4 py-3.5 shadow-[var(--shadow-border)]"
              >
                <span className="font-mono text-xs tabular-nums text-faint">
                  0{i + 1}
                </span>
                <span className="text-sm">{line}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between">
          <Mark />
          <p className="text-xs text-faint">
            Demo runtime · no live district credentials · parent-controlled export
          </p>
        </div>
      </footer>
    </div>
  );
}
