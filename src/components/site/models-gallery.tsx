'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { getFinishDefinition, UNIVERSE_LABELS, type GalleryModel } from '@/templates/registry';
import type { Universe } from '@/templates/types';

const UNIVERSE_ORDER: Universe[] = ['beauty', 'services', 'food', 'digital', 'independent'];

export function ModelsGallery({
  models,
  loggedIn,
  initialModel,
}: {
  models: GalleryModel[];
  loggedIn: boolean;
  initialModel?: string | null;
}) {
  const universes = useMemo(() => {
    const present = new Set(models.map((model) => model.universe));
    return UNIVERSE_ORDER.filter((universe) => present.has(universe));
  }, [models]);

  const initial = useMemo(() => {
    if (!initialModel) return null;
    return models.find((model) => model.id === initialModel) ?? null;
  }, [initialModel, models]);

  const [query, setQuery] = useState('');
  const [universe, setUniverse] = useState<'all' | Universe>('all');
  const [selectedId, setSelectedId] = useState<string | null>(initial?.id ?? null);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return models.filter((model) => {
      if (universe !== 'all' && model.universe !== universe) return false;
      if (!term) return true;
      const haystack = `${model.familyName} ${model.finishName} ${model.tagline} ${model.bestFor}`.toLowerCase();
      return haystack.includes(term);
    });
  }, [models, query, universe]);

  const selected = selectedId ? models.find((model) => model.id === selectedId) ?? null : null;
  const selectedFamilyModels = selected ? models.filter((model) => model.familyKey === selected.familyKey) : [];

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    map.set('all', models.length);
    for (const model of models) map.set(model.universe, (map.get(model.universe) ?? 0) + 1);
    return map;
  }, [models]);

  const ctaFor = (id: string) => (loggedIn ? `/cartoes/novo?modelo=${encodeURIComponent(id)}` : `/criar-conta?modelo=${encodeURIComponent(id)}`);

  return (
    <div>
      <div className="rounded-[18px] border-2 border-ink bg-surface p-4 shadow-[5px_5px_0_var(--color-ink)] sm:p-5">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div>
            <p className="mb-2 text-[11.5px] font-extrabold uppercase tracking-[0.16em] text-ink/65">Fichas por nicho</p>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por nicho">
              <button
                type="button"
                aria-pressed={universe === 'all'}
                onClick={() => setUniverse('all')}
                className={cn(
                  'rounded-lg border-2 px-3 py-1.5 text-[12.5px] font-bold transition',
                  universe === 'all' ? 'border-ink bg-ink text-paper' : 'border-ink/20 bg-paper text-ink/75 hover:border-ink/50 hover:text-ink',
                )}
              >
                Todos <span className="ml-1 tabular-nums opacity-70">{counts.get('all')}</span>
              </button>
              {universes.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={universe === item}
                  onClick={() => setUniverse(item)}
                  className={cn(
                    'rounded-lg border-2 px-3 py-1.5 text-[12.5px] font-bold transition',
                    universe === item ? 'border-ink bg-ink text-paper' : 'border-ink/20 bg-paper text-ink/75 hover:border-ink/50 hover:text-ink',
                  )}
                >
                  {UNIVERSE_LABELS[item]} <span className="ml-1 tabular-nums opacity-70">{counts.get(item) ?? 0}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="w-full lg:w-[290px]">
            <label htmlFor="models-search" className="mb-2 block text-[11.5px] font-extrabold uppercase tracking-[0.16em] text-ink/65">
              Buscar modelo
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                id="models-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Ex.: Noir, Apetite, Marfim…"
                className="h-11 w-full rounded-xl border-2 border-ink/80 bg-paper pl-9 pr-9 text-sm font-semibold text-ink outline-none transition placeholder:font-medium placeholder:text-muted focus:border-accent focus:ring-4 focus:ring-accent/15"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Limpar busca"
                  onClick={() => setQuery('')}
                  className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition hover:bg-ink/[0.06] hover:text-ink"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="text-[13px] font-semibold text-muted" data-models-count>
          {filtered.length} {filtered.length === 1 ? 'modelo' : 'modelos'} encontrados
        </p>
        {(universe !== 'all' || query) && (
          <button
            type="button"
            onClick={() => {
              setUniverse('all');
              setQuery('');
            }}
            className="text-[13px] font-bold text-vermilion underline decoration-vermilion/40 underline-offset-4 transition hover:text-ink"
          >
            Limpar filtros
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-[18px] border-2 border-dashed border-ink/30 bg-paper/60 px-6 py-14 text-center">
          <p className="font-display text-[26px] font-semibold text-ink">Nenhum modelo com esse nome.</p>
          <p className="mt-2 text-sm text-muted">Tente buscar pela família (Editorial, Forno…) ou limpe os filtros.</p>
          <button
            type="button"
            onClick={() => {
              setUniverse('all');
              setQuery('');
            }}
            className={buttonVariants({ variant: 'secondary', size: 'md', className: 'mt-5' })}
          >
            Ver todos os modelos
          </button>
        </div>
      ) : (
        <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
          {filtered.map((model) => (
            <li key={model.id} className="min-w-0">
              <button
                type="button"
                onClick={() => setSelectedId(model.id)}
                aria-label={`Ver modelo ${model.familyName} ${model.finishName}`}
                className="group block w-full text-left"
              >
                <span className="relative block overflow-hidden rounded-[12px] border-2 border-ink bg-surface shadow-[3px_3px_0_var(--color-ink)] transition duration-200 group-hover:-translate-y-1 group-hover:shadow-[5px_5px_0_var(--color-vermilion)]">
                  <img
                    src={model.thumbnail}
                    alt=""
                    width={540}
                    height={960}
                    loading="lazy"
                    className="aspect-[9/16] w-full object-cover"
                  />
                  {model.suggested && (
                    <span className="absolute left-2 top-2 rounded-md border border-ink bg-sun px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-ink">
                      Sugerido
                    </span>
                  )}
                </span>
                <span className="mt-2.5 block truncate text-[14px] font-extrabold text-ink">{model.familyName}</span>
                <span className="mt-0.5 block text-[12.5px] font-semibold text-muted">{model.finishName}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelectedId(null)}>
        <DialogContent className="max-w-3xl overflow-hidden p-0 sm:p-0">
          {selected && (
            <div className="grid md:grid-cols-[292px_minmax(0,1fr)]">
              <div className="flex items-center justify-center border-b-2 border-ink bg-paper-strong p-6 sm:p-8 md:border-b-0 md:border-r-2">
                <img
                  src={selected.thumbnail}
                  alt={`Prévia do modelo ${selected.familyName} ${selected.finishName}`}
                  width={540}
                  height={960}
                  className="aspect-[9/16] w-full max-w-[232px] rounded-[14px] border-2 border-ink object-cover shadow-[6px_6px_0_var(--color-ink)]"
                />
              </div>

              <div className="p-6 sm:p-7 md:pl-6">
                <p className="pr-8 text-[11.5px] font-extrabold uppercase tracking-[0.16em] text-vermilion">
                  {UNIVERSE_LABELS[selected.universe]} · {selected.finishName}
                </p>
                <DialogTitle className="mt-2 pr-8 text-[30px] sm:text-[34px]">{selected.familyName}</DialogTitle>
                <DialogDescription className="mt-1.5">{selected.tagline}</DialogDescription>
                <p className="mt-4 text-sm leading-relaxed text-ink/85">{selected.description}</p>
                <p className="mt-3 text-[13px] leading-relaxed text-muted">
                  <strong className="font-bold text-ink">Combina com:</strong> {selected.bestFor}
                </p>

                <div className="mt-6">
                  <p className="text-[11.5px] font-extrabold uppercase tracking-[0.14em] text-muted">Acabamento</p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    {selectedFamilyModels.map((option) => {
                      const active = option.id === selected.id;
                      const palette = getFinishDefinition(option.familyKey, option.finishKey).palette;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => setSelectedId(option.id)}
                          aria-pressed={active}
                          className={cn(
                            'flex items-center gap-2 rounded-xl border-2 px-2.5 py-2 text-left text-[12.5px] font-bold transition',
                            active ? 'border-ink bg-paper text-ink shadow-[2px_2px_0_var(--color-ink)]' : 'border-ink/15 bg-surface text-muted hover:border-ink/40 hover:text-ink',
                          )}
                        >
                          <span className="flex shrink-0 items-center -space-x-1" aria-hidden="true">
                            {[palette.bg, palette.accent, palette.ink].map((color) => (
                              <span key={color} className="size-4 rounded-full border border-ink/20" style={{ backgroundColor: color }} />
                            ))}
                          </span>
                          <span className="truncate">{option.finishName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-2">
                  <Link href={ctaFor(selected.id)} className={buttonVariants({ size: 'lg', className: 'w-full' })}>
                    Usar este modelo
                  </Link>
                  <p className="text-center text-[12px] text-muted">
                    {loggedIn
                      ? 'Você poderá trocar de família e acabamento quando quiser, sem perder o conteúdo.'
                      : 'Crie sua conta grátis para montar e baixar este cartão.'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
