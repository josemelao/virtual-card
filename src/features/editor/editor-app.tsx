'use client';

import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Download,
  Globe,
  Info,
  MousePointerClick,
  Palette,
  Smartphone,
  Store,
  TriangleAlert,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { saveCardAction } from '@/actions/cards';
import { publishCardAction, unpublishCardAction } from '@/actions/publications';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { buildPdfFilename } from '@/features/cards/format';
import type { CardRecord, CardContent, Segment } from '@/features/cards/schema';
import { resolveQuickAction } from '@/features/cards/links';
import { validateForExport, type ExportIssue, type ExportSection } from '@/features/cards/validate';
import { IssuesDialog } from '@/features/editor/issues-dialog';
import { ActionsPanel } from '@/features/editor/panels/actions-panel';
import { CatalogPanel } from '@/features/editor/panels/catalog-panel';
import { IdentityPanel } from '@/features/editor/panels/identity-panel';
import { InfoPanel } from '@/features/editor/panels/info-panel';
import { ModelPanel } from '@/features/editor/panels/model-panel';
import { PreviewStage } from '@/features/editor/preview-stage';
import { ShareCardDialog, type PublishOutcome, type UnpublishOutcome } from '@/features/editor/share-card-dialog';
import { useAutosave, type SaveResult } from '@/features/editor/use-autosave';
import type { PublicationSnapshot } from '@/features/publications/schema';
import { suggestSlug } from '@/features/publications/slug';
import { isPublicationInSync } from '@/features/publications/sync';
import { cn } from '@/lib/utils';
import { buildCardRenderModel } from '@/templates/render-model';
import { getFamilyOrFallback, resolveFinishKey } from '@/templates/registry';

type TabId = 'modelo' | 'identidade' | 'botoes' | 'catalogo' | 'informacoes';

const TABS: { id: TabId; label: string; icon: typeof Palette }[] = [
  { id: 'modelo', label: 'Modelo', icon: Palette },
  { id: 'identidade', label: 'Identidade', icon: Store },
  { id: 'informacoes', label: 'Informações', icon: Info },
  { id: 'botoes', label: 'Botões', icon: MousePointerClick },
  { id: 'catalogo', label: 'Catálogo', icon: BookOpen },
];

const SECTION_TAB: Record<ExportSection, TabId> = {
  identity: 'identidade',
  actions: 'botoes',
  catalog: 'catalogo',
  info: 'informacoes',
};

function fieldIdForIssue(issue: ExportIssue): string | null {
  if (issue.path === 'businessName') return 'identity-name';
  if (issue.path === 'address') return 'info-address';
  if (issue.path === 'catalog.title') return 'catalog-title';
  const action = /^actions\.([a-z0-9-]+)\.(value|label)$/.exec(issue.path);
  if (action) return `action-${action[1]}-${action[2]}`;
  const category = /^catalog\.categories\.([^.]+)\.name$/.exec(issue.path);
  if (category) return `category-name-${category[1]}`;
  const item = /^catalog\.categories\.([^.]+)\.items\.([^.]+)\.name$/.exec(issue.path);
  if (item) return `item-name-${item[2]}`;
  return null;
}

function formatSavedTime(iso: string | null): string | null {
  if (!iso) return null;
  try {
    return new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  } catch {
    return null;
  }
}

