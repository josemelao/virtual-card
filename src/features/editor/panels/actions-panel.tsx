'use client';

import { ArrowDown, ArrowUp, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { DEFAULT_ACTION_LABELS } from '@/features/cards/defaults';
import {
  ACTION_INPUT_LABELS,
  ACTION_VALUE_HINTS,
  ACTION_VALUE_PLACEHOLDERS,
} from '@/features/cards/links';
import { LIMITS, type ActionItem, type ActionType, type CardContent } from '@/features/cards/schema';
import { Field, PanelIntro } from '@/features/editor/fields';
import { ActionIcon } from '@/templates/shared/action-icon';
import { cn } from '@/lib/utils';
import type { UpdateContent } from './identity-panel';

const ACTION_INFO: Record<ActionType, { title: string; description: string; placeholderLabel: string }> = {
  whatsapp: { title: 'WhatsApp', description: 'Abre uma conversa com mensagem pronta.', placeholderLabel: DEFAULT_ACTION_LABELS.whatsapp },
  phone: { title: 'Ligar', description: 'O cliente toca e o telefone disca.', placeholderLabel: DEFAULT_ACTION_LABELS.phone },
  instagram: { title: 'Instagram', description: 'Leva direto para o seu perfil.', placeholderLabel: DEFAULT_ACTION_LABELS.instagram },
  location: { title: 'Localização', description: 'Abre o endereço no Google Maps.', placeholderLabel: DEFAULT_ACTION_LABELS.location },
  website: { title: 'Site', description: 'Abre o seu site em outra aba.', placeholderLabel: DEFAULT_ACTION_LABELS.website },
  email: { title: 'E-mail', description: 'Abre o aplicativo de e-mail do cliente.', placeholderLabel: DEFAULT_ACTION_LABELS.email },
  custom: { title: 'Link livre', description: 'iFood, tabela de preços, PIX, formulário…', placeholderLabel: DEFAULT_ACTION_LABELS.custom },
};

function moveAction(actions: ActionItem[], index: number, direction: -1 | 1): ActionItem[] {
  const target = index + direction;
  if (target < 0 || target >= actions.length) return actions;
  const next = [...actions];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function ActionsPanel({
  content,
  update,
  onGoToInfo,
}: {
  content: CardContent;
  update: UpdateContent;
  onGoToInfo: () => void;
}) {
  const actions = content.actions;
  const enabledCount = actions.filter((action) => action.enabled).length;

  const patchAction = (type: ActionType, patch: Partial<ActionItem>) => {
    update((current) => ({
      ...current,
      actions: current.actions.map((action) => (action.type === type ? { ...action, ...patch } : action)),
    }));
  };

  const toggleAction = (action: ActionItem, enabled: boolean) => {
    if (enabled && !action.enabled && enabledCount >= LIMITS.maxActions) {
      toast.error(`Você pode ativar até ${LIMITS.maxActions} botões rápidos. Desative um para ativar outro.`);
      return;
    }
    patchAction(action.type, { enabled });
  };

  const reorder = (index: number, direction: -1 | 1) => {
    update((current) => ({ ...current, actions: moveAction(current.actions, index, direction) }));
  };

  return (
    <div>
      <PanelIntro
        title="Botões de contato"
        description="Ligue só os que fazem sentido para o seu negócio. O cliente toca no PDF e vai direto para o WhatsApp, mapa, Instagram ou site."
      />

      <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl bg-accent-soft/60 px-4 py-3 text-[13px] leading-relaxed text-accent-strong">
        <span>
          <strong className="font-bold">{enabledCount} de {LIMITS.maxActions}</strong> botões rápidos ativos. O botão do catálogo entra à parte, na capa.
        </span>
      </div>

      <ol className="space-y-3">
        {actions.map((action, index) => {
          const info = ACTION_INFO[action.type];
          const inputId = `action-${action.type}`;
          return (
            <li
              key={action.type}
              className={cn(
                'rounded-2xl border bg-surface transition',
                action.enabled ? 'border-line shadow-[0_8px_24px_-20px_rgba(30,27,23,0.45)]' : 'border-line/70 bg-surface/50',
              )}
            >
              <div className="flex items-center gap-3 p-3.5 sm:p-4">
                <span
                  className={cn(
                    'flex size-10 shrink-0 items-center justify-center rounded-xl transition',
                    action.enabled ? 'bg-accent-soft text-accent' : 'bg-ink/[0.05] text-muted',
                  )}
                >
                  <ActionIcon type={action.type} className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className={cn('text-sm font-bold', action.enabled ? 'text-ink' : 'text-muted')}>{info.title}</p>
                  <p className="mt-0.5 text-xs leading-snug text-muted">{info.description}</p>
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  <button
                    type="button"
                    onClick={() => reorder(index, -1)}
                    disabled={index === 0}
                    aria-label={`Mover ${info.title} para cima`}
                    className="flex size-8 items-center justify-center rounded-lg text-muted transition hover:bg-ink/[0.05] hover:text-ink disabled:opacity-25 disabled:hover:bg-transparent"
                  >
                    <ArrowUp className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => reorder(index, 1)}
                    disabled={index === actions.length - 1}
                    aria-label={`Mover ${info.title} para baixo`}
                    className="flex size-8 items-center justify-center rounded-lg text-muted transition hover:bg-ink/[0.05] hover:text-ink disabled:opacity-25 disabled:hover:bg-transparent"
                  >
                    <ArrowDown className="size-4" aria-hidden="true" />
                  </button>
                </div>
                <Switch
                  checked={action.enabled}
                  onCheckedChange={(checked) => toggleAction(action, checked)}
                  aria-label={`Ativar botão ${info.title}`}
                  className="ml-1"
                />
              </div>

              {action.enabled && (
                <div className="border-t border-line/70 px-3.5 pb-4 pt-3.5 sm:px-4">
                  {action.type === 'location' ? (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-start gap-2.5">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-ink">Endereço usado no mapa</p>
                          <p className={cn('mt-0.5 text-[13px] leading-relaxed', content.address.trim() ? 'text-muted' : 'text-[#9a5b09]')}>
                            {content.address.trim() || 'Nenhum endereço preenchido ainda. Preencha em Informações.'}
                          </p>
                        </div>
                      </div>
                      <Button variant="secondary" size="sm" onClick={onGoToInfo} className="shrink-0">
                        Editar endereço
                      </Button>
                    </div>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Texto do botão" htmlFor={`${inputId}-label`} count={{ value: action.label.length, max: LIMITS.actionLabel }}>
                        <Input
                          id={`${inputId}-label`}
                          value={action.label}
                          onChange={(event) => patchAction(action.type, { label: event.target.value })}
                          maxLength={LIMITS.actionLabel}
                          placeholder={info.placeholderLabel}
                        />
                      </Field>
                      <Field
                        label={ACTION_INPUT_LABELS[action.type]}
                        htmlFor={`${inputId}-value`}
                        hint={ACTION_VALUE_HINTS[action.type]}
                      >
                        <Input
                          id={`${inputId}-value`}
                          value={action.value}
                          onChange={(event) => patchAction(action.type, { value: event.target.value })}
                          maxLength={LIMITS.actionValue}
                          placeholder={ACTION_VALUE_PLACEHOLDERS[action.type]}
                          inputMode={
                            action.type === 'whatsapp' || action.type === 'phone'
                              ? 'tel'
                              : action.type === 'email'
                                ? 'email'
                                : action.type === 'website' || action.type === 'custom'
                                  ? 'url'
                                  : 'text'
                          }
                          autoComplete="off"
                        />
                      </Field>
                    </div>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        Dica: o número de WhatsApp também é usado nos botões “Pedir” ou “Agendar” do catálogo, mesmo que o botão rápido esteja desligado.
      </p>
    </div>
  );
}
