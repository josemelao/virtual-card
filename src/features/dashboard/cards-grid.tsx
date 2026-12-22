'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { Check, Copy, Download, Globe, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { deleteCardAction, duplicateCardAction } from '@/actions/cards';
import { Button, buttonVariants } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { SegmentsLabel } from '@/features/dashboard/segments-label';
import type { CardRecord } from '@/features/cards/schema';
import { buildPdfFilename } from '@/features/cards/format';
import { validateForExport } from '@/features/cards/validate';
import { ScaledPage } from '@/features/preview/scaled-page';
import { copyText } from '@/lib/clipboard';
import { cn } from '@/lib/utils';
import { RenderPage } from '@/templates/card-document';
import { buildCardRenderModel } from '@/templates/render-model';
import { textScaleCssVars } from '@/templates/text-scale';
import { getFamilyOrFallback, resolveFinishKey } from '@/templates/registry';

export interface DashboardItem {
  card: CardRecord;
  assetUrls: Record<string, string>;
  publication: { slug: string; publishedAt: string } | null;
}

type PendingAction = 'download' | 'duplicate' | 'delete';

/** Atalho do cartão publicado: abre a página web ou copia o link. */
function PublishedPill({ slug, name }: { slug: string; name: string }) {
  const [copied, setCopied] = useState(false);
  const href = `/c/${slug}`;

  async function copy() {
    const ok = await copyText(`${window.location.origin}${href}`);
    if (!ok) {
      toast.error('Não foi possível copiar o link. Abra a página e copie pela barra de endereço.');
      return;
    }
    setCopied(true);
    toast.success('Link copiado!');
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mt-2 flex items-center gap-1.5">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        title={`Abrir página publicada de ${name}`}
        className="inline-flex min-w-0 flex-1 items-center gap-1.5 rounded-lg border-2 border-ink/15 bg-accent-soft/60 px-2.5 py-1.5 text-[11.5px] font-bold text-accent-strong transition hover:border-ink/40"
      >
        <Globe className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">/c/{slug}</span>
      </a>
      <button
        type="button"
        onClick={() => void copy()}
        aria-label={`Copiar link público de ${name}`}
        title="Copiar link"
        className="flex size-7 shrink-0 items-center justify-center rounded-lg border-2 border-ink/15 bg-surface text-muted transition hover:border-ink/40 hover:text-ink"
      >
        {copied ? <Check className="size-3.5 text-accent" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
      </button>
    </div>
  );
}

function formatUpdatedAt(iso: string): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', timeZone: 'America/Sao_Paulo' })
      .format(new Date(iso))
      .replace('.', '');
  } catch {
    return '';
  }
}

function CardCoverPreview({ card, assetUrls }: { card: CardRecord; assetUrls: Record<string, string> }) {
  const family = getFamilyOrFallback(card.familyKey);
  const finishKey = resolveFinishKey(family, card.finishKey);
  const model = useMemo(
    () => buildCardRenderModel({ ...card, familyKey: family.key, finishKey }, assetUrls),
    [card, family.key, finishKey, assetUrls],
  );
  const coverPage = model.pages[0];

  return (
    <div className="relative overflow-hidden rounded-[14px] bg-paper-strong ring-2 ring-ink shadow-[4px_4px_0_var(--color-ink)] transition duration-200 group-hover:-translate-y-1 group-hover:shadow-[6px_6px_0_var(--color-vermilion)]" data-card-cover>
      <ScaledPage fit="width">
        <div style={textScaleCssVars(model.textScale)} data-text-scale={model.textScale}>
          <RenderPage family={family} model={model} page={coverPage} />
        </div>
      </ScaledPage>
      {card.content.businessName.trim().length < 2 && (
        <span className="absolute left-3 top-3 rounded-md border border-ink bg-sun px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-ink">
          Rascunho
        </span>
      )}
    </div>
  );
}

