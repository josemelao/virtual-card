'use client';

import Link from 'next/link';
import { useId, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ScaledPage } from '@/features/preview/scaled-page';
import { LIMITS } from '@/features/cards/schema';
import { cn } from '@/lib/utils';
import { RenderPage } from '@/templates/card-document';
import { buildSampleRecord, SAMPLE_ASSET_URLS } from '@/templates/fixtures/sample-cards';
import { galleryThumbnailPath, getFamily } from '@/templates/registry';
import { buildCardRenderModel } from '@/templates/render-model';
import type { Universe } from '@/templates/types';

interface Niche {
  id: 'beauty' | 'services' | 'food' | 'other';
  label: string;
  category: string;
  main: { universe: Universe; familyKey: string; finishKey: string };
  back: { universe: Universe; familyKey: string; finishKey: string }[];
}

const NICHES: Niche[] = [
  {
    id: 'beauty',
    label: 'Beleza',
    category: 'Manicure & Estética',
    main: { universe: 'beauty', familyKey: 'editorial', finishKey: 'marfim' },
    back: [
      { universe: 'services', familyKey: 'bairro', finishKey: 'amarelo' },
      { universe: 'beauty', familyKey: 'noir', finishKey: 'onyx' },
    ],
  },
  {
    id: 'services',
    label: 'Serviços',
    category: 'Serviços do bairro',
    main: { universe: 'services', familyKey: 'confianca', finishKey: 'marinheiro' },
    back: [
      { universe: 'services', familyKey: 'bairro', finishKey: 'laranja' },
      { universe: 'services', familyKey: 'tecnico', finishKey: 'petroleo' },
    ],
  },
  {
    id: 'food',
    label: 'Alimentação',
    category: 'Hambúrgueres & pizzas',
    main: { universe: 'food', familyKey: 'apetite', finishKey: 'brasa' },
    back: [
      { universe: 'food', familyKey: 'forno', finishKey: 'terracota' },
      { universe: 'food', familyKey: 'cafe', finishKey: 'coado' },
    ],
  },
  {
    id: 'other',
    label: 'Outros',
    category: 'Moda, saúde e variedades',
    main: { universe: 'services', familyKey: 'bairro', finishKey: 'amarelo' },
    back: [
      { universe: 'beauty', familyKey: 'editorial', finishKey: 'rosa' },
      { universe: 'services', familyKey: 'tecnico', finishKey: 'aco' },
    ],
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

/** Capas de trás: miniaturas reais do catálogo (sem card vazio/borda branca). */
function BackCard({
  spec,
  className,
}: {
  spec: { familyKey: string; finishKey: string };
  className?: string;
}) {
  return (
    <div
      data-hero-card="back"
      data-family={spec.familyKey}
      className={cn(
        'overflow-hidden rounded-[18px] border-2 border-ink bg-paper-strong shadow-[6px_6px_0_rgba(27,23,19,0.9)]',
        className,
      )}
    >
      <img
        src={galleryThumbnailPath(spec.familyKey, spec.finishKey)}
        alt=""
        width={540}
        height={960}
        className="block size-full object-cover"
      />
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

      <div className="relative mt-5 h-[400px] sm:h-[500px]">
        <div className="absolute inset-y-0 left-0 right-[26%] hidden items-center sm:flex" aria-hidden="true">
          <div className="h-[74%] w-full -rotate-[7deg] opacity-90">
            <BackCard spec={niche.back[1]} className="size-full" />
          </div>
        </div>
        <div className="absolute inset-y-0 left-[10%] right-[14%] hidden items-center sm:flex" aria-hidden="true">
          <div className="h-[82%] w-full rotate-[5deg] opacity-95">
            <BackCard spec={niche.back[0]} className="size-full" />
          </div>
        </div>
        <div className="relative mx-auto h-full w-[70%] sm:absolute sm:inset-y-0 sm:right-0 sm:left-auto sm:mx-0 sm:w-[58%]">
          <div className="h-full w-full -rotate-[1.5deg] transition-transform duration-300 hover:rotate-0">
            <PreviewCard spec={niche.main} name={displayName} category={niche.category} className="size-full" />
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
