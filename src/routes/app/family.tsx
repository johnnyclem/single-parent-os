import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSpos } from "@/lib/spos/store";

export const Route = createFileRoute("/app/family")({ component: FamilyPage });

function FamilyPage() {
  const children = useSpos((s) => s.children);
  const parentName = useSpos((s) => s.parentName);
  const coparentName = useSpos((s) => s.coparentName);
  const medical = useSpos((s) => s.medical);
  const expenses = useSpos((s) => s.expenses);
  const addExpense = useSpos((s) => s.addExpense);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("25");

  const total = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[12px] font-medium tracking-[0.16em] text-faint uppercase">
          Family knowledge graph
        </p>
        <h1 className="mt-1 font-display text-4xl tracking-tight">What the house knows</h1>
        <p className="mt-2 max-w-xl text-sm text-muted">
          Persistent backup of people, medical notes, and the expense ledger.
          Rebuildable if a provider disappears.
        </p>
      </header>

      <section className="rounded-2xl bg-surface p-5 shadow-[var(--shadow-border)]">
        <h2 className="font-display text-xl tracking-tight">Household</h2>
        <div className="mt-6 overflow-x-auto">
          <svg
            viewBox="0 0 640 220"
            className="h-auto w-full min-w-[520px] text-fg"
            role="img"
            aria-label="Household graph"
          >
            <line x1="320" y1="48" x2="180" y2="150" stroke="currentColor" strokeOpacity="0.18" />
            <line x1="320" y1="48" x2="320" y2="150" stroke="currentColor" strokeOpacity="0.18" />
            <line x1="320" y1="48" x2="460" y2="150" stroke="currentColor" strokeOpacity="0.18" />
            <Node cx={320} cy={40} label={parentName} sub="custodial" />
            <Node cx={180} cy={168} label={children[0]?.short ?? "Coco"} sub="5th · Wiederstein" />
            <Node cx={320} cy={168} label={children[1]?.short ?? "Miles"} sub="2nd · Wiederstein" />
            <Node cx={460} cy={168} label={coparentName} sub="every other weekend" />
          </svg>
        </div>
      </section>

      <div className="grid gap-3 lg:grid-cols-2">
        <section className="rounded-2xl bg-surface p-5 shadow-[var(--shadow-border)]">
          <h2 className="font-display text-xl tracking-tight">Medical notes</h2>
          <ul className="mt-4 space-y-4">
            {medical.map((m) => (
              <li key={m.id}>
                <p className="text-[11px] tracking-wider text-faint uppercase">
                  {m.childId} · {m.kind}
                </p>
                <p className="mt-1 text-sm font-medium">{m.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">{m.detail}</p>
                <p className="mt-1 font-mono text-[11px] text-faint">{m.date}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl bg-surface p-5 shadow-[var(--shadow-border)]">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-xl tracking-tight">Expense ledger</h2>
            <p className="font-mono text-sm tabular-nums text-muted">${total.toFixed(0)}</p>
          </div>
          <form
            className="mt-4 flex flex-col gap-2 sm:flex-row"
            onSubmit={(e) => {
              e.preventDefault();
              const n = Number(amount);
              if (!title.trim() || !Number.isFinite(n) || n <= 0) return;
              addExpense({
                title: title.trim(),
                amount: n,
                category: "Manual",
                date: format(new Date(), "yyyy-MM-dd"),
              });
              setTitle("");
            }}
          >
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Receipt title"
              className="flex-1"
            />
            <Input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              inputMode="decimal"
              className="sm:w-24"
              aria-label="Amount"
            />
            <Button type="submit" size="sm">
              Add
            </Button>
          </form>
          <ul className="mt-4 space-y-2">
            {expenses.map((e) => (
              <li key={e.id} className="flex items-baseline justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p>{e.title}</p>
                  <p className="text-[11px] text-faint">
                    {e.category}
                    {e.childId ? ` · ${e.childId}` : ""} · {e.date}
                  </p>
                </div>
                <p className="font-mono tabular-nums">${e.amount.toFixed(2)}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function Node({
  cx,
  cy,
  label,
  sub,
}: {
  cx: number;
  cy: number;
  label: string;
  sub: string;
}) {
  return (
    <g>
      <rect x={cx - 78} y={cy - 28} width={156} height={56} rx={14} fill="#21211e" />
      <text
        x={cx}
        y={cy - 2}
        textAnchor="middle"
        fill="#eceae3"
        fontSize="13"
        fontFamily="IBM Plex Sans, sans-serif"
      >
        {label}
      </text>
      <text
        x={cx}
        y={cy + 16}
        textAnchor="middle"
        fill="#6a6962"
        fontSize="10"
        fontFamily="IBM Plex Sans, sans-serif"
      >
        {sub}
      </text>
    </g>
  );
}
