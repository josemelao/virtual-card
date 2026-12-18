'use client';

import { RotateCcw } from 'lucide-react';
import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import type { CardContent } from '@/features/cards/schema';
import type { UpdateContent } from './panels/identity-panel';
import { cn } from '@/lib/utils';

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
  className,
}: {
  content: CardContent;
  url: string;
  update: UpdateContent;
  className?: string;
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
    <div className={cn('rounded-2xl border border-line bg-paper/60 p-3', className)}>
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
        className="relative mx-auto h-[min(44dvh,320px)] min-h-[200px] w-full max-w-[500px] cursor-grab touch-none select-none overflow-hidden rounded-2xl border border-line bg-paper-strong outline-none ring-accent/30 focus-visible:ring-3 active:cursor-grabbing"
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
          className="pointer-events-none absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.35)]"
          aria-hidden="true"
        />
      </div>
      <div className="mx-auto mt-3 max-w-[500px] space-y-2">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="cover-zoom" className="text-[12px] font-semibold text-ink">
            Zoom <span className="font-medium tabular-nums text-muted">{Math.round(zoom * 100)}%</span>
          </label>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11.5px] font-semibold text-muted transition hover:bg-ink/[0.05] hover:text-ink"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" /> Centralizar
          </button>
        </div>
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
          className="w-full accent-(--color-accent)"
        />
        <p className="text-[11.5px] leading-relaxed text-muted">
          Arraste a foto para escolher o ponto focal (ou use as setas do teclado). O enquadramento vale para o PDF e para a página web.
        </p>
      </div>
    </div>
  );
}
