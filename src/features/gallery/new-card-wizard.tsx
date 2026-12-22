'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Sparkles, Shapes, Smartphone, UtensilsCrossed, Wrench } from 'lucide-react';
import { createCardAction } from '@/actions/cards';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import type { Segment } from '@/features/cards/schema';
import { SEGMENT_LABELS } from '@/features/cards/schema';
import { cn } from '@/lib/utils';
import { FAMILY_COUNT } from '@/config/site';
import { getFamily, listFamilies, resolveFinishKey, segmentForUniverse, UNIVERSE_LABELS } from '@/templates/registry';
import type { FamilyDefinition } from '@/templates/types';

const SEGMENT_OPTIONS: { id: Segment; description: string; icon: typeof Sparkles }[] = [
  { id: 'beauty', description: 'Manicure, salão, barbearia, maquiagem', icon: Sparkles },
  { id: 'services', description: 'Oficina, eletricista, pet, assistência técnica', icon: Wrench },
  { id: 'food', description: 'Lanchonete, pizzaria, café, doces', icon: UtensilsCrossed },
  { id: 'digital', description: 'Social media, design, dev, consultoria online', icon: Smartphone },
  { id: 'independent', description: 'Eletricista, diarista, técnico, pet, beleza móvel', icon: Shapes },
  { id: 'other', description: 'Moda, saúde, variedades e outros', icon: Shapes },
];

export function NewCardWizard({
  initialModel,
}: {
  initialModel?: { familyKey: string; finishKey: string } | null;
} = {}) {
  const router = useRouter();
  const initialFamily = initialModel ? getFamily(initialModel.familyKey) ?? null : null;
  const [segment, setSegment] = useState<Segment | null>(initialFamily ? segmentForUniverse(initialFamily.universe) : null);
  const [selected, setSelected] = useState<FamilyDefinition | null>(initialFamily);
  const [finishKey, setFinishKey] = useState<string>(
    initialFamily && initialModel ? resolveFinishKey(initialFamily, initialModel.finishKey) : '',
  );
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const families = useMemo(() => (segment ? listFamilies(segment) : []), [segment]);
  const suggestedUniverse = segment && segment !== 'other' ? segment : null;
  const activeFinish = selected?.finishes.find((finish) => finish.key === finishKey) ?? selected?.finishes[0];
  const activeLabel = selected && activeFinish ? `${selected.name} ${activeFinish.name}` : '';

  function openFamily(family: FamilyDefinition) {
    setSelected(family);
    setFinishKey(family.finishes[0].key);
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
      const result = await createCardAction({ segment, familyKey: selected.key, finishKey });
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
          Escolha o ramo do seu negócio. A gente separa os modelos com a sua cara — mas você pode usar qualquer uma das {FAMILY_COUNT} famílias.
        </p>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3" role="group" aria-label="Ramo do negócio">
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
                Escolha uma família de layout
              </h2>
              <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-muted">
                {segment === 'other'
                  ? 'Todos os modelos estão liberados. Toque em uma família para ver de perto e escolher entre os 4 acabamentos.'
                  : `As sugeridas para ${UNIVERSE_LABELS[segment].toLowerCase()} aparecem primeiro. Toque em uma família para ver de perto e escolher entre os 4 acabamentos.`}
              </p>
            </div>
            <Badge tone="outline" className="shrink-0 px-3 py-1.5">
              {families.length} famílias
            </Badge>
          </div>

          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
            {families.map((family) => {
              const suggested = suggestedUniverse !== null && family.universe === suggestedUniverse;
              const previewFinish = family.finishes[0];
              return (
                <li key={family.key} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => openFamily(family)}
                    className="group block w-full text-left"
                    aria-label={`Ver modelo ${family.name}`}
                  >
                    <span className="relative block overflow-hidden rounded-[22px] border border-line bg-paper-strong shadow-[0_14px_30px_-22px_rgba(30,27,23,0.5)] transition duration-200 group-hover:-translate-y-1 group-hover:shadow-[0_22px_40px_-22px_rgba(30,27,23,0.55)]">
                      <img
                        src={`/gallery/${family.key}--${previewFinish.key}.webp`}
                        alt={`Prévia do modelo ${family.name}`}
                        width={540}
                        height={960}
                        loading="lazy"
                        className="aspect-[9/16] w-full object-cover"
                      />
                      {suggested && (
                        <span className="absolute left-2.5 top-2.5 rounded-full bg-sun px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-ink shadow-sm">
                          Sugerido
                        </span>
                      )}
                      <span className="absolute inset-x-2.5 bottom-2.5 flex h-9 translate-y-1 items-center justify-center gap-1 rounded-full bg-surface/95 text-[12.5px] font-bold text-ink opacity-0 shadow-sm backdrop-blur transition duration-200 group-hover:translate-y-0 group-hover:opacity-100">
                        Ver de perto <ArrowRight className="size-3.5" aria-hidden="true" />
                      </span>
                    </span>
                    <span className="mt-2.5 block truncate px-0.5 text-[14px] font-bold text-ink">{family.name}</span>
                    <span className="mt-0.5 line-clamp-2 block px-0.5 text-[12px] leading-snug text-muted">{family.tagline}</span>
                    <span className="mt-1 block px-0.5 text-[11px] font-semibold text-muted">4 acabamentos</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <Dialog open={Boolean(selected)} onOpenChange={closeModal}>
        <DialogContent className="max-w-3xl overflow-hidden p-0 sm:p-0">
          {selected && activeFinish && (
            <div className="grid md:grid-cols-[292px_minmax(0,1fr)]">
              <div className="flex items-center justify-center bg-[#EAE2D6] p-6 sm:p-8">
                <img
                  src={`/gallery/${selected.key}--${activeFinish.key}.webp`}
                  alt={`Prévia do modelo ${activeLabel}`}
                  width={540}
                  height={960}
                  className="aspect-[9/16] w-full max-w-[232px] rounded-[20px] object-cover shadow-[0_28px_50px_-24px_rgba(30,27,23,0.6)]"
                />
              </div>

              <div className="p-6 sm:p-7 md:pl-6">
                <p className="pr-8 text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
                  {UNIVERSE_LABELS[selected.universe]} · {activeFinish.name}
                </p>
                <DialogTitle className="mt-2 pr-8 text-[30px] sm:text-[34px]">{selected.name}</DialogTitle>
                <DialogDescription className="mt-1.5">{selected.tagline}</DialogDescription>

                <p className="mt-4 text-sm leading-relaxed text-ink/85">{selected.description}</p>
                <p className="mt-3 text-[13px] leading-relaxed text-muted">
                  <strong className="font-semibold text-ink">Combina com:</strong> {selected.bestFor}
                </p>

                <div className="mt-6">
                  <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-muted">Acabamento</p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    {selected.finishes.map((finish) => {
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
                          <span className="flex shrink-0 items-center -space-x-1" aria-hidden="true">
                            {finish.swatch.map((color) => (
                              <span
                                key={color}
                                className="size-4 rounded-full ring-2 ring-surface"
                                style={{ backgroundColor: color }}
                              />
                            ))}
                          </span>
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
                  <p className="text-center text-[11.5px] text-muted">Você poderá trocar de família e acabamento quando quiser, sem perder o conteúdo.</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
