'use client';

import { RotateCcw } from 'lucide-react';
import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import type { CardContent } from '@/features/cards/schema';
import type { UpdateContent } from './panels/identity-panel';

function clampFocus(value: number): number {
  return Math.round(Math.min(100, Math.max(0, value)) * 10) / 10;
}

function clampZoom(value: number): number {
  return Math.min(2.5, Math.max(1, Math.round(value * 100) / 100));
}

/**
 * Ajuste da foto de capa: arraste para escolher o ponto focal e use o controle
 * de zoom para aproximar. O mesmo enquadramento vale para o PDF e para a página web.
 */
export function CoverPhotoAdjuster({
  content,
  url,
  update,
}: {
  content: CardContent;
  url: string;
  update: UpdateContent;
}) {
  const { coverPhotoFocusX: x, coverPhotoFocusY: y, coverPhotoZoom: zoom } = content;
  const dragRef = useRef<{ startX: number; startY: number; originX: number; originY: number; width: number; height: number } | null>(null);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    const rect = event.currentTarget.getBoundingClientRect();
    dragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      originX: x,
      originY: y,
      width: rect.width || 1,
      height: rect.height || 1,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    const nextX = clampFocus(drag.originX - ((event.clientX - drag.startX) / drag.width) * 100);
    const nextY = clampFocus(drag.originY - ((event.clientY - drag.startY) / drag.height) * 100);
    update((current) => ({ ...current, coverPhotoFocusX: nextX, coverPhotoFocusY: nextY }));
  }

  function handlePointerUp() {
    dragRef.current = null;
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.shiftKey ? 10 : 3;
    let dx = 0;
    let dy = 0;
    if (event.key === 'ArrowLeft') dx = -step;
    else if (event.key === 'ArrowRight') dx = step;
    else if (event.key === 'ArrowUp') dy = -step;
    else if (event.key === 'ArrowDown') dy = step;
    else return;
    event.preventDefault();
    update((current) => ({
      ...current,
      coverPhotoFocusX: clampFocus(current.coverPhotoFocusX + dx),
      coverPhotoFocusY: clampFocus(current.coverPhotoFocusY + dy),
    }));
  }

  function reset() {
    update((current) => ({ ...current, coverPhotoFocusX: 50, coverPhotoFocusY: 50, coverPhotoZoom: 1 }));
  }

  return (
    <div className="mt-3 rounded-2xl border border-line bg-paper/60 p-3">
      <div className="flex items-start gap-3">
        <div
          role="application"
          tabIndex={0}
          aria-label="Arraste para ajustar o enquadramento da foto de capa"
          data-cover-adjust
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={handleKeyDown}
          className="relative h-28 w-20 shrink-0 cursor-grab touch-none select-none overflow-hidden rounded-xl border border-line bg-paper-strong outline-none ring-accent/30 focus-visible:ring-3 active:cursor-grabbing"
        >
          <img
            src={url}
            alt=""
            draggable={false}
            className="pointer-events-none h-full w-full object-cover"
            style={{
              objectPosition: `${x}% ${y}%`,
              transform: zoom > 1 ? `scale(${zoom})` : undefined,
              transformOrigin: `${x}% ${y}%`,
            }}
          />
          <span
            className="pointer-events-none absolute left-1/2 top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.35)]"
            aria-hidden="true"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[12px] font-semibold text-ink">Ajustar foto de capa</p>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-semibold text-muted transition hover:bg-ink/[0.05] hover:text-ink"
            >
              <RotateCcw className="size-3" aria-hidden="true" /> Centralizar
            </button>
          </div>
          <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
            Arraste a miniatura para escolher o ponto da foto que aparece no cartão (ou use as setas do teclado).
          </p>
          <label htmlFor="cover-zoom" className="mt-2 flex items-center justify-between text-[11px] font-medium text-muted">
            <span>Zoom</span>
            <span className="tabular-nums">{Math.round(zoom * 100)}%</span>
          </label>
          <input
            id="cover-zoom"
            type="range"
            min={1}
            max={2.5}
            step={0.05}
            value={zoom}
            onChange={(event) => {
              const next = clampZoom(Number(event.target.value));
              update((current) => ({ ...current, coverPhotoZoom: next }));
            }}
            className="mt-1 w-full accent-(--color-accent)"
          />
        </div>
      </div>
    </div>
  );
}
