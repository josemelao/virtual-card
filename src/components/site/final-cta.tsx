import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Stamp } from '@/components/site/stamp';

export function FinalCta() {
  return (
    <section className="pb-16 pt-4 sm:pb-20">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[22px] border-2 border-ink bg-ink px-6 py-10 text-paper shadow-[8px_8px_0_var(--color-vermilion)] sm:px-12 sm:py-14">
          <div
            className="pointer-events-none absolute inset-3 rounded-[14px] border border-dashed border-paper/25"
            aria-hidden="true"
          />
          <div className="relative z-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div className="max-w-[560px]">
              <Stamp label="Primeiro cartão grátis" tone="sun" />
              <h2 className="mt-4 font-display text-[38px] font-semibold leading-[1.02] tracking-[-0.03em] text-balance sm:text-[48px]">
                Seu bairro já conhece o seu trabalho. Falta só o cartão certo.
              </h2>
              <p className="mt-4 max-w-[46ch] text-[15.5px] leading-relaxed text-paper/85">
                Escolha um modelo, preencha seus dados e baixe o PDF em minutos. Sem mensalidade para começar.
              </p>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row lg:flex-col">
              <Link href="/criar-conta" className={buttonVariants({ variant: 'sun', size: 'lg' })}>
                Criar meu cartão grátis <ArrowRight aria-hidden="true" />
              </Link>
              <Link
                href="/entrar"
                className="inline-flex h-13 items-center justify-center rounded-xl border-2 border-paper/35 px-6 text-[15px] font-bold text-paper transition hover:bg-paper/10"
              >
                Já tenho conta
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
