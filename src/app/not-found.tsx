import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';
import { Logo } from '@/components/brand/logo';
import { buttonVariants } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <header className="container-page flex h-[72px] items-center">
        <Logo />
      </header>
      <main className="container-page flex flex-1 flex-col items-center justify-center py-16 text-center">
        <div className="flex size-16 items-center justify-center rounded-3xl bg-accent-soft text-accent">
          <Compass className="size-7" aria-hidden="true" />
        </div>
        <p className="mt-6 text-[12px] font-bold uppercase tracking-[0.16em] text-accent">Erro 404</p>
        <h1 className="mt-2.5 max-w-[18ch] font-display text-[40px] font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-[50px]">
          Essa página saiu para passear no bairro.
        </h1>
        <p className="mt-4 max-w-[44ch] text-[15px] leading-relaxed text-muted">
          O endereço que você abriu não existe ou foi movido. Que tal voltar para o início e conhecer os modelos de cartão?
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/" className={buttonVariants({ size: 'lg' })}>
            <ArrowLeft aria-hidden="true" /> Voltar ao início
          </Link>
          <Link href="/cartoes" className={buttonVariants({ variant: 'secondary', size: 'lg' })}>
            Ir para meus cartões
          </Link>
        </div>
      </main>
    </div>
  );
}
