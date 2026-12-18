'use client';

import { Check, ImagePlus, Images, Loader2, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import type { AssetRef, CardContent } from '@/features/cards/schema';
import { stockPhotosFor, STOCK_THEMES, type StockTheme, type StockUsage } from '@/features/cards/stock';
import { cn } from '@/lib/utils';
import { CoverPhotoAdjuster } from './cover-photo-adjuster';
import type { UpdateContent } from './panels/identity-panel';

const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

export type UploadResult = { ok: true; ref: AssetRef; url: string } | { ok: false; error: string };

/** Envia uma imagem do dispositivo para o cartão (usado pelo logo e pelos modais de foto). */
export async function uploadCardImageFile(cardId: string, usage: 'logo' | 'cover' | 'item', file: File | undefined): Promise<UploadResult> {
  if (!file) return { ok: false, error: 'Escolha uma imagem para enviar.' };
  if (!ACCEPTED.includes(file.type)) return { ok: false, error: 'Formato não aceito. Envie uma imagem JPG, PNG ou WebP.' };
  if (file.size > MAX_BYTES) return { ok: false, error: 'A imagem passa de 5 MB. Escolha um arquivo menor.' };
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
      return {
        ok: false,
        error: json && 'error' in json && json.error ? json.error : 'Não foi possível enviar a imagem agora. Tente novamente.',
      };
    }
    return { ok: true, ref: json.ref, url: json.url };
  } catch {
    return { ok: false, error: 'Não foi possível enviar a imagem. Verifique sua conexão e tente novamente.' };
  }
}

