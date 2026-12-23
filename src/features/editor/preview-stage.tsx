'use client';

import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ScaledPage } from '@/features/preview/scaled-page';
import { cn } from '@/lib/utils';
import { RenderPage } from '@/templates/card-document';
import { textScaleCssVars } from '@/templates/text-scale';
import type { CardRenderModel, FamilyDefinition } from '@/templates/types';

const PAGE_LABELS: Record<string, string> = { cover: 'Capa', index: 'Sumário', catalog: 'Catálogo' };
const ZOOM_MIN = 1;
const ZOOM_MAX = 2.5;
const ZOOM_STEP = 0.25;

function ZoomControls({
  zoom,
  onZoomOut,
  onZoomIn,
  onReset,
}: {
  zoom: number;
  onZoomOut: () => void;
  onZoomIn: () => void;
  onReset: () => void;
}) {
  return (
    <div
      className="flex shrink-0 items-center gap-0.5 rounded-lg border-2 border-ink/80 bg-surface p-1"
      role="group"
      aria-label="Zoom da prévia"
    >
      <button
        type="button"
        onClick={onZoomOut}
        disabled={zoom <= ZOOM_MIN}
        aria-label="Diminuir zoom"
        title="Diminuir zoom"
        className="flex size-7 items-center justify-center rounded-md text-ink transition hover:bg-ink/[0.06] disabled:opacity-30 disabled:hover:bg-transparent"
      >
        <ZoomOut className="size-3.5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onReset}
        aria-label={zoom === 1 ? 'Ajustar zoom à tela' : 'Redefinir zoom'}
        title="Ajustar à tela"
        className="min-w-[46px] rounded-md px-1.5 py-1 text-[11px] font-bold tabular-nums leading-none text-ink transition hover:bg-ink/[0.06]"
      >
        {zoom === 1 ? 'Ajustar' : `${Math.round(zoom * 100)}%`}
      </button>
      <button
        type="button"
        onClick={onZoomIn}
        disabled={zoom >= ZOOM_MAX}
        aria-label="Aumentar zoom"
        title="Aumentar zoom"
        className="flex size-7 items-center justify-center rounded-md text-ink transition hover:bg-ink/[0.06] disabled:opacity-30 disabled:hover:bg-transparent"
      >
        <ZoomIn className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

export function PreviewStage({
  family,
  model,
  pageIndex,
  onPageChange,
  variant = 'desktop',
  pendingActions = 0,
  onReviewActions,
}: {
  family: FamilyDefinition;
  model: CardRenderModel;
  pageIndex: number;
  onPageChange: (index: number) => void;
  variant?: 'desktop' | 'mobile';
  pendingActions?: number;
  onReviewActions?: () => void;
}) {
  const safeIndex = Math.max(0, Math.min(pageIndex, model.pages.length - 1));
  const page = model.pages[safeIndex];
  const label = PAGE_LABELS[page.kind] ?? 'Página';

  // O zoom pertence à página/modelo atual: ao trocar de página ou acabamento ele volta para "Ajustar".
  const pageKey = `${page.kind}-${page.anchorId}-${model.familyKey}-${model.finishKey}`;
  const [zoomState, setZoomState] = useState<{ key: string; value: number }>({ key: '', value: 1 });
  const zoom = zoomState.key === pageKey ? zoomState.value : 1;
  const setZoom = (updater: number | ((current: number) => number)) => {
    setZoomState((prev) => {
      const current = prev.key === pageKey ? prev.value : 1;
      const raw = typeof updater === 'function' ? updater(current) : updater;
      const value = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(raw * 100) / 100));
      return { key: pageKey, value };
    });
  };

  const zoomOut = () => setZoom((value) => value - ZOOM_STEP);
  const zoomIn = () => setZoom((value) => value + ZOOM_STEP);
  const resetZoom = () => setZoom(1);

  // Direção da troca de página para a micro-transição (fade + slide curto).
  const [direction, setDirection] = useState<'next' | 'prev' | null>(null);
  const dirTimer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (dirTimer.current !== null) window.clearTimeout(dirTimer.current);
    },
    [],
  );
  const goToPage = (nextIndex: number) => {
    const clamped = Math.min(Math.max(nextIndex, 0), model.pages.length - 1);
    if (clamped === safeIndex) return;
    setDirection(clamped > safeIndex ? 'next' : 'prev');
    if (dirTimer.current !== null) window.clearTimeout(dirTimer.current);
    dirTimer.current = window.setTimeout(() => setDirection(null), 260);
    onPageChange(clamped);
  };

  return (
    <div
      className={cn(
        'flex h-full min-h-0 flex-col rounded-[18px] border-2 border-ink',
        variant === 'mobile' ? 'bg-transparent' : 'bg-paper-strong p-4 shadow-[5px_5px_0_rgba(27,23,19,0.9)] xl:p-5',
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
      {variant === 'mobile' && pendingActions > 0 ? (
        <button
          type="button"
          onClick={onReviewActions}
          data-pending-actions
          className="mb-2 shrink-0 rounded-xl border border-[#e8b04b]/60 bg-[#fff4dc] px-3 py-2 text-left text-[12.5px] font-semibold leading-snug text-[#6b4608]"
        >
          {pendingActions} {pendingActions === 1 ? 'botão ativo ainda está' : 'botões ativos ainda estão'} sem preenchimento e não {pendingActions === 1 ? 'aparece' : 'aparecem'} na capa. Toque para corrigir em Botões.
        </button>
      ) : null}
      {variant === 'desktop' && (
        <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2 px-1.5">
          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 text-[12px] font-extrabold uppercase tracking-[0.16em] text-vermilion">Prévia ao vivo</span>
            {pendingActions > 0 ? (
              <button
                type="button"
                onClick={onReviewActions}
                data-pending-actions
                title="Botões ativos sem preenchimento não aparecem na capa. Abra Botões para corrigir."
                className="rounded-lg border border-[#e8b04b]/60 bg-[#fff4dc] px-2 py-1 text-[11.5px] font-bold leading-none text-[#6b4608] transition hover:bg-[#ffe9bd]"
              >
                {pendingActions} {pendingActions === 1 ? 'botão sem dados' : 'botões sem dados'}
              </button>
            ) : null}
          </div>
          <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
            <ZoomControls zoom={zoom} onZoomOut={zoomOut} onZoomIn={zoomIn} onReset={resetZoom} />
            <span className="hidden min-w-0 max-w-[220px] truncate rounded-md border border-ink/15 bg-surface px-2.5 py-1 text-[11px] font-semibold text-muted sm:inline-block">
              {family.name} · {model.cover.businessName}
            </span>
          </div>
        </div>
      )}

      <div className="relative min-h-0 flex-1">
        <div
          key={pageKey}
          data-preview-direction={direction ?? 'none'}
          className={
            direction === 'next'
              ? 'preview-page-enter-next absolute inset-0'
              : direction === 'prev'
                ? 'preview-page-enter-prev absolute inset-0'
                : 'absolute inset-0'
          }
        >
          <ScaledPage fit="contain" zoom={zoom} className="absolute inset-0">
            <div style={textScaleCssVars(model.textScale)} data-text-scale={model.textScale}>
              <RenderPage family={family} model={model} page={page} />
            </div>
          </ScaledPage>
        </div>
      </div>

      <div className={cn('flex shrink-0 flex-col items-center gap-2', variant === 'desktop' ? 'pt-3' : 'pb-1 pt-3')}>
        <div className="flex w-full max-w-[320px] items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => goToPage(Math.max(0, safeIndex - 1))}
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
            onClick={() => goToPage(Math.min(model.pages.length - 1, safeIndex + 1))}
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
                onClick={() => goToPage(index)}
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

        {variant === 'mobile' && (
          <ZoomControls zoom={zoom} onZoomOut={zoomOut} onZoomIn={zoomIn} onReset={resetZoom} />
        )}
      </div>
    </div>
  );
}
