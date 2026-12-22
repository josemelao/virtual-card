import { z } from 'zod';

export const SEGMENTS = ['beauty', 'services', 'food', 'digital', 'independent', 'other'] as const;
export type Segment = (typeof SEGMENTS)[number];

export const SEGMENT_LABELS: Record<Segment, string> = {
  beauty: 'Beleza e estética',
  services: 'Serviços do bairro',
  food: 'Alimentação',
  digital: 'Serviços digitais & criadores',
  independent: 'Autônomos & a domicílio',
  other: 'Outro ramo',
};

/** Limites dos microtextos específicos dos novos modelos (todos editáveis/ocultáveis). */
export const MODEL_TEXT_LIMITS = { badge: 32, kicker: 40, tag: 32, credential: 40, highlight: 40 } as const;

export const modelTextsSchema = z.object({
  badge: z.string().trim().max(MODEL_TEXT_LIMITS.badge).nullable(),
  kicker: z.string().trim().max(MODEL_TEXT_LIMITS.kicker).nullable(),
  tag: z.string().trim().max(MODEL_TEXT_LIMITS.tag).nullable(),
  credential: z.string().trim().max(MODEL_TEXT_LIMITS.credential).nullable(),
  highlight: z.string().trim().max(MODEL_TEXT_LIMITS.highlight).nullable(),
});
export type ModelTexts = z.infer<typeof modelTextsSchema>;

export const DEFAULT_MODEL_TEXTS: ModelTexts = {
  badge: null,
  kicker: null,
  tag: null,
  credential: null,
  highlight: null,
};

export const ACTION_TYPES = ['whatsapp', 'phone', 'instagram', 'location', 'website', 'email', 'custom'] as const;
export type ActionType = (typeof ACTION_TYPES)[number];

export const CATALOG_VERBS = ['agendar', 'pedir'] as const;
export type CatalogVerb = (typeof CATALOG_VERBS)[number];

export const TEXT_SCALES = ['amplo', 'maior', 'maximo'] as const;
export type TextScale = (typeof TEXT_SCALES)[number];

export const LIMITS = {
  businessName: 40,
  categoryLabel: 28,
  description: 120,
  signature: 40,
  textLine: 80,
  address: 120,
  notes: 100,
  actionLabel: 24,
  actionValue: 300,
  catalogTitle: 24,
  categoryName: 24,
  itemName: 48,
  itemDescription: 160,
  maxActions: 5,
  maxCustomActions: 5,
  maxCategories: 6,
  maxItems: 40,
  maxCardsPerAccount: 20,
  maxPdfPages: 24,
  maxUploadBytes: 5 * 1024 * 1024,
  maxPriceCents: 9_999_999,
  maxImagePixels: 40_000_000,
} as const;

export const assetRefSchema = z.object({
  path: z.string().min(1).max(300),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});
export type AssetRef = z.infer<typeof assetRefSchema>;

export const actionSchema = z.object({
  /** Identificador único apenas para links livres adicionais (botões embutidos usam o próprio tipo). */
  id: z.string().trim().min(1).max(64).optional(),
  type: z.enum(ACTION_TYPES),
  enabled: z.boolean(),
  label: z.string().trim().max(LIMITS.actionLabel),
  value: z.string().trim().max(LIMITS.actionValue),
});
export type ActionItem = z.infer<typeof actionSchema>;

/** Chave estável de um botão: links livres extras usam o id; os demais usam o tipo. */
export function actionKey(action: Pick<ActionItem, 'type' | 'id'>): string {
  return action.type === 'custom' && action.id ? action.id : action.type;
}

export const itemSchema = z.object({
  id: z.string().min(1).max(64),
  name: z.string().trim().max(LIMITS.itemName),
  description: z.string().trim().max(LIMITS.itemDescription),
  priceCents: z.number().int().min(0).max(LIMITS.maxPriceCents).nullable(),
  photo: assetRefSchema.nullable(),
  action: z.boolean(),
});
export type CatalogItem = z.infer<typeof itemSchema>;

export const categorySchema = z.object({
  id: z.string().min(1).max(64),
  name: z.string().trim().max(LIMITS.categoryName),
  items: z.array(itemSchema).max(LIMITS.maxItems),
});
export type CatalogCategory = z.infer<typeof categorySchema>;

export const catalogSchema = z.object({
  enabled: z.boolean(),
  title: z.string().trim().max(LIMITS.catalogTitle),
  verb: z.enum(CATALOG_VERBS),
  categories: z.array(categorySchema).max(LIMITS.maxCategories),
});
export type Catalog = z.infer<typeof catalogSchema>;

