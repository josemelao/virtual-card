'use client';

import { ArrowDown, ArrowUp, MapPin, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { DEFAULT_ACTION_LABELS, newId } from '@/features/cards/defaults';
import {
  ACTION_INPUT_LABELS,
  ACTION_VALUE_HINTS,
  ACTION_VALUE_PLACEHOLDERS,
  resolveQuickAction,
} from '@/features/cards/links';
import { actionKey, LIMITS, type ActionItem, type ActionType, type CardContent } from '@/features/cards/schema';
import { Field, PanelIntro } from '@/features/editor/fields';
import { ActionIcon } from '@/templates/shared/action-icon';
import { supportsActionColumns } from '@/templates/shared/action-grid';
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
  familyKey,
  update,
  onGoToInfo,
}: {
  content: CardContent;
  familyKey: string;
  update: UpdateContent;
  onGoToInfo: () => void;
}) {
  const actions = content.actions;
  const enabledCount = actions.filter((action) => action.enabled).length;
  const customActions = actions.filter((action) => action.type === 'custom');
  const actionError = (action: ActionItem): string | null => {
    if (!action.enabled || action.type === 'location') return null;
    if (!action.label.trim()) return 'Dê um nome para este botão.';
    if (!action.value.trim()) return 'Preencha este campo para o botão aparecer no cartão.';
    const resolved = resolveQuickAction(action, content);
    return resolved.ok ? null : resolved.error;
  };
  const readyCount = actions.filter((action) => {
    if (!action.enabled) return false;
    if (!action.label.trim()) return false;
    if (action.type === 'location') return Boolean(content.address.trim());
    return resolveQuickAction(action, content).ok;
  }).length;
  const pendingCount = enabledCount - readyCount;

  const focusField = (key: string) => {
    window.setTimeout(() => {
      const el = document.getElementById(`action-${key}-value`) as HTMLInputElement | null;
      if (!el) return;
      el.focus();
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 80);
  };

  const patchAction = (key: string, patch: Partial<ActionItem>) => {
    update((current) => ({
      ...current,
      actions: current.actions.map((action) => (actionKey(action) === key ? { ...action, ...patch } : action)),
    }));
  };

  const toggleAction = (action: ActionItem, enabled: boolean) => {
    if (enabled && !action.enabled && enabledCount >= LIMITS.maxActions) {
      toast.error(`Você pode ativar até ${LIMITS.maxActions} botões rápidos. Desative um para ativar outro.`);
      return;
    }
    patchAction(actionKey(action), { enabled });
    if (enabled && !action.enabled && action.type !== 'location' && !action.value.trim()) {
      focusField(actionKey(action));
    }
  };

  const reorder = (index: number, direction: -1 | 1) => {
    update((current) => ({ ...current, actions: moveAction(current.actions, index, direction) }));
  };

  const addCustomLink = () => {
    if (customActions.length >= LIMITS.maxCustomActions) {
      toast.error(`Você pode ter até ${LIMITS.maxCustomActions} links livres.`);
      return;
    }
    const id = `custom-${newId()}`;
    const enabled = enabledCount < LIMITS.maxActions;
    update((current) => ({
      ...current,
      actions: [
        ...current.actions,
        {
          type: 'custom',
          id,
          enabled,
          label: DEFAULT_ACTION_LABELS.custom,
          value: '',
        },
      ],
    }));
  };

  const removeCustomLink = (key: string) => {
    update((current) => ({
      ...current,
      actions: current.actions.filter((action) => actionKey(action) !== key),
    }));
  };

  return (
    <div>
      <PanelIntro
        title="Botões de contato"
        description="Ligue só os que fazem sentido para o seu negócio. O cliente toca no cartão e vai direto para o WhatsApp, mapa, Instagram ou site. Você também pode adicionar vários links livres."
      />

      <div
        className={cn(
          'mb-3 flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-relaxed',
          pendingCount > 0 ? 'bg-[#fff4dc] text-[#6b4608]' : 'bg-accent-soft/60 text-accent-strong',
        )}
        data-actions-status
      >
        <span>
          <strong className="font-bold">{enabledCount} de {LIMITS.maxActions}</strong> botões rápidos ativos.{' '}
          {pendingCount > 0
            ? `${pendingCount} ainda ${pendingCount === 1 ? 'está' : 'estão'} sem preenchimento e não ${pendingCount === 1 ? 'aparece' : 'aparecem'} no cartão.`
            : enabledCount > 0
              ? 'Todos os ativos estão prontos e aparecem no cartão.'
              : 'O botão do catálogo entra à parte, na capa.'}
        </span>
      </div>

      {supportsActionColumns(familyKey) ? (
        <div className="mb-3 rounded-2xl border border-line bg-paper/60 p-3">
          <span id="action-columns-label" className="block text-[12.5px] font-semibold text-ink">
            Colunas dos botões
          </span>
          <div
            role="radiogroup"
            aria-labelledby="action-columns-label"
            className="mt-1.5 grid grid-cols-2 gap-1 rounded-xl border border-line bg-surface p-1"
          >
            {([2, 1] as const).map((columns) => {
              const active = (content.actionColumns ?? 2) === columns;
              return (
                <button
                  key={columns}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() =>
                    update((current) => ({
                      ...current,
                      actionColumns: columns === 2 && current.actionColumns === null ? null : columns,
                    }))
                  }
                  className={cn(
                    'h-10 rounded-lg text-[12.5px] font-bold transition',
                    active ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink',
                  )}
                >
                  {columns === 2 ? '2 colunas' : '1 coluna'}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            Em 2 colunas os botões rápidos ficam em pares; se a quantidade for ímpar, o último ocupa a linha inteira e o catálogo sempre ocupa a linha inteira. Quando algum rótulo não cabe em 1 linha (ou no modo muito denso), o cartão empilha tudo em 1 coluna para não quebrar o texto.
          </p>
        </div>
      ) : null}

      <ol className="space-y-2.5">
        {actions.map((action, index) => {
          const key = actionKey(action);
          const customNumber = action.type === 'custom' ? customActions.findIndex((item) => actionKey(item) === key) + 1 : 0;
          const baseInfo = ACTION_INFO[action.type];
          const info =
            action.type === 'custom' && customActions.length > 1 ? { ...baseInfo, title: `Link livre ${customNumber}` } : baseInfo;
          const inputId = `action-${key}`;
          const removable = action.type === 'custom' && Boolean(action.id);
          const fieldError = actionError(action);
          return (
            <li
              key={key}
              className={cn(
                'rounded-2xl border bg-surface transition',
                action.enabled ? 'border-line shadow-[0_8px_24px_-20px_rgba(30,27,23,0.45)]' : 'border-line/70 bg-surface/50',
              )}
            >
              <div className="flex flex-wrap items-center gap-2.5 p-3 sm:flex-nowrap sm:gap-3 sm:p-3.5">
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
                  {removable && (
                    <button
                      type="button"
                      onClick={() => removeCustomLink(key)}
                      aria-label={`Remover ${info.title}`}
                      className="flex size-8 items-center justify-center rounded-lg text-muted transition hover:bg-danger-soft hover:text-danger"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  )}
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
                <div className="border-t border-line/70 px-3 pb-3 pt-3 sm:px-3.5">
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
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <Field label="Texto do botão" htmlFor={`${inputId}-label`} count={{ value: action.label.length, max: LIMITS.actionLabel }}>
                        <Input
                          id={`${inputId}-label`}
                          value={action.label}
                          onChange={(event) => patchAction(key, { label: event.target.value })}
                          maxLength={LIMITS.actionLabel}
                          placeholder={info.placeholderLabel}
                        />
                      </Field>
                      <Field
                        label={ACTION_INPUT_LABELS[action.type]}
                        htmlFor={`${inputId}-value`}
                        hint={ACTION_VALUE_HINTS[action.type]}
                        error={fieldError}
                      >
                        <Input
                          id={`${inputId}-value`}
                          value={action.value}
                          onChange={(event) => patchAction(key, { value: event.target.value })}
                          maxLength={LIMITS.actionValue}
                          aria-invalid={Boolean(fieldError)}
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

      <Button
        variant="secondary"
        size="md"
        onClick={addCustomLink}
        disabled={customActions.length >= LIMITS.maxCustomActions}
        className="mt-2.5 w-full border-dashed"
      >
        <Plus aria-hidden="true" /> Adicionar link livre
      </Button>
      <p className="mt-1.5 text-center text-[11.5px] leading-relaxed text-muted">
        Até {LIMITS.maxCustomActions} links livres, contando no limite total de {LIMITS.maxActions} botões ativos.
      </p>

      <p className="mt-3 text-[11.5px] leading-relaxed text-muted">
        Dica: o número de WhatsApp também é usado nos botões “Pedir” ou “Agendar” do catálogo, mesmo que o botão rápido esteja desligado.
      </p>
    </div>
  );
}
