import {
  ACTION_TYPES,
  type ActionItem,
  type ActionType,
  type CardContent,
  type CatalogCategory,
  type CatalogItem,
  type CatalogVerb,
  type Segment,
  LIMITS,
} from './schema';

export const DEFAULT_ACTION_LABELS: Record<ActionType, string> = {
  whatsapp: 'Falar no WhatsApp',
  phone: 'Ligar agora',
  instagram: 'Ver Instagram',
  location: 'Como chegar',
  website: 'Visitar site',
  email: 'Enviar e-mail',
  custom: 'Abrir link',
};

/** Quais botões vêm ligados por padrão num cartão novo (os demais ficam desligados e não bloqueiam o PDF). */
const DEFAULT_ENABLED_ACTIONS: ActionType[] = ['whatsapp'];

export function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function defaultCatalogConfig(segment: Segment): { title: string; verb: CatalogVerb } {
  if (segment === 'food') return { title: 'Menu', verb: 'pedir' };
  return { title: 'Serviços', verb: 'agendar' };
}

export function createDefaultActions(): ActionItem[] {
  return ACTION_TYPES.map((type) => ({
    type,
    enabled: DEFAULT_ENABLED_ACTIONS.includes(type),
    label: DEFAULT_ACTION_LABELS[type],
    value: '',
  }));
}

export function createItem(input: Partial<CatalogItem> = {}): CatalogItem {
  return {
    id: input.id ?? newId(),
    name: input.name ?? '',
    description: input.description ?? '',
    priceCents: input.priceCents ?? null,
    photo: input.photo ?? null,
    action: input.action ?? true,
  };
}

export function createCategory(input: Partial<CatalogCategory> = {}): CatalogCategory {
  return {
    id: input.id ?? newId(),
    name: input.name ?? '',
    items: input.items ?? [],
  };
}

export function createEmptyContent(segment: Segment): CardContent {
  const catalogDefaults = defaultCatalogConfig(segment);
  return {
    businessName: '',
    categoryLabel: '',
    description: '',
    signature: null,
    textScale: 'padrao',
    logo: null,
    coverPhoto: null,
    coverPhotoFocusX: 50,
    coverPhotoFocusY: 50,
    coverPhotoZoom: 1,
    actions: createDefaultActions(),
    catalog: {
      enabled: false,
      title: catalogDefaults.title,
      verb: catalogDefaults.verb,
      categories: [],
    },
    hours: '',
    address: '',
    notes: '',
  };
}

/** Garante os 7 botões (na ordem salva, acrescentando os que faltarem no fim). */
export function ensureAllActions(actions: ActionItem[]): ActionItem[] {
  const seen = new Set<ActionType>();
  const result: ActionItem[] = [];
  for (const action of actions) {
    if (ACTION_TYPES.includes(action.type) && !seen.has(action.type)) {
      result.push(action);
      seen.add(action.type);
    }
  }
  for (const type of ACTION_TYPES) {
    if (!seen.has(type)) {
      result.push({
        type,
        enabled: false,
        label: DEFAULT_ACTION_LABELS[type],
        value: '',
      });
    }
  }
  return result;
}

export function clampCatalogTitle(title: string): string {
  return title.trim().slice(0, LIMITS.catalogTitle);
}