export function EditorApp({
  card,
  assetUrls: initialAssetUrls,
  initialPublication,
  siteOrigin,
}: {
  card: CardRecord;
  assetUrls: Record<string, string>;
  initialPublication: PublicationSnapshot | null;
  siteOrigin: string;
}) {
  const [doc, setDoc] = useState<CardRecord>(card);
  const [assetUrls, setAssetUrls] = useState<Record<string, string>>(initialAssetUrls);
  const [publication, setPublication] = useState<PublicationSnapshot | null>(initialPublication);
  const [shareOpen, setShareOpen] = useState(false);
  const [tab, setTab] = useState<TabId>('modelo');
  const [pageIndex, setPageIndex] = useState(0);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [issues, setIssues] = useState<ExportIssue[]>([]);
  const [issuesOpen, setIssuesOpen] = useState(false);
  const panelRef = useRef<HTMLElement | null>(null);
  const tablistRef = useRef<HTMLDivElement | null>(null);
  const [tabIndicator, setTabIndicator] = useState<{ left: number; width: number; ready: boolean }>({ left: 0, width: 0, ready: false });

  const save = useCallback(async (current: CardRecord): Promise<SaveResult> => {
    const result = await saveCardAction({
      id: current.id,
      segment: current.segment,
      familyKey: current.familyKey,
      finishKey: current.finishKey,
      content: current.content,
    });
    if (result.ok) return { ok: true, updatedAt: result.data.updatedAt };
    return { ok: false, error: result.error };
  }, []);

  const autosave = useAutosave(doc, save);

  const family = getFamilyOrFallback(doc.familyKey);
  const safeFinishKey = resolveFinishKey(family, doc.finishKey);

  const model = useMemo(
    () => buildCardRenderModel({ ...doc, familyKey: family.key, finishKey: safeFinishKey }, assetUrls),
    [doc, family, safeFinishKey, assetUrls],
  );

  // A página no ar é um retrato: fica "desatualizada" quando o rascunho diverge do snapshot publicado.
  const hasUnpublishedChanges = publication ? !isPublicationInSync(publication, doc) : false;

  useEffect(() => {
    if (!mobilePreviewOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobilePreviewOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobilePreviewOpen]);

  // Pílula verde deslizante das abas: mede o botão ativo e anima posição/largura até ele.
  useLayoutEffect(() => {
    const update = () => {
      const list = tablistRef.current;
      if (!list) return;
      const activeButton = list.querySelector<HTMLButtonElement>(`[data-tab="${tab}"]`);
      if (!activeButton) return;
      const listRect = list.getBoundingClientRect();
      const buttonRect = activeButton.getBoundingClientRect();
      setTabIndicator({
        left: buttonRect.left - listRect.left - list.clientLeft,
        width: buttonRect.width,
        ready: true,
      });
    };
    update();
    const observer = new ResizeObserver(update);
    if (tablistRef.current) observer.observe(tablistRef.current);
    window.addEventListener('resize', update);
    document.fonts?.ready.then(update).catch(() => undefined);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [tab]);

  const update = useCallback((updater: (content: CardContent) => CardContent) => {
    setDoc((current) => ({ ...current, content: updater(current.content) }));
  }, []);

  const registerAssetUrl = useCallback((path: string, url: string) => {
    setAssetUrls((current) => ({ ...current, [path]: url }));
  }, []);

  const selectFamily = useCallback((familyKey: string, finishKey: string) => {
    setDoc((current) => ({ ...current, familyKey, finishKey }));
  }, []);

  const selectFinish = useCallback((finishKey: string) => {
    setDoc((current) => ({
      ...current,
      finishKey: resolveFinishKey(getFamilyOrFallback(current.familyKey), finishKey),
    }));
  }, []);

  const changeTab = useCallback((next: TabId) => {
    setTab(next);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      requestAnimationFrame(() => {
        const top = (panelRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 148;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      });
    }
  }, []);

  const goToInfo = useCallback(() => {
    changeTab('informacoes');
    setTimeout(() => document.getElementById('info-address')?.focus({ preventScroll: true }), 140);
  }, [changeTab]);

  const goToActions = useCallback(
    (actionType = 'whatsapp') => {
      changeTab('botoes');
      setTimeout(() => {
        const element = document.getElementById(`action-${actionType}-value`);
        if (!element) return;
        element.scrollIntoView({ block: 'center', behavior: 'smooth' });
        element.focus({ preventScroll: true });
      }, 160);
    },
    [changeTab],
  );

  const fixIssue = useCallback(
    (issue: ExportIssue) => {
      changeTab(SECTION_TAB[issue.section]);
      setIssuesOpen(false);
      const fieldId = fieldIdForIssue(issue);
      if (!fieldId) return;
      setTimeout(() => {
        const element = document.getElementById(fieldId);
        if (!element) return;
        element.scrollIntoView({ block: 'center', behavior: 'smooth' });
        element.focus({ preventScroll: true });
      }, 180);
    },
    [changeTab],
  );

  const downloadPdf = useCallback(async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      const pendingIssues = validateForExport({ content: doc.content });
      if (pendingIssues.length > 0) {
        setIssues(pendingIssues);
        setIssuesOpen(true);
        return;
      }

      const savedOk = await autosave.flush();
      if (!savedOk) {
        toast.error('Não foi possível salvar as últimas alterações. Verifique a conexão e tente de novo.');
        return;
      }

      const response = await fetch(`/api/cards/${doc.id}/pdf`, { method: 'POST', credentials: 'same-origin' });
      if (!response.ok) {
        const json = (await response.json().catch(() => null)) as
          | { code?: string; error?: string; issues?: ExportIssue[] }
          | null;
        if (json?.code === 'validation' && json.issues?.length) {
          setIssues(json.issues);
          setIssuesOpen(true);
          return;
        }
        toast.error(json?.error ?? 'Não foi possível gerar o PDF agora. Tente novamente em instantes.');
        return;
      }

      const blob = await response.blob();
      const headerName = response.headers.get('X-Pdf-Filename');
      const filename = headerName ? decodeURIComponent(headerName) : buildPdfFilename(doc.content.businessName);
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
      setDownloading(false);
    }
  }, [autosave, doc.content, doc.id, downloading]);

  const handlePublish = useCallback(
    async (slug: string): Promise<PublishOutcome> => {
      const pendingIssues = validateForExport({ content: doc.content });
      if (pendingIssues.length > 0) {
        setIssues(pendingIssues);
        setIssuesOpen(true);
        setShareOpen(false);
        return { ok: false };
      }

      const savedOk = await autosave.flush();
      if (!savedOk) {
        return { ok: false, error: 'Não foi possível salvar as alterações antes de publicar. Verifique a conexão e tente novamente.' };
      }

      const current = doc;
      const result = await publishCardAction({ cardId: current.id, slug });
      if (!result.ok) {
        if (result.code === 'validation' && result.issues?.length) {
          setIssues(result.issues);
          setIssuesOpen(true);
          setShareOpen(false);
          return { ok: false };
        }
        return { ok: false, error: result.error };
      }

      // O snapshot publicado é exatamente o rascunho salvo agora (flush garantiu que o banco está em dia).
      setPublication({
        slug: result.data.slug,
        segment: current.segment,
        familyKey: current.familyKey,
        finishKey: current.finishKey,
        content: current.content,
        publishedAt: result.data.publishedAt,
        updatedAt: result.data.updatedAt,
      });
      return { ok: true, wasUpdate: result.data.wasUpdate };
    },
    [autosave, doc],
  );

  const handleUnpublish = useCallback(async (): Promise<UnpublishOutcome> => {
    const result = await unpublishCardAction(doc.id);
    if (!result.ok) return { ok: false, error: result.error };
    setPublication(null);
    return { ok: true };
  }, [doc.id]);

  const savedTime = formatSavedTime(autosave.lastSavedAt);
  const displayName = doc.content.businessName.trim() || 'Novo cartão';
  const pendingActionCount = doc.content.actions.filter((action) => {
    if (!action.enabled) return false;
    if (!action.label.trim()) return true;
    if (action.type === 'location') return !doc.content.address.trim();
    return !resolveQuickAction(action, doc.content).ok;
  }).length;

  return (
    <div className="min-h-dvh bg-paper">
      <header className="sticky top-0 z-40 border-b-2 border-ink/90 bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex h-[72px] max-w-[1500px] items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
            <Link
              href="/cartoes"
              aria-label="Voltar para meus cartões"
              className="flex size-10 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-ink/[0.06] hover:text-ink"
            >
              <ArrowLeft className="size-5" aria-hidden="true" />
            </Link>
            <div className="min-w-0">
              <p className="hidden text-[12px] font-extrabold uppercase tracking-[0.15em] text-vermilion sm:block">Editando cartão</p>
              <p className="truncate text-[14.5px] font-bold text-ink sm:text-[15.5px]">{displayName}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <div
              aria-live="polite"
              data-save-status={autosave.status}
              className="flex items-center gap-1.5 text-xs font-medium text-muted"
            >
              {autosave.status === 'saved' && (
                <>
                  <CheckCircle2
                    key={autosave.lastSavedAt ?? 'saved'}
                    className="save-pulse size-4 text-accent"
                    aria-hidden="true"
                  />
                  <span className="sr-only md:not-sr-only">{savedTime ? `Salvo às ${savedTime}` : 'Tudo salvo'}</span>
                </>
              )}
              {autosave.status === 'saving' && (
                <>
                  <Spinner className="size-3.5 text-accent" label="Salvando" />
                  <span className="sr-only md:not-sr-only">Salvando…</span>
                </>
              )}
              {autosave.status === 'error' && (
                <>
                  <TriangleAlert className="size-4 text-danger" aria-hidden="true" />
                  <button type="button" onClick={() => void autosave.retry()} className="font-semibold text-danger underline underline-offset-2 hover:text-[#96190f]">
                    <span className="sr-only md:not-sr-only">Erro ao salvar · Tentar de novo</span>
                  </button>
                </>
              )}
            </div>

            <Button
              variant="secondary"
              size="md"
              className="relative px-3.5"
              onClick={() => setShareOpen(true)}
              aria-label={publication ? 'Link publicado — compartilhar ou atualizar' : 'Publicar link do cartão'}
              title={publication ? 'Link publicado' : 'Publicar link do cartão'}
            >
              <Globe aria-hidden="true" />
              <span className="hidden sm:inline">{publication ? 'Link' : 'Publicar'}</span>
              {publication && hasUnpublishedChanges && (
                <span className="absolute right-1 top-1 size-2.5 rounded-full bg-sun ring-2 ring-surface" aria-hidden="true" />
              )}
            </Button>
            <Button
              variant="secondary"
              size="md"
              className="px-3.5 lg:hidden"
              onClick={() => setMobilePreviewOpen(true)}
              aria-label="Ver Prévia do cartão"
            >
              <Smartphone aria-hidden="true" />
              <span>Prévia</span>
            </Button>
            <Button
              size="md"
              onClick={() => void downloadPdf()}
              disabled={downloading}
              aria-busy={downloading}
              className="px-4 sm:px-5"
            >
              {downloading ? <Spinner className="size-[18px]" label="Gerando PDF" /> : <Download aria-hidden="true" />}
              <span className="hidden sm:inline">{downloading ? 'Gerando PDF…' : 'Baixar PDF'}</span>
              <span className="sm:hidden">{downloading ? 'Gerando…' : 'PDF'}</span>
            </Button>
          </div>
        </div>
        {autosave.status === 'error' && (
          <div role="alert" className="border-t border-danger/15 bg-danger-soft px-4 py-2 text-center text-xs font-medium text-danger md:hidden">
            Não foi possível salvar.{' '}
            <button type="button" onClick={() => void autosave.retry()} className="font-bold underline underline-offset-2">
              Tentar de novo
            </button>
          </div>
        )}
      </header>

      <main className="mx-auto grid max-w-[1240px] gap-6 px-4 py-5 sm:px-6 sm:py-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,46%)]">
        <div className="min-w-0">
          <div
            ref={tablistRef}
            role="tablist"
            aria-label="Seções do cartão"
            className="relative grid grid-cols-5 gap-1 rounded-[16px] border-2 border-ink bg-surface p-1.5 shadow-[4px_4px_0_rgba(27,23,19,0.9)]"
          >
            <span
              aria-hidden="true"
              data-tab-indicator
              className={cn(
                'pointer-events-none absolute bottom-1.5 left-0 top-1.5 z-0 rounded-[11px] bg-ink shadow-[0_6px_14px_-10px_rgba(27,23,19,0.9)] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,0.8,0.28,1)] motion-reduce:transition-none',
                tabIndicator.ready ? 'opacity-100' : 'opacity-0',
              )}
              style={{ transform: `translateX(${tabIndicator.left}px)`, width: tabIndicator.width }}
            />
            {TABS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`tab-${item.id}`}
                  data-tab={item.id}
                  aria-selected={active}
                  aria-controls="editor-panel"
                  onClick={() => changeTab(item.id)}
                  className={cn(
                    'relative z-10 inline-flex h-[52px] min-w-0 flex-col items-center justify-center gap-1 rounded-[11px] px-1 text-[10.5px] font-bold leading-none transition-colors duration-200 sm:h-12 sm:text-[11.5px] xl:h-12 xl:flex-row xl:gap-1.5 xl:px-1.5 xl:text-[12.5px]',
                    active ? 'text-paper' : 'text-muted hover:bg-ink/[0.05] hover:text-ink',
                  )}
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          <section
            ref={panelRef}
            id="editor-panel"
            role="tabpanel"
            aria-labelledby={`tab-${tab}`}
            className="mt-4 scroll-mt-24 rounded-[18px] border-2 border-ink bg-surface p-4 shadow-[4px_4px_0_rgba(27,23,19,0.9)] sm:mt-5 sm:p-5"
          >
            <div key={tab} className="editor-panel-enter">
            {tab === 'modelo' && (
              <ModelPanel
                segment={doc.segment}
                familyKey={doc.familyKey}
                finishKey={safeFinishKey}
                onSelectFamily={selectFamily}
                onSelectFinish={selectFinish}
              />
            )}
            {tab === 'identidade' && (
              <IdentityPanel
                cardId={doc.id}
                familyKey={family.key}
                family={family}
                model={model}
                content={doc.content}
                assetUrls={assetUrls}
                update={update}
                onAssetUrl={registerAssetUrl}
              />
            )}
            {tab === 'botoes' && <ActionsPanel content={doc.content} familyKey={family.key} update={update} onGoToInfo={goToInfo} />}
            {tab === 'catalogo' && (
              <CatalogPanel
                cardId={doc.id}
                segment={doc.segment as Segment}
                content={doc.content}
                assetUrls={assetUrls}
                update={update}
                onAssetUrl={registerAssetUrl}
                onGoToActions={goToActions}
              />
            )}
            {tab === 'informacoes' && <InfoPanel content={doc.content} update={update} />}
            </div>
          </section>

          <p className="mt-4 px-2 text-center text-xs leading-relaxed text-muted lg:hidden">
            As alterações são salvas automaticamente. Toque em <strong className="font-semibold text-ink">Prévia</strong> para ver o cartão inteiro e em <strong className="font-semibold text-ink">PDF</strong> quando estiver pronto.
          </p>
        </div>

        <aside className="hidden min-w-0 lg:block">
          <div className="sticky top-[88px] h-[calc(100dvh-112px)] min-h-[520px]">
            <PreviewStage
              family={family}
              model={model}
              pageIndex={pageIndex}
              onPageChange={setPageIndex}
              pendingActions={pendingActionCount}
              onReviewActions={() => changeTab('botoes')}
            />
          </div>
        </aside>
      </main>

      {mobilePreviewOpen && (
        <div className="mobile-sheet-enter fixed inset-0 z-50 flex flex-col bg-paper-strong lg:hidden" role="dialog" aria-modal="true" aria-label="Prévia do cartão">
          <div className="flex h-16 shrink-0 items-center justify-between border-b-2 border-ink/85 px-4">
            <div className="min-w-0">
              <p className="text-[12px] font-extrabold uppercase tracking-[0.14em] text-vermilion">Prévia do cartão</p>
              <p className="truncate text-sm font-bold text-ink">{displayName}</p>
            </div>
            <button
              type="button"
              onClick={() => setMobilePreviewOpen(false)}
              aria-label="Fechar prévia"
              className="flex size-10 items-center justify-center rounded-lg border-2 border-ink bg-surface text-ink transition hover:bg-paper active:translate-x-[2px] active:translate-y-[2px]"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div className="mx-auto flex min-h-0 w-full max-w-[520px] flex-1 flex-col px-4 pb-4 pt-3">
            <PreviewStage
              family={family}
              model={model}
              pageIndex={pageIndex}
              onPageChange={setPageIndex}
              variant="mobile"
              pendingActions={pendingActionCount}
              onReviewActions={() => {
                setMobilePreviewOpen(false);
                changeTab('botoes');
              }}
            />
          </div>
        </div>
      )}

      {shareOpen && (
        <ShareCardDialog
          open={shareOpen}
          onOpenChange={setShareOpen}
          cardId={doc.id}
          siteOrigin={siteOrigin}
          suggestedSlug={suggestSlug(doc.content.businessName)}
          businessName={doc.content.businessName}
          publication={publication}
          hasUnpublishedChanges={hasUnpublishedChanges}
          onPublish={handlePublish}
          onUnpublish={handleUnpublish}
        />
      )}

      <IssuesDialog open={issuesOpen} issues={issues} onOpenChange={setIssuesOpen} onFix={fixIssue} />
    </div>
  );
}
