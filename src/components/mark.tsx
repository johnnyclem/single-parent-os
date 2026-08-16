import { cn } from "@/lib/utils";

export function Mark({ className }: { className?: string }) {
  return (
    <span
      className={cn("inline-flex items-center gap-2 font-sans tracking-tight", className)}
    >
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
        <path
          d="M3 13h18"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="12" cy="13" r="2.1" fill="currentColor" className="text-accent" />
      </svg>
      <span className="text-[15px] font-medium">spos</span>
    </span>
  );
}
