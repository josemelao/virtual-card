'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { Copy, Download, Pencil, Plus, Trash2 } from 'lucide-react';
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
import { cn } from '@/lib/utils';
import { RenderPage } from '@/templates/card-document';
import { buildCardRenderModel } from '@/templates/render-model';
import { getFamilyOrFallback, resolveFinishKey } from '@/templates/registry';

export interface DashboardItem {
  card: CardRecord;
  assetUrls: Record<string, string>;
}

type PendingAction = 'download' | 'duplicate' | 'delete';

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
    <div className="relative overflow-hidden rounded-[22px] border border-line bg-paper-strong shadow-[0_16px_34px_-24px_rgba(30,27,23,0.55)] transition duration-200 group-hover:-translate-y-1 group-hover:shadow-[0_24px_44px_-24px_rgba(30,27,23,0.6)]">
      <ScaledPage fit="width">
        <RenderPage family={family} model={model} page={coverPage} />
      </ScaledPage>
      {card.content.businessName.trim().length < 2 && (
        <span className="absolute left-3 top-3 rounded-full bg-surface/95 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-[#8a5a09] shadow-sm">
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
        {items.map(({ card, assetUrls }) => {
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
                    className="absolute inset-0 z-10 rounded-[22px] outline-none focus-visible:ring-3 focus-visible:ring-accent/40"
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
                    className="rounded-full"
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
                    className="rounded-full"
                  >
                    {isPending(card.id, 'duplicate') ? <Spinner label="Duplicando" /> : <Copy aria-hidden="true" />}
                  </Button>
                  <Button
                    variant="secondary"
                    size="icon"
                    aria-label={`Excluir ${name}`}
                    title="Excluir cartão"
                    onClick={() => setDeleteTarget({ card, assetUrls })}
                    disabled={Boolean(busy)}
                    className="rounded-full text-muted hover:border-danger/30 hover:text-danger"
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
            className="flex h-full min-h-[300px] flex-col items-center justify-center gap-2 rounded-[22px] border border-dashed border-line bg-surface/40 px-5 text-center transition hover:border-accent/50 hover:bg-surface/80"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-accent-soft text-accent">
              <Plus className="size-5" aria-hidden="true" />
            </span>
            <span className="mt-1 font-display text-[20px] font-semibold text-ink">Criar outro cartão</span>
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


