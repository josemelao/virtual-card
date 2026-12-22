import Link from 'next/link';
import { LogOut } from 'lucide-react';
import { signOutAction } from '@/actions/auth';
import { Logo } from '@/components/brand/logo';
import { cn } from '@/lib/utils';

export function AppHeader({
  userName,
  active,
  email,
}: {
  userName: string;
  active: 'cards' | 'account';
  email?: string;
}) {
  const initial = userName.trim().charAt(0).toUpperCase() || 'L';
  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink/90 bg-paper/95 backdrop-blur-sm">
      <div className="container-page flex h-[72px] items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3 sm:gap-7">
          <Logo href="/cartoes" className="[&>span]:hidden sm:[&>span]:inline" />
          <nav aria-label="Navegação principal" className="hidden items-center gap-1 sm:flex">
            <Link
              href="/cartoes"
              aria-current={active === 'cards' ? 'page' : undefined}
              className={cn(
                'border-b-2 px-3.5 py-2 text-sm font-bold transition',
                active === 'cards' ? 'border-vermilion text-ink' : 'border-transparent text-muted hover:border-ink/20 hover:text-ink',
              )}
            >
              Meus cartões
            </Link>
            <Link
              href="/conta"
              aria-current={active === 'account' ? 'page' : undefined}
              className={cn(
                'border-b-2 px-3.5 py-2 text-sm font-bold transition',
                active === 'account' ? 'border-vermilion text-ink' : 'border-transparent text-muted hover:border-ink/20 hover:text-ink',
              )}
            >
              Conta
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/conta"
            title={email ? `${userName} · ${email}` : userName}
            className="hidden items-center gap-2.5 rounded-xl py-1 pl-1 pr-3 transition hover:bg-ink/[0.05] sm:flex"
          >
            <span className="flex size-9 items-center justify-center rounded-lg border-2 border-ink bg-ink text-sm font-extrabold text-paper" aria-hidden="true">
              {initial}
            </span>
            <span className="hidden max-w-32 truncate text-[13px] font-bold text-ink md:inline">{userName}</span>
          </Link>
          <nav aria-label="Navegação móvel" className="flex items-center gap-1 sm:hidden">
            <Link
              href="/cartoes"
              className={cn(
                'rounded-lg px-2.5 py-1.5 text-[12.5px] font-bold transition',
                active === 'cards' ? 'bg-ink text-paper' : 'text-muted hover:text-ink',
              )}
            >
              Cartões
            </Link>
            <Link
              href="/conta"
              className={cn(
                'rounded-lg px-2.5 py-1.5 text-[12.5px] font-bold transition',
                active === 'account' ? 'bg-ink text-paper' : 'text-muted hover:text-ink',
              )}
            >
              Conta
            </Link>
          </nav>
          <form action={signOutAction}>
            <button
              type="submit"
              aria-label="Sair da conta"
              title="Sair"
              className="flex size-10 items-center justify-center rounded-lg text-muted transition hover:bg-ink/[0.06] hover:text-ink"
            >
              <LogOut className="size-[18px]" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
