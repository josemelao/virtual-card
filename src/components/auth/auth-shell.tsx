import Link from 'next/link';
import { ArrowUpRight, Check, Sparkles } from 'lucide-react';
import { Logo } from '@/components/brand/logo';
import { brand } from '@/config/brand';
import { MODEL_COUNT } from '@/config/site';

const bullets = [
  `${MODEL_COUNT} modelos com a cara do seu ramo`,
  'Serviços, menu e preços no mesmo cartão',
  'PDF pronto para enviar no WhatsApp',
];

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-paper lg:grid-cols-[minmax(430px,46%)_1fr]">
      <aside className="relative hidden overflow-hidden bg-accent-strong text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div className="absolute -left-28 top-24 size-[420px] rounded-full bg-[#2d7a64] blur-3xl opacity-60" />
          <div className="absolute -right-24 bottom-10 size-[360px] rounded-full bg-sun/25 blur-3xl" />
          <div className="grain absolute inset-0 opacity-40" />
          <svg className="absolute -bottom-20 -left-24 w-[560px] opacity-20" viewBox="0 0 560 420" fill="none">
            <path d="M20 380C120 240 220 380 320 220C400 90 480 160 560 40" stroke="#fffdf9" strokeWidth="1.5" strokeDasharray="3 9" />
            <path d="M40 430C150 300 250 430 360 270C440 150 520 210 600 100" stroke="#fffdf9" strokeWidth="1.5" strokeDasharray="3 9" />
          </svg>
        </div>

        <div className="relative z-10 px-10 pt-10 xl:px-14">
          <Logo href="/" tone="light" />
        </div>

        <div className="relative z-10 grid flex-1 items-center gap-10 px-10 py-10 xl:grid-cols-[1fr_auto] xl:px-14">
          <div className="max-w-[420px]">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[12px] font-medium text-white/85 backdrop-blur">
              <Sparkles className="size-3.5 text-sun" aria-hidden="true" />
              Cartões digitais para negócios do bairro
            </span>
            <h1 className="mt-6 font-display text-[42px] font-semibold leading-[1.04] tracking-[-0.025em] text-balance xl:text-[50px]">
              Seu negócio na tela de quem importa.
            </h1>
            <p className="mt-5 max-w-[380px] text-[15px] leading-relaxed text-white/75">
              Monte um cartão bonito com seus contatos, serviços e cardápio. Baixe em PDF e compartilhe direto no celular do cliente.
            </p>
            <ul className="mt-8 space-y-3.5">
              {bullets.map((item) => (
                <li key={item} className="flex items-center gap-3 text-sm text-white/90">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/12">
                    <Check className="size-3.5 text-sun" aria-hidden="true" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <SampleCard />
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 px-10 py-5 text-[12px] text-white/55 xl:px-14">
          <span>Feito para lojistas que vivem do bairro.</span>
          <span className="inline-flex items-center gap-1">
            Grátis para começar <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </span>
        </div>
      </aside>

      <main className="relative flex min-h-dvh flex-col px-5 py-6 sm:px-8 lg:px-12 lg:py-10">
        <div className="mb-8 flex items-center justify-between lg:hidden">
          <Logo href="/" />
          <Link href="/" className="text-[13px] font-semibold text-muted hover:text-ink">
            Voltar ao site
          </Link>
        </div>
        <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-4">{children}</div>
        <p className="mt-8 text-center text-[12px] text-muted/80 lg:text-right">
          Dúvidas? Fale com a gente em <span className="font-medium text-muted">{brand.supportEmail}</span>
        </p>
      </main>
    </div>
  );
}

/** Cartão de exemplo puramente decorativo (CSS), para dar contexto ao painel esquerdo. */
function SampleCard() {
  return (
    <div className="relative mx-auto hidden w-[258px] shrink-0 xl:block" aria-hidden="true">
      <div className="absolute -left-5 top-8 h-[420px] w-[250px] rotate-[-7deg] rounded-[28px] border border-white/15 bg-white/[0.06]" />
      <div className="relative rotate-[2.5deg] rounded-[28px] bg-surface p-3 text-ink shadow-[0_30px_60px_-20px_rgba(0,0,0,0.55)]">
        <div className="relative h-[154px] overflow-hidden rounded-[21px] bg-[linear-gradient(135deg,#f2c5b4_0%,#e79075_50%,#c85a3d_100%)]">
          <div className="absolute -right-8 -top-10 size-36 rounded-full border-[18px] border-white/20" />
          <div className="absolute -bottom-10 -left-6 size-28 rounded-full bg-[#fff3e9]/30 blur-md" />
          <div className="absolute left-4 top-4">
            <span className="rounded-full bg-white/85 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-[#8f3d26]">
              Beleza & estética
            </span>
          </div>
          <div className="absolute bottom-3 left-4 flex size-12 items-center justify-center rounded-2xl bg-accent-strong font-display text-[19px] font-semibold text-white">
            SI
          </div>
        </div>
        <div className="px-2 pb-1 pt-4">
          <p className="font-display text-[25px] font-semibold leading-none tracking-[-0.02em] text-ink">Studio Íris</p>
          <p className="mt-2 text-[11.5px] leading-snug text-muted">
            Manicure, design de cílios e um cuidado de verdade com o seu tempo.
          </p>
          <div className="mt-4 space-y-2">
            <div className="flex h-10 items-center justify-between rounded-full bg-accent px-4 text-[12px] font-semibold text-white">
              <span>Falar no WhatsApp</span>
              <span className="size-1.5 rounded-full bg-sun" />
            </div>
            <div className="flex h-10 items-center justify-between rounded-full border border-line px-4 text-[12px] font-medium text-ink">
              <span>Como chegar</span>
              <span className="size-1.5 rounded-full bg-accent/40" />
            </div>
            <div className="flex h-10 items-center justify-between rounded-full bg-[#f7ebe4] px-4 text-[12px] font-semibold text-[#8f3d26]">
              <span>Ver serviços e preços</span>
              <span className="text-[14px] leading-none">→</span>
            </div>
          </div>
        </div>
      </div>
      <div className="absolute -bottom-6 -right-5 flex -rotate-3 items-center gap-2 rounded-2xl bg-sun px-3.5 py-2.5 text-[11.5px] font-bold text-ink shadow-xl">
        <span className="flex size-6 items-center justify-center rounded-full bg-ink text-sun">✓</span>
        PDF pronto em minutos
      </div>
    </div>
  );
}