const actionListSchema = z
  .array(actionSchema)
  .max(ACTION_TYPES.length + LIMITS.maxCustomActions)
  .superRefine((actions, ctx) => {
    const seenTypes = new Set<string>();
    const seenCustomKeys = new Set<string>();
    let customCount = 0;
    for (const action of actions) {
      if (action.type === 'custom') {
        customCount++;
        const key = action.id ?? 'custom';
        if (seenCustomKeys.has(key)) {
          ctx.addIssue({ code: 'custom', message: `Link livre repetido: ${key}`, path: [] });
        }
        seenCustomKeys.add(key);
        continue;
      }
      if (seenTypes.has(action.type)) {
        ctx.addIssue({ code: 'custom', message: `Botão repetido: ${action.type}`, path: [] });
      }
      seenTypes.add(action.type);
    }
    if (customCount > LIMITS.maxCustomActions) {
      ctx.addIssue({
        code: 'custom',
        message: `Você pode ter até ${LIMITS.maxCustomActions} links livres.`,
        path: [],
      });
    }
    const enabled = actions.filter((action) => action.enabled).length;
    if (enabled > LIMITS.maxActions) {
      ctx.addIssue({
        code: 'custom',
        message: `Ative no máximo ${LIMITS.maxActions} botões rápidos (o botão do catálogo não conta).`,
        path: [],
      });
    }
  });

export const cardContentSchema = z
  .object({
    businessName: z.string().trim().max(LIMITS.businessName),
    categoryLabel: z.string().trim().max(LIMITS.categoryLabel),
    description: z.string().trim().max(LIMITS.description),
    /** null = usa a frase padrão do modelo (quando existe); "" = esconde a frase. */
    signature: z.string().trim().max(LIMITS.signature).nullable(),
    /** Textos específicos dos novos modelos: null = padrão da família; "" = oculto; texto = customizado. */
    modelTexts: modelTextsSchema.default({ ...DEFAULT_MODEL_TEXTS }),
    textScale: z.enum(TEXT_SCALES),
    logo: assetRefSchema.nullable(),
    coverPhoto: assetRefSchema.nullable(),
    coverPhotoFocusX: z.number().min(0).max(100),
    coverPhotoFocusY: z.number().min(0).max(100),
    coverPhotoZoom: z.number().min(1).max(2.5),
    /** null = padrão do modelo (Apetite usa 2 colunas; os demais, 1). */
    actionColumns: z.union([z.literal(1), z.literal(2)]).nullable(),
    actions: actionListSchema,
    catalog: catalogSchema,
    hours: z.string().trim().max(LIMITS.textLine),
    address: z.string().trim().max(LIMITS.address),
    notes: z.string().trim().max(LIMITS.notes),
  })
  .superRefine((content, ctx) => {
    const totalItems = content.catalog.categories.reduce((total, category) => total + category.items.length, 0);
    if (totalItems > LIMITS.maxItems) {
      ctx.addIssue({
        code: 'custom',
        message: `O catálogo permite no máximo ${LIMITS.maxItems} itens.`,
        path: ['catalog', 'categories'],
      });
    }
  });
export type CardContent = z.infer<typeof cardContentSchema>;

export type FamilyKey =
  | 'editorial'
  | 'noir'
  | 'delicado'
  | 'cristal'
  | 'confianca'
  | 'rota'
  | 'bairro'
  | 'tecnico'
  | 'apetite'
  | 'urbano'
  | 'cafe'
  | 'forno'
  | 'pulso'
  | 'estudio'
  | 'assinatura'
  | 'cuidado'
  | 'atelie'
  | 'rota-movel';

export interface CardRecord {
  id: string;
  userId: string;
  segment: Segment;
  familyKey: string;
  finishKey: string;
  content: CardContent;
  createdAt: string;
  updatedAt: string;
}

export const segmentSchema = z.enum(SEGMENTS);
export const finishKeySchema = z.string().trim().min(1).max(40);
export const familyKeySchema = z.string().trim().min(1).max(40);
export const cardIdSchema = z.string().uuid();

export const saveCardInputSchema = z.object({
  id: cardIdSchema,
  segment: segmentSchema,
  familyKey: familyKeySchema,
  finishKey: finishKeySchema,
  content: cardContentSchema,
});
export type SaveCardInput = z.infer<typeof saveCardInputSchema>;

export const createCardInputSchema = z.object({
  segment: segmentSchema,
  familyKey: familyKeySchema,
  finishKey: finishKeySchema,
});
export type CreateCardInput = z.infer<typeof createCardInputSchema>;
