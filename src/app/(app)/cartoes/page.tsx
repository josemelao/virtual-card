import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Plus, Sparkles } from 'lucide-react';
import { AppHeader } from '@/components/app/app-header';
import { buttonVariants } from '@/components/ui/button';
import { CardsGrid } from '@/features/dashboard/cards-grid';
import { loadDashboardCards, requireUserOrRedirect } from '@/features/cards/server';
import { displayName } from '@/lib/auth/user';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Meus cartões',
  robots: { index: false, follow: false },
};

const STEPS = [
  { title: 'Escolha um modelo', text: 'São 48 opções com a cara de beleza, serviços e alimentação.' },
  { title: 'Conte sobre o seu negócio', text: 'Logo, contatos, endereço e catálogo com preços. O resto o modelo resolve.' },
  { title: 'Baixe o PDF e compartilhe', text: 'Um arquivo leve, com botões que abrem o WhatsApp, o mapa e o Instagram.' },
];

export default async function CardsPage({ searchParams }: { searchParams: Promise<{ senha?: string }> }) {
  const user = await requireUserOrRedirect('/cartoes');
  const cards = await loadDashboardCards();
  const params = await searchParams;

  return (
    <div className="min-h-dvh">
      <AppHeader userName={displayName(user)} email={user.email} active="cards" />
      <main className="container-page py-8 sm:py-10">
        {params.senha === 'atualizada' && (
          <div role="status" className="mb-6 flex items-center gap-2.5 rounded-2xl border border-accent/20 bg-accent-soft px-4 py-3 text-sm font-medium text-accent-strong">
            <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
            Senha atualizada com sucesso! Use a nova senha nas próximas entradas.
          </div>
        )}

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-accent">Sua vitrine de cartões</p>
            <h1 className="mt-2 font-display text-[38px] font-semibold leading-none tracking-[-0.025em] sm:text-[44px]">Meus cartões</h1>
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
              {cards.length === 0
                ? 'Crie, edite e baixe seus cartões digitais quando quiser.'
                : `Você tem ${cards.length} ${cards.length === 1 ? 'cartão salvo' : 'cartões salvos'}. Edite quando quiser e baixe o PDF de novo sem limite.`}
            </p>
          </div>
          {cards.length > 0 && (
            <Link href="/cartoes/novo" className={buttonVariants({ size: 'lg' })}>
              <Plus aria-hidden="true" /> Criar novo cartão
            </Link>
          )}
        </div>

        {cards.length === 0 ? (
          <section className="mt-8 overflow-hidden rounded-[32px] border border-line bg-surface shadow-card" aria-labelledby="empty-title">
            <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
              <div className="p-6 sm:p-9 lg:p-10">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1.5 text-[12px] font-bold text-accent-strong">
                  <Sparkles className="size-3.5" aria-hidden="true" /> Grátis para começar
                </span>
                <h2 id="empty-title" className="mt-4 max-w-[18ch] font-display text-[32px] font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-[38px]">
                  Seu primeiro cartão começa com um modelo.
                </h2>
                <p className="mt-3 max-w-[46ch] text-[15px] leading-relaxed text-muted">
                  Em poucos minutos você tem um cartão digital bonito, com seus contatos, serviços e cardápio, pronto para enviar no WhatsApp.
                </p>

                <ol className="mt-7 space-y-4">
                  {STEPS.map((step, index) => (
                    <li key={step.title} className="flex items-start gap-3.5">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ink font-display text-[15px] font-semibold text-paper">
                        {index + 1}
                      </span>
                      <span>
                        <span className="block text-sm font-bold text-ink">{step.title}</span>
                        <span className="mt-0.5 block text-[13px] leading-relaxed text-muted">{step.text}</span>
                      </span>
                    </li>
                  ))}
                </ol>

                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link href="/cartoes/novo" className={buttonVariants({ size: 'lg' })}>
                    Criar meu primeiro cartão <ArrowRight aria-hidden="true" />
                  </Link>
                  <span className="text-[12.5px] text-muted">Sem cartão de crédito</span>
                </div>
              </div>

              <div className="relative hidden min-h-[460px] items-center justify-center overflow-hidden bg-[#EAE2D6] lg:flex" aria-hidden="true">
                <div
                  className="absolute inset-0 opacity-70"
                  style={{ backgroundImage: 'radial-gradient(rgba(30,27,23,0.1) 1px, transparent 1.2px)', backgroundSize: '18px 18px' }}
                />
                <div className="absolute size-[360px] rounded-full bg-accent-soft/80 blur-2xl" />
                <img
                  src="/gallery/confianca--marinheiro.webp"
                  alt=""
                  className="absolute left-[5%] top-[16%] w-[42%] -rotate-[9deg] rounded-[18px] shadow-[0_24px_44px_-24px_rgba(30,27,23,0.55)]"
                />
                <img
                  src="/gallery/editorial--marfim.webp"
                  alt=""
                  className="relative z-10 w-[48%] rotate-[2deg] rounded-[20px] shadow-[0_34px_54px_-26px_rgba(30,27,23,0.65)]"
                />
                <img
                  src="/gallery/urbano--mostarda.webp"
                  alt=""
                  className="absolute right-[4%] top-[22%] w-[42%] rotate-[9deg] rounded-[18px] shadow-[0_24px_44px_-24px_rgba(30,27,23,0.55)]"
                />
                <span className={cn('absolute bottom-8 right-8 z-20 inline-flex items-center gap-2 rounded-full bg-sun px-4 py-2.5 text-[12px] font-extrabold text-ink shadow-lg')}>
                  <CheckCircle2 className="size-4" aria-hidden="true" /> PDF pronto em minutos
                </span>
              </div>
            </div>
          </section>
        ) : (
          <CardsGrid items={cards} />
        )}
      </main>
    </div>
  );
}
