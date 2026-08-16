import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  CalendarDays,
  Home,
  KeyRound,
  Mic,
  School,
  Share2,
} from "lucide-react";
import { SignedIn, SignedOut, UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { useSpos } from "@/lib/spos/store";
import { cn } from "@/lib/utils";
import { CommandBar } from "./command-bar";
import { Mark } from "./mark";

const NAV: {
  to: "/app" | "/app/schedule" | "/app/school" | "/app/voice" | "/app/vault" | "/app/family";
  label: string;
  icon: typeof Home;
  exact?: boolean;
}[] = [
  { to: "/app", label: "Home", icon: Home, exact: true },
  { to: "/app/schedule", label: "Schedule", icon: CalendarDays },
  { to: "/app/school", label: "School", icon: School },
  { to: "/app/voice", label: "Voice", icon: Mic },
  { to: "/app/vault", label: "Vault", icon: KeyRound },
  { to: "/app/family", label: "Family", icon: Share2 },
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const attention = useSpos((s) => s.attention);
  const openCount = attention.filter((a) => !a.resolved).length;
  const { user, isPending } = useCurrentUserState();

  return (
    <div className="min-h-dvh bg-bg text-fg">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-56 flex-col border-r border-line bg-bg px-3 py-5 md:flex">
        <Link to="/" className="px-2 text-fg">
          <Mark />
        </Link>
        <p className="mt-6 px-2 text-[11px] font-medium tracking-wider text-faint uppercase">
          Command
        </p>
        <nav className="mt-2 flex flex-1 flex-col gap-0.5">
          {NAV.map((item) => {
            const active = item.exact
              ? pathname === item.to
              : pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex h-11 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors duration-150",
                  active ? "bg-raised text-fg" : "text-muted hover:bg-raised/60 hover:text-fg",
                )}
              >
                <Icon className="size-4" />
                {item.label}
                {item.to === "/app" && openCount > 0 && (
                  <span className="ml-auto tabular-nums text-[11px] text-danger">
                    {openCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto space-y-2 px-1">
          <p className="text-[11px] leading-relaxed text-faint">
            Hale household · SCUC ISD
          </p>
          <AuthChip pending={isPending} name={user?.displayName} />
        </div>
      </aside>

      <div className="md:pl-56">
        <header className="sticky top-0 z-10 border-b border-line bg-bg/85 px-4 py-3 backdrop-blur-md">
          <div className="mx-auto flex max-w-5xl items-center gap-3">
            <Link to="/" className="text-fg md:hidden">
              <Mark />
            </Link>
            <div className="min-w-0 flex-1">
              <CommandBar />
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 pt-6 pb-28 md:pb-12">{children}</main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/95 px-1 pt-1 pb-[max(0.4rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden">
        <ul className="grid grid-cols-6">
          {NAV.map((item) => {
            const active = item.exact
              ? pathname === item.to
              : pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={cn(
                    "flex h-12 flex-col items-center justify-center gap-0.5 text-[10px]",
                    active ? "text-fg" : "text-faint",
                  )}
                >
                  <Icon className="size-4" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

function AuthChip({ pending, name }: { pending: boolean; name?: string | null }) {
  if (pending) {
    return <div className="h-8 w-full animate-pulse rounded-md bg-raised" />;
  }
  return (
    <>
      <SignedIn>
        <div className="text-xs">
          <UserButton />
        </div>
      </SignedIn>
      <SignedOut>
        <Link to="/login" className="text-xs text-muted underline-offset-4 hover:text-fg hover:underline">
          {name ? name : "Sign in to claim this household"}
        </Link>
      </SignedOut>
    </>
  );
}
