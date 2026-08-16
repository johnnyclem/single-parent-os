export type CommandIntent =
  | { kind: "voice.book"; subject: "dental"; child: "coco" | "miles"; raw: string }
  | { kind: "voice.attendance"; child: "coco" | "miles"; raw: string }
  | { kind: "nav"; href: string; raw: string }
  | { kind: "lunch"; child: "coco" | "miles"; raw: string }
  | { kind: "poll"; raw: string }
  | { kind: "revoke"; target?: string; raw: string }
  | { kind: "unknown"; raw: string };

function childOf(text: string): "coco" | "miles" {
  return text.includes("miles") ? "miles" : "coco";
}

export function parseCommand(raw: string): CommandIntent {
  const t = raw.trim().toLowerCase();
  if (!t) return { kind: "unknown", raw };

  if (
    t.includes("book") &&
    (t.includes("dental") || t.includes("dentist") || t.includes("cleaning") || t.includes("teeth"))
  ) {
    return { kind: "voice.book", subject: "dental", child: childOf(t), raw };
  }
  if (t.includes("attendance") || t.includes("absent") || (t.includes("call") && t.includes("school"))) {
    return { kind: "voice.attendance", child: childOf(t), raw };
  }
  if (t.includes("lunch") || t.includes("cafeteria")) {
    return { kind: "lunch", child: childOf(t), raw };
  }
  if (t.includes("poll") || t.includes("check skyward") || t.includes("check the portal")) {
    return { kind: "poll", raw };
  }
  if (t.includes("revoke") || t.includes("kill switch") || t.includes("revoke skyward")) {
    return { kind: "revoke", target: t.includes("skyward") ? "cred-skyward" : undefined, raw };
  }
  if (t.includes("schedule") || t.includes("calendar") || t.includes("conflict")) {
    return { kind: "nav", href: "/app/schedule", raw };
  }
  if (t.includes("grade") || t.includes("assignment") || t.includes("portal") || t.includes("school")) {
    return { kind: "nav", href: "/app/school", raw };
  }
  if (t.includes("vault") || t.includes("ledger") || t.includes("credential")) {
    return { kind: "nav", href: "/app/vault", raw };
  }
  if (t.includes("due this week") || t.includes("what needs") || t.includes("attention")) {
    return { kind: "nav", href: "/app", raw };
  }
  return { kind: "unknown", raw };
}
