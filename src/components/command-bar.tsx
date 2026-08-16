import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ArrowUp, Mic } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { parseCommand } from "@/lib/spos/commands";
import { useSpos } from "@/lib/spos/store";

export function CommandBar() {
  const [value, setValue] = useState("");
  const navigate = useNavigate();
  const addFunds = useSpos((s) => s.addFunds);
  const runPoll = useSpos((s) => s.runPoll);
  const revokeCredential = useSpos((s) => s.revokeCredential);

  function submit(raw: string) {
    const intent = parseCommand(raw);
    switch (intent.kind) {
      case "voice.book":
        void navigate({ to: "/app/voice", search: { q: raw } });
        break;
      case "voice.attendance":
        void navigate({ to: "/app/voice", search: { q: raw, mode: "attendance" } });
        break;
      case "nav":
        void navigate({ to: intent.href as "/app" | "/app/schedule" | "/app/school" | "/app/vault" });
        break;
      case "lunch":
        addFunds(intent.child, 25);
        toast("Lunch reloaded", {
          description: `$${25} added for ${intent.child === "miles" ? "Miles" : "Coco"}.`,
        });
        break;
      case "poll":
        runPoll();
        toast("Portal poll complete", { description: "No new deltas since the last check." });
        break;
      case "revoke":
        revokeCredential(intent.target ?? "cred-skyward");
        toast("Credential revoked", { description: "The agent can no longer use that secret." });
        break;
      default:
        toast("I can act on that from Voice or Schedule", {
          description: "Try “Book Coco’s dental cleaning after 3pm next week.”",
        });
    }
    setValue("");
  }

  return (
    <form
      className="flex items-center gap-2 rounded-xl bg-raised p-1.5 shadow-[var(--shadow-border)]"
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) submit(value);
      }}
    >
      <Mic className="ml-2 size-4 shrink-0 text-faint" />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Book Coco’s dental, check Skyward, revoke a key…"
        className="h-10 min-w-0 flex-1 bg-transparent text-sm text-fg placeholder:text-faint focus:outline-none"
        aria-label="Command the agent"
      />
      <Button type="submit" size="icon" variant="accent" className="size-10 rounded-lg" disabled={!value.trim()}>
        <ArrowUp />
        <span className="sr-only">Send</span>
      </Button>
    </form>
  );
}
