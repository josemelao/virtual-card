'use client';

import Link from 'next/link';
import { useId, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ScaledPage } from '@/features/preview/scaled-page';
import { LIMITS } from '@/features/cards/schema';
import { cn } from '@/lib/utils';
import { RenderPage } from '@/templates/card-document';
import { buildSampleRecord, SAMPLE_ASSET_URLS } from '@/templates/fixtures/sample-cards';
import { getFamily } from '@/templates/registry';
import { buildCardRenderModel } from '@/templates/render-model';
import type { Universe } from '@/templates/types';

interface Niche {
  id: 'beauty' | 'services' | 'food' | 'other';
  label: string;
  category: string;
  main: { universe: Universe; familyKey: string; finishKey: string };
}

const NICHES: Niche[] = [
  {
    id: 'beauty',
    label: 'Beleza',
    category: 'Manicure & Estética',
    main: { universe: 'beauty', familyKey: 'editorial', finishKey: 'marfim' },
  },
  {
    id: 'services',
    label: 'Serviços',
    category: 'Serviços do bairro',
    main: { universe: 'services', familyKey: 'confianca', finishKey: 'marinheiro' },
  },
  {
    id: 'food',
    label: 'Alimentação',
    category: 'Hambúrgueres & pizzas',
    main: { universe: 'food', familyKey: 'apetite', finishKey: 'brasa' },
  },
  {
    id: 'other',
    label: 'Outros',
    category: 'Moda, saúde e variedades',
    main: { universe: 'services', familyKey: 'bairro', finishKey: 'amarelo' },
  },
];

function useSamplePreview(spec: { universe: Universe; familyKey: string; finishKey: string }, name: string, category: string) {
  return useMemo(() => {
    const family = getFamily(spec.familyKey);
    if (!family) return null;
    const record = buildSampleRecord(spec.universe, spec.familyKey, spec.finishKey);
    record.content = {
      ...record.content,
      businessName: name.trim() || 'Seu negócio',
      categoryLabel: category,
    };
    const model = buildCardRenderModel(record, SAMPLE_ASSET_URLS);
    return { family, model, cover: model.pages[0] };
  }, [spec, name, category]);
}

function PreviewCard({
  spec,
  name,
  category,
  className,
}: {
  spec: { universe: Universe; familyKey: string; finishKey: string };
  name: string;
  category: string;
  className?: string;
}) {
  const preview = useSamplePreview(spec, name, category);
  if (!preview) return null;
  return (
    <div
      data-hero-card="main"
      data-family={spec.familyKey}
      className={cn(
        'overflow-hidden rounded-[18px] border-2 border-ink bg-paper-strong shadow-[6px_6px_0_rgba(27,23,19,0.9)]',
        className,
      )}
    >
      <ScaledPage fit="contain" className="size-full">
        <RenderPage family={preview.family} model={preview.model} page={preview.cover} />
      </ScaledPage>
    </div>
  );
}

export function HeroLiveBuilder() {
  const [name, setName] = useState('Studio Íris');
  const [nicheId, setNicheId] = useState<Niche['id']>('beauty');
  const inputId = useId();
  const niche = NICHES.find((item) => item.id === nicheId) ?? NICHES[0];
  const displayName = name.trim() || 'Seu negócio';

  return (
    <div
      data-hero-builder
      className="relative rounded-[22px] border-2 border-ink bg-paper-strong/70 p-4 shadow-[8px_8px_0_var(--color-ink)] sm:p-5"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0 flex-1">
          <label htmlFor={inputId} className="block text-[12px] font-extrabold uppercase tracking-[0.14em] text-ink/75">
            Qual o nome do seu negócio?
          </label>
          <input
            id={inputId}
            value={name}
            maxLength={LIMITS.businessName}
            onChange={(event) => setName(event.target.value)}
            className="mt-2 h-12 w-full rounded-xl border-2 border-ink bg-surface px-3.5 text-[16px] font-bold text-ink outline-none transition focus:border-accent focus:ring-4 focus:ring-accent/15"
            placeholder="Ex.: Ateliê da Praça"
            autoComplete="off"
          />
        </div>
        <span className="inline-flex -rotate-1 items-center gap-1.5 rounded-md border-2 border-vermilion bg-paper px-2.5 py-1 text-[12px] font-extrabold uppercase tracking-[0.12em] text-vermilion">
          <span className="size-1.5 animate-pulse rounded-full bg-vermilion" aria-hidden="true" />
          Prévia ao vivo
        </span>
      </div>

      <div role="tablist" aria-label="Nicho do negócio" className="mt-4 flex flex-wrap gap-1.5">
        {NICHES.map((item) => {
          const active = item.id === nicheId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              data-niche={item.id}
              onClick={() => setNicheId(item.id)}
              className={cn(
                'rounded-lg border-2 px-3 py-1.5 text-[12.5px] font-bold transition',
                active
                  ? 'border-ink bg-ink text-paper'
                  : 'border-ink/20 bg-surface text-ink/75 hover:border-ink/50 hover:text-ink',
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div className="mt-5 flex justify-center">
        <div
          data-phone-mockup
          className="relative w-full max-w-[252px] rounded-[2.4rem] border-[3px] border-ink bg-ink p-2 pb-2.5 shadow-[8px_8px_0_rgba(27,23,19,0.18)] sm:max-w-[278px]"
        >
          <span
            aria-hidden="true"
            className="absolute -left-[6px] top-24 h-12 w-[5px] rounded-l-full bg-ink"
          />
          <span
            aria-hidden="true"
            className="absolute -right-[6px] top-28 h-16 w-[5px] rounded-r-full bg-ink"
          />
          <div className="mb-1.5 flex h-2.5 items-center justify-center" aria-hidden="true">
            <span className="h-1 w-14 rounded-full bg-paper/35" />
          </div>
          <div
            data-phone-screen
            className="aspect-[9/16] overflow-hidden rounded-[1.8rem] bg-paper-strong"
          >
            <PreviewCard
              spec={niche.main}
              name={displayName}
              category={niche.category}
              className="size-full rounded-none border-0 shadow-none"
            />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-ink/25 pt-3.5">
        <p className="text-[12.5px] font-semibold text-ink/70">
          Modelo <strong className="font-extrabold text-ink">{niche.label}</strong> · muda de verdade no seu cartão
        </p>
        <Link
          href={`/criar-conta?nome=${encodeURIComponent(displayName)}`}
          className="inline-flex items-center gap-1.5 text-[13px] font-extrabold text-accent underline decoration-accent/40 decoration-2 underline-offset-4 transition hover:text-accent-strong"
        >
          Montar o meu <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
