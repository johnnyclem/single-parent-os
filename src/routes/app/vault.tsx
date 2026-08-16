import { createFileRoute } from "@tanstack/react-router";
import { format, formatDistanceToNow, parseISO } from "date-fns";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useSpos } from "@/lib/spos/store";
import type { Credential } from "@/lib/spos/types";

export const Route = createFileRoute("/app/vault")({ component: VaultPage });

function VaultPage() {
  const credentials = useSpos((s) => s.credentials);
  const ledger = useSpos((s) => s.ledger);
  const rotateCredential = useSpos((s) => s.rotateCredential);
  const revokeCredential = useSpos((s) => s.revokeCredential);
  const resetDemo = useSpos((s) => s.resetDemo);

  function exportGraph() {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            exportedAt: new Date().toISOString(),
            ledger,
            credentials: credentials.map((c) => ({
              id: c.id,
              name: c.name,
              system: c.system,
              scope: c.scope,
              status: c.status,
              expiresAt: c.expiresAt,
            })),
          },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "spos-export.json";
    a.click();
    URL.revokeObjectURL(url);
    toast("Export ready", { description: "Knowledge graph + ledger downloaded." });
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[12px] font-medium tracking-[0.16em] text-faint uppercase">
            HyperVault
          </p>
          <h1 className="mt-1 font-display text-4xl tracking-tight">Secrets that expire</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">
            School credentials are never long-lived static passwords. Agents get
            ephemeral, scoped keys. You revoke anything, instantly.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportGraph}>
            Export graph
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              resetDemo();
              toast("Household reset");
            }}
          >
            Reset demo
          </Button>
        </div>
      </header>

      <section className="grid gap-3">
        {credentials.map((c) => (
          <CredentialRow
            key={c.id}
            cred={c}
            onRotate={() => {
              rotateCredential(c.id);
              toast("Rotated", { description: `${c.name} · new 8-hour token.` });
            }}
            onRevoke={() => {
              revokeCredential(c.id);
              toast("Revoked", { description: `${c.name} can no longer be used.` });
            }}
          />
        ))}
      </section>

      <section>
        <h2 className="font-display text-2xl tracking-tight">Immutable ledger</h2>
        <p className="mt-1 text-sm text-muted">
          Append-only. Each row hashes the previous. Parent-readable, exportable.
        </p>
        <ol className="mt-5 overflow-hidden rounded-2xl bg-surface shadow-[var(--shadow-border)]">
          {[...ledger].reverse().map((row) => (
            <li
              key={row.id}
              className="grid gap-1 border-b border-line px-4 py-3 last:border-0 sm:grid-cols-[7.5rem_1fr_auto]"
            >
              <p className="font-mono text-[11px] tabular-nums text-faint">
                {format(parseISO(row.at), "MM-dd HH:mm")}
              </p>
              <div>
                <p className="text-sm">
                  <span className="text-muted">{row.actor}</span>
                  <span className="text-faint"> · </span>
                  {row.action}
                </p>
                <p className="mt-0.5 text-xs text-muted">{row.target}</p>
                <p className="mt-0.5 text-xs text-faint">{row.why}</p>
              </div>
              <p className="font-mono text-[10px] text-faint">{row.hash}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function CredentialRow({
  cred,
  onRotate,
  onRevoke,
}: {
  cred: Credential;
  onRotate: () => void;
  onRevoke: () => void;
}) {
  const tone =
    cred.status === "revoked" ? "danger" : cred.status === "expiring" ? "warn" : "ok";
  return (
    <article className="flex flex-col gap-4 rounded-2xl bg-surface p-5 shadow-[var(--shadow-border)] sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-sm font-medium">{cred.name}</h2>
          <Badge tone={tone}>{cred.status}</Badge>
        </div>
        <p className="mt-1 text-xs text-muted">{cred.system}</p>
        <p className="mt-2 font-mono text-[11px] break-all text-faint">{cred.scope}</p>
        <p className="mt-2 text-xs text-faint">
          Expires {formatDistanceToNow(parseISO(cred.expiresAt), { addSuffix: true })} · last
          used {formatDistanceToNow(parseISO(cred.lastUsed), { addSuffix: true })}
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={onRotate}
          disabled={cred.status === "revoked"}
        >
          Rotate
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={onRevoke}
          disabled={cred.status === "revoked"}
        >
          Revoke
        </Button>
      </div>
    </article>
  );
}
