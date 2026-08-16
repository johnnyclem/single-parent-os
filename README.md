# Single-Parent OS (SPOS)

The operational nervous system a single parent actually needs: one place that knows the real schedule, watches hostile school portals, books the appointments, and keeps an immutable record — under credentials the parent controls.

This repo is a working product demo of that system.

## What it is

Not another calendar. A permissioned agent runtime whose primary interface is **voice + proactive push**, with a HyperVault-style ephemeral credential store and an append-only ledger underneath.

**Product pillars**

1. **Schedule & logistics intelligence** — natural-language custody ingestion, conflict-aware week, iCal-class sources
2. **School portal agent** — Skyward / PowerSchool / Infinite Campus monitoring; only the delta surfaces
3. **Always-on cloud agent** — Monitor → Prioritize → Act / Escalate → Log
4. **Live voice agent** — outbound booking that confirms against the master calendar
5. **Voice clone** — optional, gated, disclosed, instantly revocable
6. **HyperVault** — short-lived scoped secrets + immutable audit + family knowledge graph export

## The demo household

Jordan Hale, post-divorce, Schertz–Cibolo–Universal City ISD.

- **Coco** (5th, Wiederstein) — science board missing, soccer tryouts vs Alex’s weekend, dental overdue
- **Miles** (2nd, Wiederstein) — lunch balance $3.12, speech therapy, inhaler on file
- **Alex** — Wednesday dinners + every other weekend

Open the command center and work the week.

## Stack

React 19 · TypeScript · Vite 8 · TanStack Start · Tailwind v4 · Zustand · Better Auth (Google / X)

```sh
npm install
npm run dev      # 0.0.0.0:8080
npm run build
npm run typecheck
```

## Notes

This is a high-fidelity demo. Portal sessions, telephony, and voice clone are simulated against a coherent family graph so the product can be evaluated without live district credentials or a carrier. The permission model, ledger, and agent graph are the real architecture.

If you want to go deeper next: the agent graph spec, the HyperVault permission model, the voice runtime, or the first vertical (Texas districts + pediatric scheduling).
