'use client';

import { Check } from 'lucide-react';
import { useMemo } from 'react';
import type { Segment } from '@/features/cards/schema';
import { PanelIntro } from '@/features/editor/fields';
import { FINISHES_PER_FAMILY, MODEL_COUNT } from '@/config/site';
import { FAMILIES, getFamilyOrFallback, listFamilies, resolveFinishKey, UNIVERSE_LABELS } from '@/templates/registry';
import { cn } from '@/lib/utils';

export function ModelPanel({
  segment,
  familyKey,
  finishKey,
  onSelectFamily,
  onSelectFinish,
}: {
  segment: Segment;
  familyKey: string;
  finishKey: string;
  onSelectFamily: (familyKey: string, finishKey: string) => void;
  onSelectFinish: (finishKey: string) => void;
}) {
  const family = getFamilyOrFallback(familyKey);
  const activeFinish = resolveFinishKey(family, finishKey);
  const activeFinishName = family.finishes.find((finish) => finish.key === activeFinish)?.name ?? activeFinish;
  const ordered = useMemo(() => listFamilies(segment), [segment]);
  const universe = segment === 'other' ? null : segment;

  return (
    <div>
      <PanelIntro
        title="Modelo e acabamento"
        description="Troque de família ou de acabamento sem perder nada do que você já preencheu. O conteúdo é sempre o mesmo; só o visual muda."
      />

      <section aria-labelledby="finish-title" className="rounded-2xl border border-line bg-paper/60 p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 id="finish-title" className="text-sm font-bold text-ink">
            Acabamento de {family.name}
          </h3>
          <span aria-live="polite" className="text-xs font-medium text-muted">
            Selecionado: {activeFinishName}
          </span>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2" role="group" aria-labelledby="finish-title">
          {family.finishes.map((finish) => {
            const selected = finish.key === activeFinish;
            return (
              <button
                key={finish.key}
                type="button"
                onClick={() => onSelectFinish(finish.key)}
                aria-pressed={selected}
                aria-label={`Acabamento ${finish.name}`}
                title={finish.name}
                className={cn(
                  'relative flex items-center justify-center rounded-2xl border p-2.5 transition sm:p-3',
                  selected
                    ? 'border-accent bg-surface shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-accent)_16%,transparent)]'
                    : 'border-line bg-surface/70 hover:border-ink/25 hover:bg-surface',
                )}
              >
                <span className="flex items-center -space-x-1.5" aria-hidden="true">
                  {finish.swatch.map((color) => (
                    <span
                      key={color}
                      className="size-4 rounded-full ring-2 ring-surface sm:size-[18px]"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </span>
                {selected && (
                  <span
                    className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-accent text-white shadow-sm ring-2 ring-surface"
                    aria-hidden="true"
                  >
                    <Check className="size-2.5" strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="family-title" className="mt-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 id="family-title" className="text-sm font-bold text-ink">
            Famílias de layout
          </h3>
          <span className="text-xs font-medium text-muted">{FAMILIES.length} famílias · {MODEL_COUNT} modelos ({FINISHES_PER_FAMILY} acabamentos cada)</span>
        </div>
        {universe && segment !== 'other' && (
          <p className="mt-1 text-xs leading-relaxed text-muted">
            As sugeridas para {UNIVERSE_LABELS[segment].toLowerCase()} aparecem primeiro, mas qualquer família funciona no seu ramo.
          </p>
        )}
        <div className="mt-3 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2">
          {ordered.map((item) => {
            const selected = item.key === family.key;
            const thumb = `/gallery/${item.key}--${item.finishes[0].key}.webp`;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onSelectFamily(item.key, item.finishes[0].key)}
                aria-pressed={selected}
                title={`${item.name}: ${item.tagline}`}
                className={cn(
                  'group flex min-w-0 items-center gap-3 rounded-2xl border p-2.5 text-left transition',
                  selected ? 'border-accent bg-accent-soft/50 shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-accent)_14%,transparent)]' : 'border-line bg-surface hover:border-ink/25',
                )}
              >
                <span className="block h-[84px] w-[48px] shrink-0 overflow-hidden rounded-[8px] bg-paper-strong shadow-sm">
                  <img src={thumb} alt="" className="h-full w-full object-cover" loading="lazy" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-bold text-ink">{item.name}</span>
                  <span className="mt-0.5 line-clamp-3 block text-[11.5px] leading-snug text-muted">{item.tagline}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
