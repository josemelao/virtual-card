import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Logo } from '@/components/brand/logo';
import { Stamp } from '@/components/site/stamp';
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
      <aside className="relative hidden overflow-hidden border-r-2 border-ink bg-ink text-paper lg:flex lg:flex-col lg:justify-between">
        <div className="px-10 pt-10 xl:px-14">
          <Logo href="/" tone="light" />
        </div>

        <div className="grid flex-1 items-center gap-10 px-10 py-10 xl:grid-cols-[1fr_auto] xl:px-14">
          <div className="max-w-[420px]">
            <Stamp label="Cartões digitais do bairro" tone="sun" />
            <h1 className="mt-5 font-display text-[42px] font-semibold leading-[1.02] tracking-[-0.03em] text-balance xl:text-[50px]">
              Seu negócio na tela de quem importa.
            </h1>
            <p className="mt-5 max-w-[380px] text-[15px] leading-relaxed text-paper/85">
              Monte um cartão bonito com seus contatos, serviços e cardápio. Baixe em PDF e compartilhe direto no celular do cliente.
            </p>
            <ul className="mt-8 divide-y divide-paper/15 border-y border-paper/15">
              {bullets.map((item, index) => (
                <li key={item} className="flex items-center gap-3 py-3 text-sm font-semibold text-paper/95">
                  <span className="font-display text-[15px] italic text-sun" aria-hidden="true">
                    0{index + 1}
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <SampleCard />
        </div>

        <div className="flex items-center justify-between border-t border-paper/15 px-10 py-5 text-[12px] text-paper/75 xl:px-14">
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
        <p className="mt-8 text-center text-[12px] text-muted lg:text-right">
          Dúvidas? Fale com a gente em <span className="font-semibold text-muted">{brand.supportEmail}</span>
        </p>
      </main>
    </div>
  );
}

/** Cartão de exemplo puramente decorativo, com capa real do catálogo. */
function SampleCard() {
  return (
    <div className="relative mx-auto hidden w-[250px] shrink-0 xl:block" aria-hidden="true">
      <div className="absolute -left-5 top-8 h-[410px] w-[236px] rotate-[-7deg] rounded-[14px] border-2 border-paper/30 bg-paper/10" />
      <div className="relative rotate-[2.5deg] overflow-hidden rounded-[14px] border-2 border-paper bg-surface shadow-[8px_8px_0_var(--color-vermilion)]">
        <img
          src="/gallery/editorial--marfim.webp"
          alt=""
          width={540}
          height={960}
          loading="lazy"
          className="aspect-[9/16] w-full object-cover"
        />
      </div>
      <div className="absolute -bottom-5 -right-6 -rotate-3 rounded-lg border-2 border-ink bg-sun px-3.5 py-2.5 text-[11.5px] font-extrabold uppercase tracking-[0.08em] text-ink shadow-[4px_4px_0_var(--color-ink)]">
        PDF pronto em minutos
      </div>
    </div>
  );
}
