'use client';

import { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { checkSlugAvailabilityAction } from '@/actions/publications';
import { Button, buttonVariants } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import type { PublicationSnapshot } from '@/features/publications/schema';
import { normalizeSlugInput, SLUG_MAX, validateSlug } from '@/features/publications/slug';
import { copyText } from '@/lib/clipboard';
import { cn } from '@/lib/utils';
import { WhatsAppGlyph } from '@/templates/shared/action-icon';

export type PublishOutcome = { ok: true; wasUpdate: boolean } | { ok: false; error?: string };
export type UnpublishOutcome = { ok: true } | { ok: false; error: string };

interface AvailabilityCheck {
  slug: string;
  status: 'checking' | 'available' | 'taken' | 'error';
  message?: string;
}

/**
 * Diálogo "Compartilhar cartão": publica o snapshot da versão web, copia o link,
 * compartilha no WhatsApp, atualiza a página publicada e permite despublicar.
 * O componente é montado apenas quando o diálogo abre (o estado inicial vem das props).
 */
export function ShareCardDialog({
  open,
  onOpenChange,
  cardId,
  siteOrigin,
  suggestedSlug,
  businessName,
  publication,
  hasUnpublishedChanges,
  onPublish,
  onUnpublish,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cardId: string;
  siteOrigin: string;
  suggestedSlug: string;
  businessName: string;
  publication: PublicationSnapshot | null;
  hasUnpublishedChanges: boolean;
  onPublish: (slug: string) => Promise<PublishOutcome>;
  onUnpublish: () => Promise<UnpublishOutcome>;
}) {
  const base = siteOrigin.replace(/\/+$/, '');
  const hostLabel = base.replace(/^https?:\/\//, '');

  const [slugInput, setSlugInput] = useState(publication?.slug ?? normalizeSlugInput(suggestedSlug));
  const normalizedSlug = normalizeSlugInput(slugInput);
  const slugError = validateSlug(normalizedSlug);

  const [check, setCheck] = useState<AvailabilityCheck | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);
  const [busy, setBusy] = useState<'publish' | 'unpublish' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmUnpublish, setConfirmUnpublish] = useState(false);

  const availability = !publication && check?.slug === normalizedSlug ? check : null;

  // Verificação de disponibilidade do endereço com debounce.
  useEffect(() => {
    if (publication || slugError) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      setCheck({ slug: normalizedSlug, status: 'checking' });
      try {
        const result = await checkSlugAvailabilityAction({ slug: normalizedSlug, cardId });
        if (cancelled) return;
        if (!result.ok) {
          setCheck({ slug: normalizedSlug, status: 'error', message: result.error });
        } else {
          setCheck({ slug: normalizedSlug, status: result.available ? 'available' : 'taken' });
        }
      } catch {
        if (!cancelled) {
          setCheck({
            slug: normalizedSlug,
            status: 'error',
            message: 'Não foi possível verificar o endereço agora.',
          });
        }
      }
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [publication, normalizedSlug, slugError, cardId, retryNonce]);

  const canPublish =
    !publication &&
    !busy &&
    !slugError &&
    (availability?.status === 'available' || availability?.status === 'error');

  function handleSlugInput(value: string) {
    const cleaned = value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/-{2,}/g, '-')
      .replace(/^-+/, '')
      .slice(0, SLUG_MAX);
    setSlugInput(cleaned);
    setError(null);
  }

  async function handlePublishNew() {
    if (!canPublish) return;
    setBusy('publish');
    setError(null);
    try {
      const result = await onPublish(normalizedSlug);
      if (!result.ok) {
        if (result.error) setError(result.error);
        return;
      }
      toast.success('Página publicada! O link já está no ar.');
    } catch {
      setError('Não foi possível publicar a página agora. Tente novamente.');
    } finally {
      setBusy(null);
    }
  }

  async function handleUpdate() {
    if (!publication || busy) return;
    setBusy('publish');
    setError(null);
    try {
      const result = await onPublish(publication.slug);
      if (!result.ok) {
        if (result.error) setError(result.error);
        return;
      }
      toast.success('Página atualizada! O link já mostra a versão mais recente.');
    } catch {
      setError('Não foi possível atualizar a página agora. Tente novamente.');
    } finally {
      setBusy(null);
    }
  }

  async function handleUnpublish() {
    if (busy) return;
    setBusy('unpublish');
    setError(null);
    try {
      const result = await onUnpublish();
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setConfirmUnpublish(false);
      toast.success('Página despublicada. O link deixou de funcionar.');
    } catch {
      setError('Não foi possível despublicar a página agora. Tente novamente.');
    } finally {
      setBusy(null);
    }
  }

  async function handleCopy(url: string) {
    const ok = await copyText(url);
    if (!ok) {
      toast.error('Não foi possível copiar. Toque e segure no link para copiar manualmente.');
      return;
    }
    setCopied(true);
    toast.success('Link copiado!');
    setTimeout(() => setCopied(false), 2200);
  }

  function handleOpenChange(next: boolean) {
    if (busy) return;
    onOpenChange(next);
  }

  const publicUrl = publication ? `${base}/c/${publication.slug}` : '';
  const shareName = businessName.trim() || 'nossa loja';
  const shareMessage = publication ? `Olá! Aqui está o cartão digital de ${shareName}: ${publicUrl}` : '';
  const whatsappShareHref = publication ? `https://wa.me/?text=${encodeURIComponent(shareMessage)}` : '#';

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-lg">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <Globe className="size-5" aria-hidden="true" />
        </div>
        <DialogTitle className="mt-4 pr-8">{publication ? 'Compartilhar cartão' : 'Publicar link do cartão'}</DialogTitle>
        <DialogDescription>
          Uma página na web com os seus botões, contatos e catálogo — feita para abrir no celular sem depender de leitor de PDF.
        </DialogDescription>

        {error && (
          <div role="alert" className="mt-4 flex items-start gap-2.5 rounded-2xl border border-danger/20 bg-danger-soft px-4 py-3 text-[13px] leading-relaxed text-danger">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {publication ? (
          <>
            <div className="mt-5 rounded-2xl border border-accent/20 bg-accent-soft/55 p-4">
              <div className="flex items-center gap-2 text-[11.5px] font-extrabold uppercase tracking-[0.12em] text-accent">
                <span className="flex size-5 items-center justify-center rounded-full bg-accent text-white" aria-hidden="true">
                  <Check className="size-3" />
                </span>
                Página publicada
              </div>
              <p className="mt-2 break-all text-[15px] font-bold leading-snug text-ink">{publicUrl}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Toque em “Copiar link” e envie para os seus clientes. No celular, os botões abrem direto no navegador.
              </p>
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              <Button size="lg" onClick={() => void handleCopy(publicUrl)}>
                {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                {copied ? 'Link copiado!' : 'Copiar link'}
              </Button>
              <a
                href={publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ variant: 'secondary', size: 'lg' }), 'w-full')}
              >
                <ExternalLink aria-hidden="true" /> Abrir página
              </a>
            </div>

            <a
              href={whatsappShareHref}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'mt-2 w-full')}
            >
              <WhatsAppGlyph className="size-[18px]" aria-hidden="true" /> Compartilhar no WhatsApp
            </a>

            <div
              className={cn(
                'mt-4 rounded-2xl border p-4',
                hasUnpublishedChanges ? 'border-[#e8b04b]/50 bg-[#fff4dc]' : 'border-line bg-paper/60',
              )}
            >
              {hasUnpublishedChanges ? (
                <>
                  <p className="flex items-start gap-2.5 text-[13px] leading-relaxed text-[#6b4608]">
                    <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    <span>
                      <strong className="font-bold">Você alterou o cartão depois de publicar.</strong> A página no ar ainda mostra a versão anterior.
                    </span>
                  </p>
                  <Button
                    variant="secondary"
                    size="md"
                    className="mt-3 w-full border-[#e8b04b]/50 bg-white/70"
                    onClick={() => void handleUpdate()}
                    disabled={busy !== null}
                  >
                    {busy === 'publish' ? <Spinner label="Atualizando página" /> : <RefreshCw aria-hidden="true" />}
                    {busy === 'publish' ? 'Atualizando página…' : 'Atualizar página publicada'}
                  </Button>
                </>
              ) : (
                <p className="flex items-start gap-2 text-[13px] leading-relaxed text-muted">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                  A página no ar está com a versão mais recente do cartão.
                </p>
              )}
            </div>

            <div className="mt-5 border-t border-line pt-4">
              {!confirmUnpublish ? (
                <button
                  type="button"
                  onClick={() => setConfirmUnpublish(true)}
                  disabled={busy !== null}
                  className="text-[12.5px] font-semibold text-muted underline decoration-line underline-offset-4 transition hover:text-danger disabled:opacity-50"
                >
                  Despublicar página
                </button>
              ) : (
                <div className="rounded-2xl border border-danger/20 bg-danger-soft p-4">
                  <p className="text-[13px] font-semibold leading-relaxed text-danger">
                    Tirar a página do ar? O link deixa de funcionar para os seus clientes.
                  </p>
                  <div className="mt-3 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <Button variant="ghost" size="sm" onClick={() => setConfirmUnpublish(false)} disabled={busy !== null}>
                      Cancelar
                    </Button>
                    <Button variant="danger" size="sm" onClick={() => void handleUnpublish()} disabled={busy !== null}>
                      {busy === 'unpublish' ? <Spinner label="Despublicando" /> : <Trash2 aria-hidden="true" />}
                      {busy === 'unpublish' ? 'Despublicando…' : 'Despublicar'}
                    </Button>
                  </div>
                </div>
              )}
              <p className="mt-3 text-[11.5px] leading-relaxed text-muted">
                Para trocar o endereço, despublique e publique de novo. O PDF continua disponível para baixar quando quiser.
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="mt-6">
              <label htmlFor="share-slug" className="block text-[13px] font-semibold text-ink">
                Endereço da sua página
              </label>
              <div
                className={cn(
                  'mt-1.5 flex items-center overflow-hidden rounded-xl border bg-surface transition focus-within:ring-3',
                  slugError && slugInput.length > 0
                    ? 'border-danger focus-within:ring-danger/15'
                    : 'border-line focus-within:border-accent focus-within:ring-accent/15',
                )}
              >
                <span className="max-w-[52%] shrink-0 truncate border-r border-line bg-paper/70 px-3 py-3.5 text-[12px] font-medium text-muted">
                  {hostLabel}/c/
                </span>
                <input
                  id="share-slug"
                  value={slugInput}
                  onChange={(event) => handleSlugInput(event.target.value)}
                  onBlur={() => setSlugInput(normalizeSlugInput(slugInput))}
                  placeholder="seu-negocio"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  maxLength={SLUG_MAX}
                  disabled={busy !== null}
                  aria-invalid={Boolean(slugError && slugInput.length > 0) || availability?.status === 'taken'}
                  className="h-12 min-w-0 flex-1 bg-transparent px-3 text-[15px] font-bold text-ink outline-none placeholder:font-medium placeholder:text-muted/50"
                />
              </div>
              <div className="mt-2 min-h-[20px]" aria-live="polite">
                {slugError ? (
                  <p role="alert" className={cn('text-xs font-medium leading-relaxed', slugInput.length > 0 ? 'text-danger' : 'text-muted')}>
                    {slugInput.length === 0 ? 'Digite um endereço ou use a sugestão acima.' : slugError}
                  </p>
                ) : availability?.status === 'taken' ? (
                  <p role="alert" className="text-xs font-semibold leading-relaxed text-danger">
                    Esse endereço já está em uso. Tente outro.
                  </p>
                ) : availability?.status === 'available' ? (
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-accent">
                    <CheckCircle2 className="size-3.5" aria-hidden="true" /> Endereço disponível
                  </p>
                ) : availability?.status === 'checking' || availability === null ? (
                  <p className="flex items-center gap-1.5 text-xs text-muted">
                    {availability?.status === 'checking' ? <Spinner className="size-3.5" label="Verificando endereço" /> : null}
                    Verificando disponibilidade…
                  </p>
                ) : availability?.status === 'error' ? (
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-relaxed text-[#8a5a09]">
                    {availability.message ?? 'Não foi possível verificar o endereço agora.'} Você ainda pode tentar publicar.
                    <button
                      type="button"
                      onClick={() => setRetryNonce((value) => value + 1)}
                      className="font-semibold underline underline-offset-2 hover:text-ink"
                    >
                      Verificar de novo
                    </button>
                  </p>
                ) : null}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Use letras minúsculas, números e hífen (de 3 a 40 caracteres). O endereço fica fixo depois de publicado.
              </p>
            </div>

            <div className="mt-5 rounded-2xl bg-paper/70 px-4 py-3 text-[12.5px] leading-relaxed text-muted">
              A página publicada é um retrato do cartão neste momento. Se você editar depois, nada muda no ar até tocar em “Atualizar página publicada”.
            </div>

            <Button size="lg" className="mt-5 w-full" onClick={() => void handlePublishNew()} disabled={!canPublish}>
              {busy === 'publish' ? <Spinner label="Publicando página" /> : <Globe aria-hidden="true" />}
              {busy === 'publish' ? 'Publicando página…' : 'Publicar página'}
            </Button>

            <p className="mt-3 text-center text-[11.5px] leading-relaxed text-muted">
              O PDF continua disponível para baixar. Publicar o link é opcional e gratuito.
            </p>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
