import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { format, formatDistanceToNow, parseISO } from "date-fns";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/input";
import { useSpos } from "@/lib/spos/store";
import type { ChildId } from "@/lib/spos/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/app/school")({ component: SchoolPage });

function SchoolPage() {
  const grades = useSpos((s) => s.grades);
  const assignments = useSpos((s) => s.assignments);
  const messages = useSpos((s) => s.messages);
  const lunch = useSpos((s) => s.lunch);
  const lastPollAt = useSpos((s) => s.lastPollAt);
  const district = useSpos((s) => s.district);
  const portal = useSpos((s) => s.portal);
  const runPoll = useSpos((s) => s.runPoll);
  const markAssignment = useSpos((s) => s.markAssignment);
  const markMessageRead = useSpos((s) => s.markMessageRead);
  const addFunds = useSpos((s) => s.addFunds);
  const [draft, setDraft] = useState(
    "Ms. Okonkwo — the board is on the dining table. Coco will photograph it tonight and I’ll upload before first period Thursday. Thank you for the flag.",
  );
  const [polling, setPolling] = useState(false);

  async function poll() {
    setPolling(true);
    await new Promise((r) => setTimeout(r, 900));
    runPoll();
    setPolling(false);
    toast("Skyward poll complete", { description: "No new deltas." });
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12px] font-medium tracking-[0.16em] text-faint uppercase">
            School portal agent
          </p>
          <h1 className="mt-1 font-display text-4xl tracking-tight">Only the delta</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            {portal} · {district}. Persistent session. You do not log in for
            routine monitoring.
          </p>
        </div>
        <Button variant="outline" onClick={() => void poll()} disabled={polling}>
          {polling ? "Polling Skyward…" : "Run poll now"}
        </Button>
      </header>

      <p className="text-xs text-faint">
        Last poll {formatDistanceToNow(parseISO(lastPollAt), { addSuffix: true })}
      </p>

      <Tabs defaultValue="work">
        <TabsList>
          <TabsTrigger value="work">Work</TabsTrigger>
          <TabsTrigger value="grades">Grades</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="lunch">Lunch</TabsTrigger>
        </TabsList>

        <TabsContent value="work" className="mt-4 space-y-2">
          {assignments.map((a) => (
            <article
              key={a.id}
              className="flex flex-col gap-3 rounded-2xl bg-surface p-4 shadow-[var(--shadow-border)] sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-[11px] tracking-wider text-faint uppercase">
                  {a.childId} · {a.course}
                </p>
                <h2 className="mt-1 text-sm font-medium">{a.title}</h2>
                <p className="mt-1 font-mono text-xs tabular-nums text-muted">
                  Due {format(parseISO(a.due), "EEE d MMM")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusChip status={a.status} />
                {a.status !== "submitted" && (
                  <Button size="sm" variant="outline" onClick={() => markAssignment(a.id, "submitted")}>
                    Mark submitted
                  </Button>
                )}
              </div>
            </article>
          ))}
        </TabsContent>

        <TabsContent value="grades" className="mt-4">
          <div className="overflow-hidden rounded-2xl bg-surface shadow-[var(--shadow-border)]">
            <table className="w-full text-sm">
              <thead className="text-left text-[11px] tracking-wider text-faint uppercase">
                <tr className="border-b border-line">
                  <th className="px-4 py-3 font-medium">Student</th>
                  <th className="px-4 py-3 font-medium">Course</th>
                  <th className="px-4 py-3 font-medium">Letter</th>
                  <th className="px-4 py-3 font-medium">%</th>
                  <th className="px-4 py-3 font-medium">Trend</th>
                </tr>
              </thead>
              <tbody>
                {grades.map((g) => (
                  <tr key={g.childId + g.course} className="border-b border-line last:border-0">
                    <td className="px-4 py-3 capitalize">{g.childId}</td>
                    <td className="px-4 py-3">{g.course}</td>
                    <td className="px-4 py-3">{g.letter}</td>
                    <td className="px-4 py-3 tabular-nums">{g.percent}</td>
                    <td className={cn("px-4 py-3", g.trend === "down" && "text-danger", g.trend === "up" && "text-ok")}>
                      {g.trend}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="messages" className="mt-4 space-y-3">
          {messages.map((m) => (
            <article key={m.id} className="rounded-2xl bg-surface p-5 shadow-[var(--shadow-border)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] tracking-wider text-faint uppercase">
                  {m.childId} · {m.from}
                  {m.unread ? " · unread" : ""}
                </p>
                <p className="font-mono text-[11px] text-faint">
                  {format(parseISO(m.at), "EEE HH:mm")}
                </p>
              </div>
              <h2 className="mt-2 font-display text-xl tracking-tight">{m.subject}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{m.preview}</p>
              {m.id === "msg-okonkwo" && (
                <div className="mt-4">
                  <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} />
                  <div className="mt-2 flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        markMessageRead(m.id);
                        toast("Reply staged", {
                          description: "Not sent. Explicit grant required to post to Skyward.",
                        });
                      }}
                    >
                      Stage reply
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => markMessageRead(m.id)}>
                      Mark read
                    </Button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </TabsContent>

        <TabsContent value="lunch" className="mt-4 grid gap-3 sm:grid-cols-2">
          {lunch.map((l) => (
            <LunchCard
              key={l.childId}
              childId={l.childId}
              balance={l.balance}
              onAdd={() => {
                addFunds(l.childId, 25);
                toast("Reloaded $25", { description: "Logged as a school expense." });
              }}
            />
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function StatusChip({ status }: { status: "missing" | "upcoming" | "submitted" }) {
  const tone =
    status === "missing"
      ? "text-danger bg-danger/10"
      : status === "submitted"
        ? "text-ok bg-ok/10"
        : "text-muted bg-raised";
  return (
    <span className={cn("rounded-full px-2 py-0.5 text-[11px] uppercase", tone)}>
      {status}
    </span>
  );
}

function LunchCard({
  childId,
  balance,
  onAdd,
}: {
  childId: ChildId;
  balance: number;
  onAdd: () => void;
}) {
  const low = balance < 8;
  return (
    <article className="rounded-2xl bg-surface p-5 shadow-[var(--shadow-border)]">
      <p className="text-[11px] tracking-wider text-faint uppercase">{childId}</p>
      <p className={cn("mt-2 font-display text-4xl tabular-nums tracking-tight", low && "text-warn")}>
        ${balance.toFixed(2)}
      </p>
      <p className="mt-1 text-xs text-muted">
        {low ? "Two meals or fewer at current pricing." : "Healthy balance."}
      </p>
      <Button className="mt-4" size="sm" variant="outline" onClick={onAdd}>
        Add $25
      </Button>
    </article>
  );
}