export function CardsGrid({ items }: { items: DashboardItem[] }) {
  const router = useRouter();
  const [pending, setPending] = useState<Record<string, PendingAction | undefined>>({});
  const [deleteTarget, setDeleteTarget] = useState<DashboardItem | null>(null);

  const isPending = (id: string, action?: PendingAction) => {
    const current = pending[id];
    if (!current) return false;
    return action ? current === action : true;
  };

  async function downloadPdf(card: CardRecord) {
    if (isPending(card.id)) return;
    const issues = validateForExport({ content: card.content });
    if (issues.length > 0) {
      toast.error('Este cartão ainda tem pendências. Abra o editor para completar antes de baixar.');
      return;
    }
    setPending((prev) => ({ ...prev, [card.id]: 'download' }));
    try {
      const response = await fetch(`/api/cards/${card.id}/pdf`, { method: 'POST', credentials: 'same-origin' });
      if (!response.ok) {
        const json = (await response.json().catch(() => null)) as { error?: string } | null;
        toast.error(json?.error ?? 'Não foi possível gerar o PDF agora. Tente novamente.');
        return;
      }
      const blob = await response.blob();
      const headerName = response.headers.get('X-Pdf-Filename');
      const filename = headerName ? decodeURIComponent(headerName) : buildPdfFilename(card.content.businessName);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      anchor.rel = 'noopener';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      toast.success('PDF pronto! Agora é só enviar para os seus clientes.');
    } catch {
      toast.error('Não foi possível gerar o PDF agora. Verifique sua conexão e tente novamente.');
    } finally {
      setPending((prev) => ({ ...prev, [card.id]: undefined }));
    }
  }

  async function duplicate(card: CardRecord) {
    if (isPending(card.id)) return;
    setPending((prev) => ({ ...prev, [card.id]: 'duplicate' }));
    try {
      const result = await duplicateCardAction(card.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success('Cópia criada! Ela já aparece aqui na lista.');
      router.refresh();
    } catch {
      toast.error('Não foi possível duplicar o cartão agora. Tente novamente.');
    } finally {
      setPending((prev) => ({ ...prev, [card.id]: undefined }));
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const card = deleteTarget.card;
    if (isPending(card.id)) return;
    setPending((prev) => ({ ...prev, [card.id]: 'delete' }));
    try {
      const result = await deleteCardAction(card.id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success('Cartão excluído.');
      setDeleteTarget(null);
      router.refresh();
    } catch {
      toast.error('Não foi possível excluir o cartão agora. Tente novamente.');
    } finally {
      setPending((prev) => ({ ...prev, [card.id]: undefined }));
    }
  }

  return (
    <>
      <ul className="mt-9 grid grid-cols-1 gap-x-5 gap-y-9 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map(({ card, assetUrls, publication }) => {
          const name = card.content.businessName.trim() || 'Novo cartão';
          const busy = pending[card.id];
          const updated = formatUpdatedAt(card.updatedAt);
          return (
            <li key={card.id} className="min-w-0">
              <article className="group flex min-w-0 flex-col" aria-label={name}>
                <div className="relative">
                  <CardCoverPreview card={card} assetUrls={assetUrls} />
                  {/* Overlay irmão da prévia (não envolve os links internos do cartão, evitando âncoras aninhadas). */}
                  <Link
                    href={`/cartoes/${card.id}`}
                    className="absolute inset-0 z-10 rounded-[14px] outline-none focus-visible:ring-3 focus-visible:ring-accent/40"
                    aria-label={`Editar ${name}`}
                  />
                </div>

                <div className="mt-3.5 min-w-0 px-0.5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="min-w-0 truncate font-display text-[21px] font-semibold leading-tight tracking-[-0.015em] text-ink">{name}</h2>
                  </div>
                  <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[12.5px] text-muted">
                    <SegmentsLabel segment={card.segment} />
                    {updated && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Atualizado em {updated}</span>
                      </>
                    )}
                  </p>
                  {publication && <PublishedPill slug={publication.slug} name={name} />}
                </div>

                <div className="mt-3 flex items-center gap-1.5 px-0.5">
                  <Link href={`/cartoes/${card.id}`} className={cn(buttonVariants({ variant: 'secondary', size: 'sm' }), 'flex-1')}>
                    <Pencil aria-hidden="true" /> Editar
                  </Link>
                  <Button
                    variant="secondary"
                    size="icon"
                    aria-label={`Baixar PDF de ${name}`}
                    title="Baixar PDF"
                    onClick={() => void downloadPdf(card)}
                    disabled={Boolean(busy)}
                    className="rounded-lg"
                  >
                    {isPending(card.id, 'download') ? <Spinner label="Gerando PDF" /> : <Download aria-hidden="true" />}
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    aria-label={`Duplicar ${name}`}
                    title="Duplicar cartão"
                    onClick={() => void duplicate(card)}
                    disabled={Boolean(busy)}
                    className="rounded-lg"
                  >
                    {isPending(card.id, 'duplicate') ? <Spinner label="Duplicando" /> : <Copy aria-hidden="true" />}
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    aria-label={`Excluir ${name}`}
                    title="Excluir cartão"
                    onClick={() => setDeleteTarget({ card, assetUrls, publication })}
                    disabled={Boolean(busy)}
                    className="rounded-lg text-muted hover:border-danger/30 hover:text-danger"
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </article>
            </li>
          );
        })}

        <li className="min-w-0">
          <Link
            href="/cartoes/novo"
            className="flex aspect-[9/16] w-full flex-col items-center justify-center gap-2 self-start rounded-[14px] border-2 border-dashed border-ink/45 bg-surface px-4 text-center shadow-[4px_4px_0_rgba(27,23,19,0.25)] transition hover:border-ink hover:shadow-[6px_6px_0_var(--color-vermilion)]"
          >
            <span className="flex size-12 items-center justify-center rounded-xl border-2 border-ink bg-vermilion text-paper">
              <Plus className="size-5" aria-hidden="true" />
            </span>
            <span className="mt-1 font-display text-[20px] font-semibold leading-tight text-ink">Criar outro cartão</span>
            <span className="max-w-[24ch] text-[12.5px] leading-relaxed text-muted">Para outra promoção, outra marca ou outro negócio.</span>
          </Link>
        </li>
      </ul>

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(open) => (!open && !isPending(deleteTarget?.card.id ?? '', 'delete') ? setDeleteTarget(null) : undefined)}>
        <DialogContent className="max-w-md">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-danger-soft text-danger">
            <Trash2 className="size-5" aria-hidden="true" />
          </div>
          <DialogTitle className="mt-4">Excluir “{deleteTarget?.card.content.businessName.trim() || 'Novo cartão'}”?</DialogTitle>
          <DialogDescription>
            O cartão e as imagens enviadas serão apagados de vez. Essa ação não pode ser desfeita.
          </DialogDescription>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <Button variant="ghost" size="md" disabled={isPending(deleteTarget?.card.id ?? '', 'delete')}>
                Cancelar
              </Button>
            </DialogClose>
            <Button
              variant="danger"
              size="md"
              onClick={() => void confirmDelete()}
              disabled={isPending(deleteTarget?.card.id ?? '', 'delete')}
            >
              {isPending(deleteTarget?.card.id ?? '', 'delete') ? <Spinner label="Excluindo" /> : <Trash2 aria-hidden="true" />}
              Excluir cartão
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}


