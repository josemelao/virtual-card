'use client';

import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Logo } from '@/components/brand/logo';
import { buttonVariants } from '@/components/ui/button';

const NAV = [
  { href: '#como-funciona', label: 'Como funciona' },
  { href: '#modelos', label: 'Modelos' },
  { href: '#recursos', label: 'Recursos' },
  { href: '#duvidas', label: 'Dúvidas' },
];

export function LandingHeader() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink/90 bg-paper/95 backdrop-blur-sm">
      <div className="container-page flex h-[68px] items-center justify-between gap-4">
        <Logo className="[&>span]:hidden sm:[&>span]:inline" />
        <nav aria-label="Navegação do site" className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-2 text-sm font-bold text-ink/75 transition hover:bg-ink/[0.06] hover:text-ink"
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/entrar" className="hidden rounded-lg px-3 py-2 text-sm font-bold text-ink/75 transition hover:text-ink sm:inline-flex">
            Entrar
          </Link>
          <Link href="/criar-conta" className={buttonVariants({ size: 'md', className: 'hidden sm:inline-flex' })}>
            Criar cartão grátis
          </Link>
          <button
            type="button"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={open}
            aria-controls="site-mobile-menu"
            onClick={() => setOpen((value) => !value)}
            className="flex size-11 items-center justify-center rounded-xl border-2 border-ink/85 bg-surface text-ink transition active:translate-x-[2px] active:translate-y-[2px] active:shadow-none lg:hidden"
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open && (
        <div id="site-mobile-menu" className="ui-popover border-t-2 border-ink/85 bg-surface lg:hidden">
          <nav aria-label="Navegação móvel do site" className="container-page flex flex-col py-3">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="border-b border-line px-1 py-3.5 text-[15px] font-bold text-ink transition hover:text-accent"
              >
                {item.label}
              </a>
            ))}
            <div className="flex flex-col gap-2 pt-4 sm:hidden">
              <Link href="/entrar" onClick={() => setOpen(false)} className={buttonVariants({ variant: 'secondary', size: 'md' })}>
                Entrar
              </Link>
              <Link href="/criar-conta" onClick={() => setOpen(false)} className={buttonVariants({ size: 'md' })}>
                Criar cartão grátis
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
