import Link from "next/link";
import { LogoutButton } from "@/components/dashboard/logout-button";

type NavHeaderProps = {
  email: string | null | undefined;
};

export function NavHeader({ email }: NavHeaderProps) {
  return (
    <header className="border-b border-border/60 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-40">
      <div className="container mx-auto max-w-5xl flex h-14 items-center justify-between px-4 sm:px-6">
        <nav className="flex items-center gap-4">
          <Link
            href="/"
            className="font-heading text-base font-semibold tracking-tight"
          >
            sub-mane
          </Link>
          <div className="hidden items-center gap-1 sm:flex">
            <Link
              href="/"
              className="rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              ダッシュボード
            </Link>
            <Link
              href="/subscriptions"
              className="rounded-md px-2 py-1 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              サブスク管理
            </Link>
          </div>
        </nav>
        <div className="flex items-center gap-3">
          {email ? (
            <span className="hidden max-w-[180px] truncate text-xs text-muted-foreground sm:inline">
              {email}
            </span>
          ) : null}
          <LogoutButton />
        </div>
      </div>
    </header>
  );
}
