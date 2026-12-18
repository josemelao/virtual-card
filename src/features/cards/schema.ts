import { z } from 'zod';

export const SEGMENTS = ['beauty', 'services', 'food', 'other'] as const;
export type Segment = (typeof SEGMENTS)[number];

export const SEGMENT_LABELS: Record<Segment, string> = {
  beauty: 'Beleza e estética',
  services: 'Serviços do bairro',
  food: 'Alimentação',
  other: 'Outro ramo',
};

export const ACTION_TYPES = ['whatsapp', 'phone', 'instagram', 'location', 'website', 'email', 'custom'] as const;
export type ActionType = (typeof ACTION_TYPES)[number];

export const CATALOG_VERBS = ['agendar', 'pedir'] as const;
export type CatalogVerb = (typeof CATALOG_VERBS)[number];

export const TEXT_SCALES = ['compacto', 'padrao', 'amplo'] as const;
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
  itemDescription: 90,
  maxActions: 5,
  maxCategories: 6,
  maxItems: 40,
  maxCardsPerAccount: 20,
  maxPdfPages: 10,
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
  type: z.enum(ACTION_TYPES),
  enabled: z.boolean(),
  label: z.string().trim().max(LIMITS.actionLabel),
  value: z.string().trim().max(LIMITS.actionValue),
});
export type ActionItem = z.infer<typeof actionSchema>;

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
  .max(ACTION_TYPES.length)
  .superRefine((actions, ctx) => {
    const seen = new Set<string>();
    for (const action of actions) {
      if (seen.has(action.type)) {
        ctx.addIssue({ code: 'custom', message: `Botão repetido: ${action.type}`, path: [] });
      }
      seen.add(action.type);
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
    textScale: z.enum(TEXT_SCALES),
    logo: assetRefSchema.nullable(),
    coverPhoto: assetRefSchema.nullable(),
    coverPhotoFocusX: z.number().min(0).max(100),
    coverPhotoFocusY: z.number().min(0).max(100),
    coverPhotoZoom: z.number().min(1).max(2.5),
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
  | 'forno';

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
