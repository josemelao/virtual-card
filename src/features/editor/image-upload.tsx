'use client';

import { ImagePlus, Loader2, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import type { AssetRef } from '@/features/cards/schema';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];

export function ImageUpload({
  cardId,
  usage,
  value,
  url,
  onChange,
  label,
  hint,
  compact = false,
  previewClassName,
}: {
  cardId: string;
  usage: 'logo' | 'cover' | 'item';
  value: AssetRef | null;
  url?: string | null;
  onChange: (next: { ref: AssetRef; url: string } | null) => void;
  label: string;
  hint?: string;
  compact?: boolean;
  previewClassName?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (!ACCEPTED.includes(file.type)) {
      setError('Formato não aceito. Envie uma imagem JPG, PNG ou WebP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('A imagem passa de 5 MB. Escolha um arquivo menor.');
      return;
    }

    setUploading(true);
    try {
      const body = new FormData();
      body.set('file', file);
      body.set('cardId', cardId);
      body.set('usage', usage);
      const response = await fetch('/api/uploads', { method: 'POST', body });
      const json = (await response.json().catch(() => null)) as
        | { ok: true; ref: AssetRef; url: string }
        | { ok: false; error?: string }
        | null;
      if (!response.ok || !json || !json.ok) {
        setError(json && 'error' in json && json.error ? json.error : 'Não foi possível enviar a imagem agora. Tente novamente.');
        return;
      }
      onChange({ ref: json.ref, url: json.url });
    } catch {
      setError('Não foi possível enviar a imagem. Verifique sua conexão e tente novamente.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div className={cn('min-w-0', compact ? 'flex items-center gap-3' : 'space-y-2')}>
      {value && url ? (
        <div className={cn('flex items-center gap-3', compact ? 'contents' : '')}>
          <div
            className={cn(
              'flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-line bg-paper-strong/50',
              usage === 'logo' ? 'size-16 p-2' : compact ? 'size-16' : 'h-28 w-full',
              previewClassName,
            )}
          >
            <img src={url} alt={`Prévia de ${label.toLowerCase()}`} className={cn('h-full w-full', usage === 'logo' ? 'object-contain' : 'object-cover')} />
          </div>
          <div className={cn('flex flex-wrap gap-2', compact ? 'flex-col' : '')}>
            <Button variant="secondary" size="sm" onClick={() => inputRef.current?.click()} disabled={uploading}>
              {uploading ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Upload aria-hidden="true" />}
              Trocar
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onChange(null)} disabled={uploading} className="text-muted hover:text-danger">
              <Trash2 aria-hidden="true" /> Remover
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className={cn(
            'flex w-full items-center justify-center gap-2.5 rounded-2xl border border-dashed border-line bg-surface px-4 text-sm font-semibold text-muted transition hover:border-accent/50 hover:bg-accent-soft/40 hover:text-accent-strong disabled:cursor-wait disabled:opacity-70',
            compact ? 'h-16 justify-start' : 'h-28 flex-col gap-1.5',
          )}
        >
          {uploading ? <Loader2 className="size-5 animate-spin text-accent" aria-hidden="true" /> : <ImagePlus className="size-5 text-accent" aria-hidden="true" />}
          <span>{uploading ? 'Enviando imagem…' : label}</span>
          {!compact && !uploading && <span className="text-[11px] font-medium text-muted/80">JPG, PNG ou WebP · até 5 MB</span>}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => void handleFile(event.target.files?.[0])}
      />

      {hint && !compact ? <p className="text-xs leading-relaxed text-muted">{hint}</p> : null}
      {error ? (
        <p role="alert" className="text-xs font-medium leading-relaxed text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
