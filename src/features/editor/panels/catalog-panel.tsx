'use client';

import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Copy,
  ImagePlus,
  Plus,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Collapsible } from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { createCategory, createItem, defaultCatalogConfig, newId } from '@/features/cards/defaults';
import { formatPrice } from '@/features/cards/format';
import { normalizeBrPhone } from '@/features/cards/links';
import {
  LIMITS,
  type AssetRef,
  type CardContent,
  type CatalogCategory,
  type CatalogItem,
  type CatalogVerb,
  type Segment,
} from '@/features/cards/schema';
import { Field, PanelIntro } from '@/features/editor/fields';
import { ItemPhotoDialog } from '@/features/editor/photo-dialog';
import { PriceInput } from '@/features/editor/price-input';
import { cn } from '@/lib/utils';
import type { UpdateContent } from './identity-panel';

function swap<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function CatalogPanel({
  cardId,
  segment,
  content,
  assetUrls,
  update,
  onAssetUrl,
  onGoToActions,
}: {
  cardId: string;
  segment: Segment;
  content: CardContent;
  assetUrls: Record<string, string>;
  update: UpdateContent;
  onAssetUrl: (path: string, url: string) => void;
  onGoToActions: (actionType?: string) => void;
}) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});
  const [photoTarget, setPhotoTarget] = useState<{ categoryId: string; itemId: string } | null>(null);
  const catalog = content.catalog;
  const totalItems = catalog.categories.reduce((total, category) => total + category.items.length, 0);
  const allItems = catalog.categories.flatMap((category) => category.items);
  const whatsappAction = content.actions.find((action) => action.type === 'whatsapp');
  const whatsappValid = whatsappAction ? normalizeBrPhone(whatsappAction.value).ok : false;
  const whatsappValue = whatsappAction?.value.trim() ?? '';
  const whatsappEmpty = !whatsappValue;
  const needsWhatsApp = catalog.enabled && allItems.some((item) => item.action) && !whatsappValid;
  const verbLabel = catalog.verb === 'pedir' ? 'Pedir' : 'Agendar';

  const patchCatalog = (patch: Partial<CardContent['catalog']>) => {
    update((current) => ({ ...current, catalog: { ...current.catalog, ...patch } }));
  };

  const toggleEnabled = (enabled: boolean) => {
    if (!enabled) {
      patchCatalog({ enabled: false });
      return;
    }
    const initialCategory = catalog.categories.length === 0 ? createCategory({ name: '', items: [createItem()] }) : null;
    update((current) => {
      const defaults = defaultCatalogConfig(segment);
      const categories = current.catalog.categories.length > 0 ? current.catalog.categories : [initialCategory!];
      return {
        ...current,
        catalog: {
          ...current.catalog,
          enabled: true,
          title: current.catalog.title.trim() || defaults.title,
          verb: current.catalog.verb || defaults.verb,
          categories,
        },
      };
    });
    if (initialCategory) {
      setCollapsed((prev) => ({ ...prev, [initialCategory.id]: false }));
      setExpandedItems((prev) => ({
        ...prev,
        ...Object.fromEntries(initialCategory.items.map((item) => [item.id, true])),
      }));
    }
  };

  const changeVerb = (verb: CatalogVerb) => patchCatalog({ verb });

  const addCategory = () => {
    if (catalog.categories.length >= LIMITS.maxCategories) {
      toast.error(`O catálogo permite no máximo ${LIMITS.maxCategories} categorias.`);
      return;
    }
    const category = createCategory({ name: '', items: [createItem()] });
    patchCatalog({ categories: [...catalog.categories, category] });
    setCollapsed((prev) => ({ ...prev, [category.id]: false }));
    setExpandedItems((prev) => ({ ...prev, [category.items[0].id]: true }));
  };

  const duplicateCategory = (categoryId: string) => {
    if (catalog.categories.length >= LIMITS.maxCategories) {
      toast.error(`O catálogo permite no máximo ${LIMITS.maxCategories} categorias.`);
      return;
    }
    const index = catalog.categories.findIndex((category) => category.id === categoryId);
    if (index < 0) return;
    const source = catalog.categories[index];
    if (totalItems + source.items.length > LIMITS.maxItems) {
      toast.error(`O catálogo permite no máximo ${LIMITS.maxItems} itens.`);
      return;
    }
    const copy: CatalogCategory = {
      ...source,
      id: newId(),
      items: source.items.map((item) => ({ ...item, id: newId() })),
    };
    const next = [...catalog.categories];
    next.splice(index + 1, 0, copy);
    patchCatalog({ categories: next });
    setCollapsed((prev) => ({ ...prev, [copy.id]: false }));
  };

  const removeCategory = (categoryId: string) => {
    patchCatalog({ categories: catalog.categories.filter((category) => category.id !== categoryId) });
  };

  const moveCategory = (index: number, direction: -1 | 1) => {
    patchCatalog({ categories: swap(catalog.categories, index, direction) });
  };

  const patchCategory = (categoryId: string, patch: Partial<CatalogCategory>) => {
    patchCatalog({
      categories: catalog.categories.map((category) => (category.id === categoryId ? { ...category, ...patch } : category)),
    });
  };

  const addItem = (categoryId: string) => {
    if (totalItems >= LIMITS.maxItems) {
      toast.error(`O catálogo permite no máximo ${LIMITS.maxItems} itens.`);
      return;
    }
    const item = createItem();
    patchCatalog({
      categories: catalog.categories.map((category) =>
        category.id === categoryId ? { ...category, items: [...category.items, item] } : category,
      ),
    });
    setCollapsed((prev) => ({ ...prev, [categoryId]: false }));
    setExpandedItems((prev) => ({ ...prev, [item.id]: true }));
  };

  const duplicateItem = (categoryId: string, itemId: string) => {
    if (totalItems >= LIMITS.maxItems) {
      toast.error(`O catálogo permite no máximo ${LIMITS.maxItems} itens.`);
      return;
    }
    const category = catalog.categories.find((entry) => entry.id === categoryId);
    if (!category) return;
    const index = category.items.findIndex((item) => item.id === itemId);
    if (index < 0) return;
    const copy: CatalogItem = { ...category.items[index], id: newId() };
    const nextItems = [...category.items];
    nextItems.splice(index + 1, 0, copy);
    patchCatalog({
      categories: catalog.categories.map((entry) => (entry.id === categoryId ? { ...entry, items: nextItems } : entry)),
    });
    setCollapsed((prev) => ({ ...prev, [categoryId]: false }));
    setExpandedItems((prev) => ({ ...prev, [copy.id]: true }));
  };

  const removeItem = (categoryId: string, itemId: string) => {
    patchCatalog({
      categories: catalog.categories.map((category) =>
        category.id === categoryId ? { ...category, items: category.items.filter((item) => item.id !== itemId) } : category,
      ),
    });
  };

  const patchItem = (categoryId: string, itemId: string, patch: Partial<CatalogItem>) => {
    patchCatalog({
      categories: catalog.categories.map((category) =>
        category.id === categoryId
          ? { ...category, items: category.items.map((item) => (item.id === itemId ? { ...item, ...patch } : item)) }
          : category,
      ),
    });
  };

  const moveItem = (categoryId: string, index: number, direction: -1 | 1) => {
    patchCatalog({
      categories: catalog.categories.map((category) =>
        category.id === categoryId ? { ...category, items: swap(category.items, index, direction) } : category,
      ),
    });
  };

  const handleItemPhoto = (categoryId: string, itemId: string) => (next: { ref: AssetRef; url: string } | null) => {
    if (next) onAssetUrl(next.ref.path, next.url);
    patchItem(categoryId, itemId, { photo: next ? next.ref : null });
  };

  const photoItem = photoTarget
    ? catalog.categories.find((category) => category.id === photoTarget.categoryId)?.items.find((item) => item.id === photoTarget.itemId)
    : null;
  const photoItemUrl = photoItem?.photo ? assetUrls[photoItem.photo.path] ?? null : null;

  return (
    <div>
      <PanelIntro
        title="Catálogo ou menu"
        description="Mostre seus serviços, produtos e preços em páginas organizadas por categoria. Cada item pode ter um botão que abre o WhatsApp com a mensagem já pronta."
      />

      <div className="flex items-start justify-between gap-4 rounded-2xl border border-line bg-surface p-3.5">
        <div className="min-w-0">
          <label htmlFor="catalog-enabled" className="cursor-pointer text-sm font-bold text-ink">
            Incluir catálogo no cartão
          </label>
          <p className="mt-0.5 text-xs leading-relaxed text-muted">
            O catálogo vira páginas extras no PDF. Se houver várias categorias e mais de uma página, criamos um sumário clicável automaticamente.
          </p>
        </div>
        <Switch id="catalog-enabled" checked={catalog.enabled} onCheckedChange={toggleEnabled} aria-label="Incluir catálogo no cartão" className="mt-0.5" />
      </div>

      {!catalog.enabled ? (
        <div className="mt-4 rounded-2xl border border-dashed border-line px-5 py-7 text-center">
          <p className="text-sm font-semibold text-ink">Catálogo desligado</p>
          <p className="mx-auto mt-1 max-w-[38ch] text-[12.5px] leading-relaxed text-muted">
            Ligue a opção acima para cadastrar categorias, itens, preços e fotos. Você pode desligar quando quiser: o conteúdo fica guardado.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-[1.2fr_1fr]">
            <Field label="Título do catálogo" htmlFor="catalog-title" count={{ value: catalog.title.length, max: LIMITS.catalogTitle }}>
              <Input
                id="catalog-title"
                value={catalog.title}
                onChange={(event) => patchCatalog({ title: event.target.value })}
                maxLength={LIMITS.catalogTitle}
                placeholder={segment === 'food' ? 'Ex.: Menu' : 'Ex.: Serviços'}
              />
            </Field>
            <div className="space-y-1">
              <span className="block text-[12.5px] font-semibold text-ink" id="catalog-verb-label">
                Verbo dos botões
              </span>
              <div role="radiogroup" aria-labelledby="catalog-verb-label" className="grid h-11 grid-cols-2 gap-1 rounded-xl border border-line bg-paper p-1">
                {(['agendar', 'pedir'] as const).map((verb) => {
                  const active = catalog.verb === verb;
                  return (
                    <button
                      key={verb}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => changeVerb(verb)}
                      className={cn(
                        'rounded-lg text-[13px] font-bold transition',
                        active ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink',
                      )}
                    >
                      {verb === 'agendar' ? 'Agendar' : 'Pedir'}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11.5px] leading-relaxed text-muted">Aparece no botão de cada item: “{verbLabel}”.</p>
            </div>
          </div>

          {needsWhatsApp && (
            <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-[#e8b04b]/50 bg-[#fff4dc] p-3.5 text-[12.5px] leading-relaxed text-[#6b4608] sm:flex-row sm:items-center sm:justify-between">
              <span className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>
                  {whatsappEmpty ? (
                    <>
                      O número do <strong>WhatsApp</strong> ainda não foi preenchido. Preencha em <strong>Botões → WhatsApp</strong> para os botões “{verbLabel}” dos itens abrirem a conversa.
                    </>
                  ) : (
                    <>
                      O número do <strong>WhatsApp</strong> está incompleto ou inválido. Corrija em <strong>Botões → WhatsApp</strong> para os itens conseguirem abrir a conversa.
                    </>
                  )}
                </span>
              </span>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onGoToActions('whatsapp')}
                className="shrink-0 border-[#e8b04b]/50 bg-white/70"
              >
                Ir para Botões
              </Button>
            </div>
          )}

          {catalog.categories.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-line px-5 py-7 text-center">
              <p className="text-sm font-semibold text-ink">Nenhuma categoria ainda</p>
              <p className="mt-1 text-[12.5px] text-muted">Comece com uma categoria, como “Unhas”, “Hambúrgueres” ou “Serviços”.</p>
              <Button variant="secondary" size="sm" onClick={addCategory} className="mt-3">
                <Plus aria-hidden="true" /> Adicionar categoria
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {catalog.categories.map((category, categoryIndex) => {
                const isCollapsed = Boolean(collapsed[category.id]);
                const categoryTitle = category.name.trim() || `Categoria ${categoryIndex + 1}`;
                return (
                  <section key={category.id} className="rounded-2xl border border-line bg-paper/50" aria-label={categoryTitle}>
                    <div className="flex items-center gap-1.5 rounded-t-2xl border-b border-line/70 bg-surface/70 px-2 py-1.5 sm:px-2.5">
                      <button
                        type="button"
                        onClick={() => setCollapsed((prev) => ({ ...prev, [category.id]: !prev[category.id] }))}
                        aria-expanded={!isCollapsed}
                        className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-1.5 py-2 text-left transition hover:bg-ink/[0.04]"
                      >
                        {isCollapsed ? (
                          <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="size-4 shrink-0 text-muted" aria-hidden="true" />
                        )}
                        <span className="truncate text-sm font-bold text-ink">{categoryTitle}</span>
                        <Badge tone="outline" className="ml-1 shrink-0">
                          {category.items.length} {category.items.length === 1 ? 'item' : 'itens'}
                        </Badge>
                      </button>
                      <div className="flex shrink-0 items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => duplicateCategory(category.id)}
                          aria-label={`Duplicar categoria ${categoryTitle}`}
                          title="Duplicar categoria"
                          className="flex size-8 items-center justify-center rounded-lg text-muted transition hover:bg-ink/[0.05] hover:text-ink"
                        >
                          <Copy className="size-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveCategory(categoryIndex, -1)}
                          disabled={categoryIndex === 0}
                          aria-label={`Mover categoria ${categoryTitle} para cima`}
                          className="flex size-8 items-center justify-center rounded-lg text-muted transition hover:bg-ink/[0.05] hover:text-ink disabled:opacity-25"
                        >
                          <ArrowUp className="size-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveCategory(categoryIndex, 1)}
                          disabled={categoryIndex === catalog.categories.length - 1}
                          aria-label={`Mover categoria ${categoryTitle} para baixo`}
                          className="flex size-8 items-center justify-center rounded-lg text-muted transition hover:bg-ink/[0.05] hover:text-ink disabled:opacity-25"
                        >
                          <ArrowDown className="size-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCategory(category.id)}
                          aria-label={`Remover categoria ${categoryTitle}`}
                          className="flex size-8 items-center justify-center rounded-lg text-muted transition hover:bg-danger-soft hover:text-danger"
                        >
                          <Trash2 className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <Collapsible open={!isCollapsed} className="border-t border-line/70">
                        <div className="space-y-3 p-3 sm:p-3.5">
                          <Field
                            label="Nome da categoria"
                            htmlFor={`category-name-${category.id}`}
                            count={{ value: category.name.length, max: LIMITS.categoryName }}
                          >
                            <Input
                              id={`category-name-${category.id}`}
                              value={category.name}
                              onChange={(event) => patchCategory(category.id, { name: event.target.value })}
                              maxLength={LIMITS.categoryName}
                              placeholder={segment === 'food' ? 'Ex.: Hambúrgueres' : 'Ex.: Unhas'}
                            />
                          </Field>

                          {category.items.length === 0 ? (
                            <p className="rounded-xl border border-dashed border-line px-3 py-4 text-center text-xs text-muted">
                              Esta categoria está vazia. Adicione um item ou remova a categoria.
                            </p>
                          ) : (
                            <ul className="space-y-2.5">
                              {category.items.map((item, itemIndex) => {
                                const isOpen = Boolean(expandedItems[item.id]);
                                const itemTitle = item.name.trim() || `Item ${itemIndex + 1}`;
                                const itemPhotoUrl = item.photo ? assetUrls[item.photo.path] ?? null : null;
                                return (
                                  <li key={item.id} className="rounded-2xl border border-line bg-surface">
                                    <div className="flex items-center gap-1.5 rounded-t-2xl px-2 py-1.5 sm:px-2.5">
                                      <button
                                        type="button"
                                        onClick={() => setExpandedItems((prev) => ({ ...prev, [item.id]: !isOpen }))}
                                        aria-expanded={isOpen}
                                        className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-1.5 py-2 text-left transition hover:bg-ink/[0.04]"
                                      >
                                        {isOpen ? (
                                          <ChevronDown className="size-4 shrink-0 text-muted" aria-hidden="true" />
                                        ) : (
                                          <ChevronRight className="size-4 shrink-0 text-muted" aria-hidden="true" />
                                        )}
                                        <span className="truncate text-[13px] font-bold text-ink">{itemTitle}</span>
                                        {item.priceCents !== null ? (
                                          <span className="ml-auto shrink-0 text-[11.5px] font-semibold tabular-nums text-accent">
                                            {formatPrice(item.priceCents)}
                                          </span>
                                        ) : null}
                                      </button>
                                      <div className="flex shrink-0 items-center gap-0.5">
                                        <button
                                          type="button"
                                          onClick={() => duplicateItem(category.id, item.id)}
                                          aria-label={`Duplicar item ${itemIndex + 1}`}
                                          title="Duplicar item"
                                          className="flex size-8 items-center justify-center rounded-lg text-muted transition hover:bg-ink/[0.05] hover:text-ink"
                                        >
                                          <Copy className="size-4" aria-hidden="true" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => moveItem(category.id, itemIndex, -1)}
                                          disabled={itemIndex === 0}
                                          aria-label={`Mover item ${itemIndex + 1} para cima`}
                                          className="flex size-8 items-center justify-center rounded-lg text-muted transition hover:bg-ink/[0.05] hover:text-ink disabled:opacity-25"
                                        >
                                          <ArrowUp className="size-4" aria-hidden="true" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => moveItem(category.id, itemIndex, 1)}
                                          disabled={itemIndex === category.items.length - 1}
                                          aria-label={`Mover item ${itemIndex + 1} para baixo`}
                                          className="flex size-8 items-center justify-center rounded-lg text-muted transition hover:bg-ink/[0.05] hover:text-ink disabled:opacity-25"
                                        >
                                          <ArrowDown className="size-4" aria-hidden="true" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => removeItem(category.id, item.id)}
                                          aria-label={`Remover item ${itemIndex + 1}`}
                                          className="flex size-8 items-center justify-center rounded-lg text-muted transition hover:bg-danger-soft hover:text-danger"
                                        >
                                          <Trash2 className="size-4" aria-hidden="true" />
                                        </button>
                                      </div>
                                    </div>

                                    <Collapsible open={isOpen}>
                                        <div className="space-y-3 border-t border-line/70 p-3 sm:p-3.5">
                                          <Field
                                            label="Nome do item"
                                            htmlFor={`item-name-${item.id}`}
                                            count={{ value: item.name.length, max: LIMITS.itemName }}
                                          >
                                            <Input
                                              id={`item-name-${item.id}`}
                                              value={item.name}
                                              onChange={(event) => patchItem(category.id, item.id, { name: event.target.value })}
                                              maxLength={LIMITS.itemName}
                                              placeholder={segment === 'food' ? 'Ex.: Clássico da Praça' : 'Ex.: Alongamento em gel'}
                                            />
                                          </Field>

                                          <Field
                                            label="Descrição"
                                            htmlFor={`item-desc-${item.id}`}
                                            optional
                                            count={{ value: item.description.length, max: LIMITS.itemDescription }}
                                            hint="Aparece no cartão inteira, em até 10 linhas."
                                          >
                                            <Textarea
                                              id={`item-desc-${item.id}`}
                                              value={item.description}
                                              onChange={(event) => patchItem(category.id, item.id, { description: event.target.value })}
                                              maxLength={LIMITS.itemDescription}
                                              rows={3}
                                              className="min-h-[82px]"
                                              placeholder="Ex.: Fibra de vidro, formato amendoado e acabamento impecável."
                                            />
                                          </Field>

                                          <div className="grid gap-3 sm:grid-cols-2">
                                            <Field label="Preço" htmlFor={`item-price-${item.id}`} optional hint="Em reais. Ex.: 120 ou 29,90. Em branco = sem preço.">
                                              <PriceInput
                                                id={`item-price-${item.id}`}
                                                value={item.priceCents}
                                                onChange={(cents) => patchItem(category.id, item.id, { priceCents: cents })}
                                              />
                                            </Field>
                                            <div>
                                              <p className="mb-1 text-[12.5px] font-semibold text-ink">
                                                Foto <span className="font-normal text-muted">(opcional)</span>
                                              </p>
                                              <div className="flex items-center gap-2">
                                                <button
                                                  type="button"
                                                  onClick={() => setPhotoTarget({ categoryId: category.id, itemId: item.id })}
                                                  className="inline-flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-line bg-surface px-2.5 text-left text-[12.5px] font-semibold text-ink transition hover:border-accent/50"
                                                >
                                                  {itemPhotoUrl ? (
                                                    <img src={itemPhotoUrl} alt="" className="size-8 shrink-0 rounded-lg object-cover" />
                                                  ) : (
                                                    <ImagePlus className="size-4 shrink-0 text-accent" aria-hidden="true" />
                                                  )}
                                                  <span className="truncate">{itemPhotoUrl ? 'Foto do item' : 'Adicionar foto'}</span>
                                                </button>
                                                {item.photo ? (
                                                  <button
                                                    type="button"
                                                    onClick={() => handleItemPhoto(category.id, item.id)(null)}
                                                    aria-label={`Remover foto do item ${itemIndex + 1}`}
                                                    className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-danger-soft hover:text-danger"
                                                  >
                                                    <Trash2 className="size-4" aria-hidden="true" />
                                                  </button>
                                                ) : null}
                                              </div>
                                            </div>
                                          </div>

                                          <div className="flex items-start justify-between gap-4 border-t border-line/70 pt-3">
                                            <div className="min-w-0">
                                              <label htmlFor={`item-action-${item.id}`} className="cursor-pointer text-[12.5px] font-semibold text-ink">
                                                Mostrar botão “{verbLabel}”
                                              </label>
                                              <p className="mt-0.5 text-[11.5px] leading-relaxed text-muted">
                                                Abre o WhatsApp com o nome e o preço deste item na mensagem.
                                              </p>
                                            </div>
                                            <Switch
                                              id={`item-action-${item.id}`}
                                              checked={item.action}
                                              onCheckedChange={(checked) => patchItem(category.id, item.id, { action: checked })}
                                              aria-label={`Mostrar botão ${verbLabel} no item ${itemIndex + 1}`}
                                              className="mt-0.5"
                                            />
                                          </div>
                                        </div>
                                    </Collapsible>
                                  </li>
                                );
                              })}
                            </ul>
                          )}

                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => addItem(category.id)}
                            disabled={totalItems >= LIMITS.maxItems}
                            className="w-full border-dashed"
                          >
                            <Plus aria-hidden="true" /> Adicionar item
                          </Button>
                        </div>
                    </Collapsible>
                  </section>
                );
              })}

              <div className="flex flex-col items-center gap-1.5">
                <Button
                  variant="outline"
                  size="md"
                  onClick={addCategory}
                  disabled={catalog.categories.length >= LIMITS.maxCategories}
                >
                  <Plus aria-hidden="true" /> Adicionar categoria
                </Button>
                <p className="text-xs text-muted">
                  {catalog.categories.length} de {LIMITS.maxCategories} categorias · {totalItems} de {LIMITS.maxItems} itens
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {photoTarget && photoItem ? (
        <ItemPhotoDialog
          open={Boolean(photoTarget)}
          onOpenChange={(open) => {
            if (!open) setPhotoTarget(null);
          }}
          cardId={cardId}
          currentUrl={photoItemUrl}
          itemName={photoItem.name}
          onPicked={handleItemPhoto(photoTarget.categoryId, photoTarget.itemId)}
          onRemove={() => handleItemPhoto(photoTarget.categoryId, photoTarget.itemId)(null)}
        />
      ) : null}
    </div>
  );
}
