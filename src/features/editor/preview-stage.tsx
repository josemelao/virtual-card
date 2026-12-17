'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ScaledPage } from '@/features/preview/scaled-page';
import { cn } from '@/lib/utils';
import { RenderPage } from '@/templates/card-document';
import type { CardRenderModel, FamilyDefinition } from '@/templates/types';

const PAGE_LABELS: Record<string, string> = { cover: 'Capa', index: 'Sumário', catalog: 'Catálogo' };

export function PreviewStage({
  family,
  model,
  pageIndex,
  onPageChange,
  variant = 'desktop',
}: {
  family: FamilyDefinition;
  model: CardRenderModel;
  pageIndex: number;
  onPageChange: (index: number) => void;
  variant?: 'desktop' | 'mobile';
}) {
  const safeIndex = Math.max(0, Math.min(pageIndex, model.pages.length - 1));
  const page = model.pages[safeIndex];
  const label = PAGE_LABELS[page.kind] ?? 'Página';

  return (
    <div
      className={cn(
        'flex h-full min-h-0 flex-col rounded-[30px] border border-line',
        variant === 'mobile' ? 'bg-transparent' : 'bg-[#EAE2D6] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] xl:p-5',
      )}
      style={{
        backgroundColor: variant === 'mobile' ? 'transparent' : undefined,
        backgroundImage:
          variant === 'mobile'
            ? undefined
            : 'radial-gradient(rgba(30,27,23,0.07) 1px, transparent 1.2px)',
        backgroundSize: variant === 'mobile' ? undefined : '18px 18px',
      }}
    >
      {variant === 'desktop' && (
        <div className="mb-2 flex shrink-0 items-center justify-between px-1.5">
          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-muted">Prévia ao vivo</span>
          <span className="rounded-full bg-surface/80 px-2.5 py-1 text-[11px] font-semibold text-muted">
            {family.name} · {model.cover.businessName}
          </span>
        </div>
      )}

      <div className="relative min-h-0 flex-1">
        <ScaledPage key={`${page.kind}-${page.anchorId}-${model.familyKey}-${model.finishKey}`} fit="contain" className="absolute inset-0">
          <RenderPage family={family} model={model} page={page} />
        </ScaledPage>
      </div>

      <div className={cn('flex shrink-0 flex-col items-center gap-2', variant === 'desktop' ? 'pt-3' : 'pb-1 pt-3')}>
        <div className="flex w-full max-w-[320px] items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(0, safeIndex - 1))}
            disabled={safeIndex === 0}
            aria-label="Página anterior"
            className="flex size-10 items-center justify-center rounded-full border border-line bg-surface text-ink shadow-sm transition hover:border-ink/25 disabled:opacity-35 disabled:hover:border-line"
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <div className="min-w-0 text-center" aria-live="polite">
            <p className="text-[13px] font-bold leading-tight text-ink">
              {label} <span className="font-medium text-muted">· {safeIndex + 1} de {model.pages.length}</span>
            </p>
            <p className="text-[11px] text-muted">As páginas viram um PDF só</p>
          </div>
          <button
            type="button"
            onClick={() => onPageChange(Math.min(model.pages.length - 1, safeIndex + 1))}
            disabled={safeIndex === model.pages.length - 1}
            aria-label="Próxima página"
            className="flex size-10 items-center justify-center rounded-full border border-line bg-surface text-ink shadow-sm transition hover:border-ink/25 disabled:opacity-35 disabled:hover:border-line"
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </div>

        {model.pages.length > 1 && (
          <div className="flex items-center gap-1.5" aria-label="Ir para página">
            {model.pages.map((item, index) => (
              <button
                key={`${item.kind}-${item.anchorId}`}
                type="button"
                onClick={() => onPageChange(index)}
                aria-label={`Ir para ${PAGE_LABELS[item.kind] ?? 'página'} ${index + 1}`}
                aria-current={index === safeIndex ? 'true' : undefined}
                className={cn(
                  'h-2 rounded-full transition-all',
                  index === safeIndex ? 'w-5 bg-accent' : 'w-2 bg-ink/15 hover:bg-ink/30',
                )}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
