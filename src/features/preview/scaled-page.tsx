'use client';

import type { ReactNode } from 'react';
import { useElementSize } from '@/features/preview/use-element-size';
import { cn } from '@/lib/utils';

/**
 * Exibe uma página 1080×1920 reduzida para caber no contêiner.
 * - fit="contain": cabe inteira (largura e altura disponíveis).
 * - fit="width": ocupa a largura e mantém a proporção 9:16.
 * - zoom: amplia a página além do "caber" (com rolagem no contêiner).
 * Links internos são desativados na pré-visualização para não navegar.
 */
export function ScaledPage({
  children,
  fit = 'contain',
  zoom = 1,
  className,
  maxWidth,
  onClick,
}: {
  children: ReactNode;
  fit?: 'contain' | 'width';
  zoom?: number;
  className?: string;
  maxWidth?: number;
  onClick?: () => void;
}) {
  const [ref, size] = useElementSize<HTMLDivElement>();

  const baseScale =
    fit === 'contain'
      ? Math.max(0, Math.min(size.width / 1080, size.height / 1920))
      : Math.max(0, Math.min(size.width, maxWidth ?? 1080) / 1080);
  const scale = baseScale * Math.max(1, zoom);

  const width = 1080 * scale;
  const height = 1920 * scale;
  const zoomed = zoom > 1;

  return (
    <div
      ref={ref}
      data-preview-zoom={zoom}
      className={cn(
        'min-h-0 min-w-0',
        fit === 'width' ? 'block w-full overflow-hidden' : zoomed ? 'overflow-auto' : 'flex overflow-hidden',
        className,
      )}
      onClickCapture={(event) => {
        const target = event.target as HTMLElement | null;
        // Bloqueia apenas os links que estão DENTRO da página; links externos que envolvem a prévia continuam funcionando.
        if (target?.closest('.pdf-preview-scaler a')) {
          event.preventDefault();
          event.stopPropagation();
        }
        if (onClick) onClick();
      }}
    >
      {size.width > 0 && scale > 0 ? (
        <div
          className="flex shrink-0 items-center justify-center"
          style={{ width: Math.max(size.width, width), height: Math.max(size.height, height) }}
        >
          <div
            className="pdf-preview-frame shrink-0"
            style={{ width, height, borderRadius: fit === 'width' ? 0 : undefined }}
          >
            <div className="pdf-preview-scaler" style={{ transform: `scale(${scale})` }} aria-hidden={onClick ? undefined : true}>
              {children}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
