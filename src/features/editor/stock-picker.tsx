'use client';

import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import type { AssetRef } from '@/features/cards/schema';
import { stockPhotosFor, type StockUsage } from '@/features/cards/stock';
import { cn } from '@/lib/utils';

/**
 * Mini banco de fotos gratuitas (Unsplash) para capa ou item do catálogo.
 * Ao escolher, o servidor copia a imagem para a pasta privada do cartão.
 */
export function StockPicker({
  cardId,
  usage,
  onPicked,
  dense = false,
  className,
}: {
  cardId: string;
  usage: StockUsage;
  onPicked: (next: { ref: AssetRef; url: string }) => void;
  dense?: boolean;
  className?: string;
}) {
  const photos = stockPhotosFor(usage);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function pick(photoId: string) {
    if (busy) return;
    setBusy(photoId);
    setError(null);
    try {
      const response = await fetch('/api/uploads/stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cardId, usage, stockId: photoId }),
      });
      const json = (await response.json().catch(() => null)) as
        | { ok: true; ref: AssetRef; url: string }
        | { ok: false; error?: string }
        | null;
      if (!response.ok || !json || !json.ok) {
        setError(json && 'error' in json && json.error ? json.error : 'Não foi possível usar a foto agora. Tente novamente.');
        return;
      }
      onPicked({ ref: json.ref, url: json.url });
    } catch {
      setError('Não foi possível usar a foto agora. Verifique sua conexão e tente novamente.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <details className={cn('group mt-2.5 rounded-xl border border-line/80 bg-paper/50 px-3 py-2', className)}>
      <summary className="cursor-pointer list-none text-[12px] font-semibold text-accent marker:hidden [&::-webkit-details-marker]:hidden">
        <span className="underline decoration-accent/30 underline-offset-2 group-open:no-underline">
          {usage === 'cover' ? 'Usar foto gratuita de capa' : 'Usar foto gratuita'}
        </span>
        <span className="ml-1 font-normal text-muted">(banco Unsplash)</span>
      </summary>
      <div className="mt-2 flex gap-2 overflow-x-auto pb-1.5" role="group" aria-label="Banco de imagens gratuitas">
        {photos.map((photo) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => void pick(photo.id)}
            disabled={busy !== null}
            aria-label={`Usar foto gratuita ${photo.label}`}
            title={`${photo.label} · Unsplash`}
            className={cn(
              'group/thumb relative shrink-0 overflow-hidden rounded-xl border border-line bg-paper-strong transition hover:border-accent/60 disabled:opacity-60',
              dense ? 'size-12' : 'size-16',
            )}
          >
            <img src={`/samples/${photo.file}`} alt="" className="h-full w-full object-cover transition group-hover/thumb:scale-105" loading="lazy" />
            {busy === photo.id ? (
              <span className="absolute inset-0 flex items-center justify-center bg-ink/45 text-white">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              </span>
            ) : null}
          </button>
        ))}
      </div>
      {error ? (
        <p role="alert" className="mt-1 text-[11.5px] font-medium leading-relaxed text-danger">
          {error}
        </p>
      ) : (
        <p className="mt-1 text-[11px] leading-relaxed text-muted">As fotos são copiadas para o seu cartão, como se você tivesse enviado.</p>
      )}
    </details>
  );
}
