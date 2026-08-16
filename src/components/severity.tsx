import { Badge } from "@/components/ui/badge";
import type { Severity } from "@/lib/spos/types";

export function SeverityBadge({ severity }: { severity: Severity }) {
  const tone = severity === "critical" ? "danger" : severity === "watch" ? "warn" : "default";
  const label = severity === "critical" ? "Critical" : severity === "watch" ? "Watch" : "Info";
  return <Badge tone={tone}>{label}</Badge>;
}
