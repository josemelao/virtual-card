import { createEmptyContent, ensureAllActions } from './defaults';
import { ACTION_TYPES, cardContentSchema, type ActionItem, type ActionType, type CardContent, type Segment } from './schema';

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function toAction(raw: unknown): ActionItem | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.type !== 'string' || !ACTION_TYPES.includes(raw.type as ActionType)) return null;
  const id = raw.type === 'custom' && typeof raw.id === 'string' ? raw.id.trim().slice(0, 64) : '';
  return {
    ...(id ? { id } : {}),
    type: raw.type as ActionType,
    enabled: Boolean(raw.enabled),
    label: typeof raw.label === 'string' ? raw.label : '',
    value: typeof raw.value === 'string' ? raw.value : '',
  };
}

/**
 * Converte um conteúdo vindo do banco (ou de um rascunho) em CardContent válido.
 * Se o JSON estiver corrompido além do reparo, devolve um conteúdo vazio do ramo.
 */
export function parseStoredContent(segment: Segment, raw: unknown): CardContent {
  const base = createEmptyContent(segment);
  if (!isRecord(raw)) return base;

  const rawActions = Array.isArray(raw.actions) ? raw.actions.map(toAction).filter((a): a is ActionItem => a !== null) : [];
  const actions = rawActions.length ? ensureAllActions(rawActions) : base.actions;

  // Presets antigos (compacto/padrao/amplo antigo) passam a usar o novo piso "Amplo";
  // "maior" e "maximo" são preservados.
  const textScale = raw.textScale === 'maior' || raw.textScale === 'maximo' ? raw.textScale : base.textScale;

  const parsed = cardContentSchema.safeParse({ ...base, ...raw, actions, textScale });
  return parsed.success ? parsed.data : base;
}