/** Grade do banco de fotos gratuitas com filtro por tema; usada nos modais de capa e item. */
export function StockGallery({
  cardId,
  usage,
  onPicked,
}: {
  cardId: string;
  usage: StockUsage;
  onPicked: (next: { ref: AssetRef; url: string }) => void;
}) {
  const [theme, setTheme] = useState<StockTheme | 'todos'>('todos');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const photos = stockPhotosFor(usage, theme);

  async function pick(photoId: string) {
    if (busyId) return;
    setBusyId(photoId);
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
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar fotos por tema">
        {[{ id: 'todos' as const, label: 'Todos' }, ...STOCK_THEMES].map((item) => {
          const active = theme === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTheme(item.id)}
              aria-pressed={active}
              className={cn(
                'inline-flex h-8 items-center rounded-full border px-3 text-[12px] font-semibold transition',
                active ? 'border-accent bg-accent text-white' : 'border-line bg-surface text-muted hover:border-ink/25 hover:text-ink',
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {error ? (
        <p role="alert" className="mt-2 rounded-xl border border-danger/20 bg-danger-soft px-3 py-2 text-[12px] font-medium text-danger">
          {error}
        </p>
      ) : null}
      {photos.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-line px-4 py-6 text-center text-[12.5px] text-muted">
          Nenhuma foto neste tema para este uso. Tente outro filtro.
        </p>
      ) : (
        <ul className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {photos.map((photo) => (
            <li key={photo.id} className="min-w-0">
              <button
                type="button"
                onClick={() => void pick(photo.id)}
                disabled={busyId !== null}
                aria-label={`Usar foto gratuita ${photo.label}`}
                title={`${photo.label} · Unsplash`}
                className="group block w-full overflow-hidden rounded-2xl border border-line bg-surface text-left transition hover:border-accent/60 hover:shadow-[0_12px_24px_-18px_rgba(20,16,12,0.45)] disabled:opacity-60"
              >
                <span className="relative block aspect-[4/3] overflow-hidden bg-paper-strong">
                  <img
                    src={`/samples/${photo.file}`}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-200 group-hover:scale-[1.03]"
                  />
                  {busyId === photo.id ? (
                    <span className="absolute inset-0 flex items-center justify-center bg-ink/45 text-white">
                      <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                    </span>
                  ) : null}
                </span>
                <span className="block px-2.5 py-2 text-[12px] font-semibold leading-tight text-ink">{photo.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3 text-[11px] leading-relaxed text-muted">
        Fotos livres do Unsplash — a escolhida é copiada para o seu cartão, como se você tivesse enviado.
      </p>
    </div>
  );
}

/** Modal de foto de capa: abas Ajustar (arrasto/zoom) e Banco gratuito + envio do dispositivo. */
export function CoverPhotoDialog({
  open,
  onOpenChange,
  cardId,
  content,
  currentUrl,
  update,
  onPicked,
  onRemove,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cardId: string;
  content: CardContent;
  currentUrl: string | null;
  update: UpdateContent;
  onPicked: (next: { ref: AssetRef; url: string }) => void;
  onRemove: () => void;
}) {
  const [tab, setTab] = useState<'adjust' | 'stock'>(currentUrl ? 'adjust' : 'stock');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError(null);
    const result = await uploadCardImageFile(cardId, 'cover', file);
    setUploading(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onPicked({ ref: result.ref, url: result.url });
    setTab('adjust');
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (uploading) return;
        onOpenChange(next);
      }}
    >
      <DialogContent className="max-w-2xl">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <Images className="size-5" aria-hidden="true" />
        </div>
        <DialogTitle className="mt-3 pr-8">Foto de capa</DialogTitle>
        <DialogDescription>
          Use uma foto gratuita, envie do dispositivo e arraste para ajustar o enquadramento no cartão.
        </DialogDescription>

        <div role="tablist" aria-label="Opções da foto de capa" className="mt-4 grid grid-cols-2 gap-1 rounded-xl border border-line bg-paper p-1">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'adjust'}
            disabled={!currentUrl || uploading}
            onClick={() => setTab('adjust')}
            className={cn(
              'h-9 rounded-lg text-[12.5px] font-bold transition disabled:opacity-40',
              tab === 'adjust' ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink',
            )}
          >
            Ajustar
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'stock'}
            disabled={uploading}
            onClick={() => setTab('stock')}
            className={cn(
              'h-9 rounded-lg text-[12.5px] font-bold transition disabled:opacity-40',
              tab === 'stock' ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink',
            )}
          >
            Banco gratuito
          </button>
        </div>

        {tab === 'adjust' ? (
          currentUrl ? (
            <div className="mt-4">
              <CoverPhotoAdjuster content={content} url={currentUrl} update={update} />
            </div>
          ) : (
            <p className="mt-4 rounded-2xl border border-dashed border-line px-4 py-8 text-center text-[13px] text-muted">
              Escolha uma foto no banco gratuito ou envie uma do dispositivo para começar o ajuste.
            </p>
          )
        ) : (
          <div className="mt-4">
            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={() => fileRef.current?.click()} disabled={uploading}>
                {uploading ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Upload aria-hidden="true" />}
                {uploading ? 'Enviando…' : 'Enviar do dispositivo'}
              </Button>
              <span className="text-[11.5px] text-muted">JPG, PNG ou WebP · até 5 MB</span>
            </div>
            {error ? (
              <p role="alert" className="mt-2 rounded-xl border border-danger/20 bg-danger-soft px-3 py-2 text-[12px] font-medium text-danger">
                {error}
              </p>
            ) : null}
            <div className="mt-3 max-h-[42dvh] overflow-y-auto pr-1">
              <StockGallery
                cardId={cardId}
                usage="cover"
                onPicked={(next) => {
                  onPicked(next);
                  setError(null);
                  setTab('adjust');
                }}
              />
            </div>
          </div>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-label="Enviar foto de capa"
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            void handleFile(file);
          }}
        />

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
          {currentUrl ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-muted hover:text-danger"
              onClick={() => {
                onRemove();
                onOpenChange(false);
              }}
            >
              <Trash2 aria-hidden="true" /> Remover foto
            </Button>
          ) : (
            <span />
          )}
          <Button type="button" size="md" onClick={() => onOpenChange(false)}>
            Concluir
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Modal de foto do item: banco gratuito em grade + envio do dispositivo. */
export function ItemPhotoDialog({
  open,
  onOpenChange,
  cardId,
  currentUrl,
  itemName,
  onPicked,
  onRemove,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cardId: string;
  currentUrl: string | null;
  itemName: string;
  onPicked: (next: { ref: AssetRef; url: string }) => void;
  onRemove: () => void;
}) {
  const [tab, setTab] = useState<'stock' | 'upload'>('stock');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError(null);
    const result = await uploadCardImageFile(cardId, 'item', file);
    setUploading(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    onPicked({ ref: result.ref, url: result.url });
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={(next) => (uploading ? undefined : onOpenChange(next))}>
      <DialogContent className="max-w-2xl">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <ImagePlus className="size-5" aria-hidden="true" />
        </div>
        <DialogTitle className="mt-3 pr-8">Foto do item</DialogTitle>
        <DialogDescription>
          {itemName.trim() ? `Escolha uma foto para “${itemName.trim()}”.` : 'Escolha uma foto gratuita ou envie uma imagem do dispositivo.'}
        </DialogDescription>

        {currentUrl ? (
          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-paper/60 p-3">
            <img src={currentUrl} alt="" className="size-16 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-[12.5px] font-semibold text-ink">
                <Check className="size-3.5 text-accent" aria-hidden="true" /> Foto atual
              </p>
              <p className="mt-0.5 text-[11.5px] text-muted">Você pode trocar escolhendo outra abaixo.</p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="shrink-0 text-muted hover:text-danger"
              onClick={() => {
                onRemove();
                onOpenChange(false);
              }}
            >
              <Trash2 aria-hidden="true" /> Remover
            </Button>
          </div>
        ) : null}

        <div role="tablist" aria-label="Opções da foto do item" className="mt-4 grid grid-cols-2 gap-1 rounded-xl border border-line bg-paper p-1">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'stock'}
            onClick={() => setTab('stock')}
            className={cn(
              'h-9 rounded-lg text-[12.5px] font-bold transition',
              tab === 'stock' ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink',
            )}
          >
            Banco gratuito
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'upload'}
            onClick={() => setTab('upload')}
            className={cn(
              'h-9 rounded-lg text-[12.5px] font-bold transition',
              tab === 'upload' ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink',
            )}
          >
            Enviar do dispositivo
          </button>
        </div>

        {tab === 'stock' ? (
          <div className="mt-4 max-h-[46dvh] overflow-y-auto pr-1">
            <StockGallery
              cardId={cardId}
              usage="item"
              onPicked={(next) => {
                onPicked(next);
                onOpenChange(false);
              }}
            />
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-dashed border-line bg-paper/50 px-5 py-8 text-center">
            <Button type="button" variant="secondary" size="md" onClick={() => fileRef.current?.click()} disabled={uploading}>
              {uploading ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Upload aria-hidden="true" />}
              {uploading ? 'Enviando…' : 'Escolher imagem do dispositivo'}
            </Button>
            <p className="mt-2 text-[11.5px] text-muted">JPG, PNG ou WebP · até 5 MB</p>
            {error ? (
              <p role="alert" className="mt-2 rounded-xl border border-danger/20 bg-danger-soft px-3 py-2 text-[12px] font-medium text-danger">
                {error}
              </p>
            ) : null}
          </div>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-label="Enviar foto do item"
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            void handleFile(file);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
