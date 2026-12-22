import { PrintDivider } from '@/components/site/print-divider';

export function FeaturesSpread({ features }: { features: { title: string; text: string }[] }) {
  const [lead, ...rest] = features;

  return (
    <section id="recursos" className="scroll-mt-24 bg-paper-strong/60 py-16 sm:py-20">
      <div className="container-page">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start">
          <div className="relative pb-10 pr-4 sm:pb-14 sm:pr-12">
            <div className="relative ml-0 w-[74%] overflow-hidden rounded-[14px] border-2 border-ink bg-surface shadow-[8px_8px_0_var(--color-ink)]">
              <img
                src="/gallery/editorial--marfim.webp"
                alt="Exemplo de cartão digital com capa, botões e catálogo"
                width={540}
                height={960}
                loading="lazy"
                className="aspect-[9/16] w-full object-cover"
              />
            </div>
            <div className="absolute bottom-0 right-0 w-[54%] overflow-hidden rounded-[14px] border-2 border-ink bg-surface p-3 shadow-[6px_6px_0_var(--color-vermilion)] sm:right-2">
              <div className="flex items-center justify-between border-b border-ink/15 pb-2">
                <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink/60">Página web</span>
                <span className="size-2 rounded-full bg-vermilion" aria-hidden="true" />
              </div>
              <p className="mt-3 font-display text-[21px] font-semibold leading-none tracking-[-0.02em] text-ink">Studio Íris</p>
              <p className="mt-1.5 text-[11.5px] leading-snug text-muted">Unhas, cílios e cuidado de verdade.</p>
              <div className="mt-3 h-8 rounded-lg bg-accent px-3 text-[11px] font-bold leading-8 text-paper">
                Agendar no WhatsApp
              </div>
              <div className="mt-1.5 h-8 rounded-lg border border-ink/20 px-3 text-[11px] font-semibold leading-8 text-ink">
                Ver serviços e preços
              </div>
            </div>
            <span className="absolute left-0 top-6 -rotate-3 rounded-md border-2 border-vermilion bg-paper px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-vermilion">
              PDF 9:16 + link
            </span>
          </div>

          <div>
            <p className="text-[12px] font-extrabold uppercase tracking-[0.18em] text-vermilion">Além do cartão de visitas</p>
            <h2 className="mt-3 font-display text-[38px] font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-[46px]">
              Um PDF leve. Uma página web pronta.
            </h2>
            <p className="mt-4 max-w-[52ch] text-[16px] leading-relaxed text-muted">
              O mesmo conteúdo vira um arquivo para enviar no WhatsApp e uma página pública para abrir no celular — sem instalar nada.
            </p>

            {lead && (
              <div className="mt-8 border-l-4 border-vermilion pl-4 sm:pl-5">
                <h3 className="font-display text-[25px] font-semibold leading-tight tracking-[-0.015em] text-ink">{lead.title}</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{lead.text}</p>
              </div>
            )}

            <PrintDivider className="mt-8" />

            <ul className="mt-2">
              {rest.map((feature) => (
                <li key={feature.title} className="border-b border-ink/15 py-5">
                  <h3 className="font-display text-[21px] font-semibold leading-tight tracking-[-0.01em] text-ink">{feature.title}</h3>
                  <p className="mt-1.5 max-w-[54ch] text-[14px] leading-relaxed text-muted">{feature.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
