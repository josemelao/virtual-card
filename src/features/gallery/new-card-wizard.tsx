'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Sparkles, Shapes, UtensilsCrossed, Wrench } from 'lucide-react';
import { createCardAction } from '@/actions/cards';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import type { Segment } from '@/features/cards/schema';
import { SEGMENT_LABELS } from '@/features/cards/schema';
import { cn } from '@/lib/utils';
import { getFamily, listGalleryModels, UNIVERSE_LABELS, type GalleryModel } from '@/templates/registry';
import type { FinishSummary } from '@/templates/types';

const SEGMENT_OPTIONS: { id: Segment; description: string; icon: typeof Sparkles }[] = [
  { id: 'beauty', description: 'Manicure, salão, barbearia, maquiagem', icon: Sparkles },
  { id: 'services', description: 'Oficina, eletricista, pet, assistência técnica', icon: Wrench },
  { id: 'food', description: 'Lanchonete, pizzaria, café, doces', icon: UtensilsCrossed },
  { id: 'other', description: 'Moda, saúde, variedades e outros', icon: Shapes },
];

export function NewCardWizard() {
  const router = useRouter();
  const [segment, setSegment] = useState<Segment | null>(null);
  const [selected, setSelected] = useState<GalleryModel | null>(null);
  const [finishKey, setFinishKey] = useState<string>('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const models = useMemo(() => (segment ? listGalleryModels(segment) : []), [segment]);
  const selectedFamily = selected ? getFamily(selected.familyKey) : undefined;
  const activeFinish = selectedFamily?.finishes.find((finish) => finish.key === finishKey) ?? selectedFamily?.finishes[0];
  const activeLabel = selectedFamily && activeFinish ? `${selectedFamily.name} ${activeFinish.name}` : '';

  function openModel(model: GalleryModel) {
    setSelected(model);
    setFinishKey(model.finishKey);
    setError(null);
  }

  function closeModal(open: boolean) {
    if (creating) return;
    if (!open) {
      setSelected(null);
      setError(null);
    }
  }

  async function createFromModel() {
    if (!selected || !segment || creating) return;
    setCreating(true);
    setError(null);
    try {
      const result = await createCardAction({ segment, familyKey: selected.familyKey, finishKey });
      if (!result.ok) {
        setError(result.error);
        // Destrava o modal para a pessoa tentar outro modelo, fechar ou tentar de novo.
        setCreating(false);
        return;
      }
      router.push(`/cartoes/${result.data.id}`);
    } catch {
      setError('Não foi possível criar o cartão agora. Tente novamente.');
      setCreating(false);
    }
  }

  return (
    <div>
      <Link href="/cartoes" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted transition hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden="true" /> Meus cartões
      </Link>

      <div className="mt-6 max-w-2xl">
        <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-accent">Novo cartão · passo 1 de 2</p>
        <h1 className="mt-2.5 font-display text-[38px] font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-[46px]">
          Primeiro, para quem é o seu cartão?
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          Escolha o ramo do seu negócio. A gente separa os modelos com a sua cara — mas você pode usar qualquer um dos 48.
        </p>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4" role="group" aria-label="Ramo do negócio">
        {SEGMENT_OPTIONS.map((option) => {
          const Icon = option.icon;
          const active = segment === option.id;
          return (
            <button
              key={option.id}
              type="button"
              onClick={() => setSegment(option.id)}
              aria-pressed={active}
              className={cn(
                'group relative flex items-start gap-3.5 rounded-[22px] border p-4 text-left transition sm:flex-col sm:gap-4 sm:p-5',
                active
                  ? 'border-accent bg-surface shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-accent)_15%,transparent),var(--shadow-card)]'
                  : 'border-line bg-surface/70 hover:-translate-y-0.5 hover:border-ink/25 hover:bg-surface hover:shadow-card',
              )}
            >
              <span
                className={cn(
                  'flex size-11 shrink-0 items-center justify-center rounded-2xl transition',
                  active ? 'bg-accent text-white' : 'bg-accent-soft text-accent group-hover:bg-accent group-hover:text-white',
                )}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-[21px] font-semibold leading-tight tracking-[-0.015em] text-ink">
                  {SEGMENT_LABELS[option.id]}
                </span>
                <span className="mt-1 block text-[12.5px] leading-relaxed text-muted">{option.description}</span>
              </span>
              {active && (
                <span className="absolute right-3.5 top-3.5 flex size-6 items-center justify-center rounded-full bg-accent text-white" aria-hidden="true">
                  <Check className="size-3.5" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {segment && (
        <section className="mt-12" aria-labelledby="models-title">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-accent">Passo 2 de 2</p>
              <h2 id="models-title" className="mt-1.5 font-display text-[30px] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[34px]">
                Escolha um modelo para começar
              </h2>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
                {segment === 'other'
                  ? 'Todos os modelos estão liberados. Toque em um para ver de perto e escolher o acabamento.'
                  : `Os sugeridos para ${UNIVERSE_LABELS[segment].toLowerCase()} aparecem primeiro. Toque em um para ver de perto e escolher o acabamento.`}
              </p>
            </div>
            <Badge tone="outline" className="shrink-0 px-3 py-1.5">
              {models.length} modelos
            </Badge>
          </div>

          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
            {models.map((model) => (
              <li key={model.id} className="min-w-0">
                <button
                  type="button"
                  onClick={() => openModel(model)}
                  className="group block w-full text-left"
                  aria-label={`Ver modelo ${model.familyName} ${model.finishName}`}
                >
                  <span className="relative block overflow-hidden rounded-[22px] border border-line bg-paper-strong shadow-[0_14px_30px_-22px_rgba(30,27,23,0.5)] transition duration-200 group-hover:-translate-y-1 group-hover:shadow-[0_22px_40px_-22px_rgba(30,27,23,0.55)]">
                    <img
                      src={model.thumbnail}
                      alt={`Prévia do modelo ${model.familyName} ${model.finishName}`}
                      width={540}
                      height={960}
                      loading="lazy"
                      className="aspect-[9/16] w-full object-cover"
                    />
                    {model.suggested && (
                      <span className="absolute left-2.5 top-2.5 rounded-full bg-sun px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-ink shadow-sm">
                        Sugerido
                      </span>
                    )}
                    <span className="absolute inset-x-2.5 bottom-2.5 flex h-9 translate-y-1 items-center justify-center gap-1 rounded-full bg-surface/95 text-[12.5px] font-bold text-ink opacity-0 shadow-sm backdrop-blur transition duration-200 group-hover:translate-y-0 group-hover:opacity-100">
                      Ver de perto <ArrowRight className="size-3.5" aria-hidden="true" />
                    </span>
                  </span>
                  <span className="mt-2.5 flex items-baseline justify-between gap-2 px-0.5">
                    <span className="truncate text-[14px] font-bold text-ink">{model.familyName}</span>
                    <span className="shrink-0 text-[12px] font-medium text-muted">{model.finishName}</span>
                  </span>
                  <span className="mt-0.5 line-clamp-2 block px-0.5 text-[12px] leading-snug text-muted">{model.tagline}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Dialog open={Boolean(selected)} onOpenChange={closeModal}>
        <DialogContent className="max-w-3xl overflow-hidden p-0 sm:p-0">
          {selected && selectedFamily && activeFinish && (
            <div className="grid md:grid-cols-[292px_minmax(0,1fr)]">
              <div className="flex items-center justify-center bg-[#EAE2D6] p-6 sm:p-8">
                <img
                  src={`/gallery/${selectedFamily.key}--${activeFinish.key}.webp`}
                  alt={`Prévia do modelo ${activeLabel}`}
                  width={540}
                  height={960}
                  className="aspect-[9/16] w-full max-w-[232px] rounded-[20px] object-cover shadow-[0_28px_50px_-24px_rgba(30,27,23,0.6)]"
                />
              </div>

              <div className="p-6 sm:p-7 md:pl-6">
                <p className="pr-8 text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
                  {UNIVERSE_LABELS[selectedFamily.universe]} · {activeFinish.name}
                </p>
                <DialogTitle className="mt-2 pr-8 text-[30px] sm:text-[34px]">{selectedFamily.name}</DialogTitle>
                <DialogDescription className="mt-1.5">{selectedFamily.tagline}</DialogDescription>

                <p className="mt-4 text-sm leading-relaxed text-ink/85">{selectedFamily.description}</p>
                <p className="mt-3 text-[13px] leading-relaxed text-muted">
                  <strong className="font-semibold text-ink">Combina com:</strong> {selectedFamily.bestFor}
                </p>

                <div className="mt-6">
                  <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-muted">Acabamento</p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    {selectedFamily.finishes.map((finish: FinishSummary) => {
                      const active = finish.key === activeFinish.key;
                      return (
                        <button
                          key={finish.key}
                          type="button"
                          disabled={creating}
                          onClick={() => setFinishKey(finish.key)}
                          aria-pressed={active}
                          className={cn(
                            'flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-[12.5px] font-semibold transition disabled:opacity-60',
                            active ? 'border-accent bg-accent-soft/50 text-ink' : 'border-line bg-surface text-muted hover:border-ink/25 hover:text-ink',
                          )}
                        >
                          <span
                            className="size-6 shrink-0 rounded-full border border-ink/10"
                            style={{ background: `linear-gradient(135deg, ${finish.swatch[0]} 0 48%, ${finish.swatch[1]} 48% 78%, ${finish.swatch[2]} 78% 100%)` }}
                            aria-hidden="true"
                          />
                          <span className="truncate">{finish.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {error && (
                  <p role="alert" className="mt-4 rounded-xl border border-danger/20 bg-danger-soft px-3.5 py-2.5 text-[13px] leading-relaxed text-danger">
                    {error}
                  </p>
                )}

                <div className="mt-6 flex flex-col gap-2">
                  <Button size="lg" onClick={() => void createFromModel()} disabled={creating} className="w-full">
                    {creating ? <Spinner label="Criando cartão" /> : <ArrowRight aria-hidden="true" />}
                    {creating ? 'Preparando seu editor…' : 'Usar este modelo'}
                  </Button>
                  <p className="text-center text-[11.5px] text-muted">Você poderá trocar de modelo e acabamento quando quiser, sem perder o conteúdo.</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
