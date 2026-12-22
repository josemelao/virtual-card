'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CATALOG_FAMILIES } from '@/templates/catalog-data';

const NICHE_TABS = [
  { id: 'beauty', label: 'Beleza', families: ['editorial', 'noir', 'delicado'] },
  { id: 'services', label: 'Serviços', families: ['confianca', 'bairro', 'tecnico'] },
  { id: 'food', label: 'Alimentação', families: ['apetite', 'urbano', 'cafe'] },
  { id: 'digital', label: 'Digital', families: ['pulso', 'estudio', 'assinatura'] },
  { id: 'independent', label: 'Autônomos', families: ['cuidado', 'atelie', 'rota-movel'] },
  { id: 'other', label: 'Outros', families: ['forno', 'cristal', 'rota'] },
] as const;

const FAMILY_BY_KEY = new Map(CATALOG_FAMILIES.map((family) => [family.key, family]));

export function NicheRail() {
  const [nicheId, setNicheId] = useState<(typeof NICHE_TABS)[number]['id']>('beauty');
  const railRef = useRef<HTMLDivElement>(null);
  const niche = NICHE_TABS.find((item) => item.id === nicheId) ?? NICHE_TABS[0];

  const cards = niche.families.flatMap((familyKey) => {
    const family = FAMILY_BY_KEY.get(familyKey);
    if (!family) return [];
    return family.finishes.map((finish) => ({
      id: `${family.key}:${finish.key}`,
      file: `${family.key}--${finish.key}`,
      familyKey: family.key,
      label: `${family.name} ${finish.name}`,
    }));
  });

  const scrollBy = (direction: 1 | -1) => {
    railRef.current?.scrollBy({ left: direction * 320, behavior: 'smooth' });
  };

  return (
    <div data-niche-rail>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-ink pb-3">
        <div role="tablist" aria-label="Nicho da vitrine" className="flex flex-wrap gap-1.5">
          {NICHE_TABS.map((item) => {
            const active = item.id === nicheId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-rail-tab={item.id}
                onClick={() => setNicheId(item.id)}
                className={cn(
                  'rounded-lg border-2 px-3.5 py-2 text-[13px] font-extrabold transition duration-200',
                  active
                    ? 'border-ink bg-vermilion text-paper shadow-[3px_3px_0_var(--color-ink)]'
                    : 'border-ink/20 bg-surface text-ink/70 hover:border-ink/60 hover:text-ink',
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Ver modelos anteriores"
            onClick={() => scrollBy(-1)}
            className="flex size-9 items-center justify-center rounded-lg border-2 border-ink/80 bg-surface text-ink transition hover:bg-paper active:translate-x-[2px] active:translate-y-[2px]"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Ver próximos modelos"
            onClick={() => scrollBy(1)}
            className="flex size-9 items-center justify-center rounded-lg border-2 border-ink/80 bg-surface text-ink transition hover:bg-paper active:translate-x-[2px] active:translate-y-[2px]"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={railRef}
        key={nicheId}
        role="tabpanel"
        aria-label={`Modelos para ${niche.label}`}
        className="editor-panel-enter mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:thin]"
      >
        {cards.map((card, index) => (
          <Link
            key={card.id}
            href={`/criar-conta?modelo=${encodeURIComponent(card.id)}`}
            data-showcase-card
            data-family={card.familyKey}
            aria-label={`Ver modelo ${card.label}`}
            className="group w-[148px] shrink-0 snap-start sm:w-[168px]"
            style={{ animationDelay: `${Math.min(index, 8) * 24}ms` }}
          >
            <span className="relative block overflow-hidden rounded-[12px] border-2 border-ink bg-surface shadow-[3px_3px_0_var(--color-ink)] transition duration-200 group-hover:-translate-y-1 group-hover:shadow-[5px_5px_0_var(--color-vermilion)]">
              <img
                src={`/gallery/${card.file}.webp`}
                alt=""
                width={540}
                height={960}
                loading="lazy"
                className="aspect-[9/16] w-full object-cover"
              />
            </span>
            <span className="mt-2.5 block truncate text-[13px] font-extrabold text-ink">{card.label}</span>
          </Link>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] font-medium text-muted">
          Role para o lado para ver os 12 destaques de {niche.label.toLowerCase()}.
        </p>
        <Link
          href="/modelos"
          className="inline-flex items-center gap-1.5 rounded-lg border-2 border-ink bg-surface px-4 py-2 text-[13px] font-extrabold text-ink shadow-[3px_3px_0_var(--color-ink)] transition active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
        >
          Ver todos os modelos <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
