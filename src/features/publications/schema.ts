import { z } from 'zod';
import { SEGMENTS, cardContentSchema, type CardContent, type Segment } from '@/features/cards/schema';

/** Formato aceito no banco: 3–40 caracteres, minúsculas, números e hífen sem hífen nas pontas. */
export const publicationSlugSchema = z
  .string()
  .min(3)
  .max(40)
  .regex(/^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/, 'Endereço inválido.');

export const cardPublicationSchema = z.object({
  cardId: z.string().uuid(),
  userId: z.string().uuid(),
  slug: publicationSlugSchema,
  segment: z.enum(SEGMENTS),
  familyKey: z.string().min(1).max(40),
  finishKey: z.string().min(1).max(40),
  content: cardContentSchema,
  publishedAt: z.string(),
  updatedAt: z.string(),
});
export type CardPublication = z.infer<typeof cardPublicationSchema>;

/** Dados que compõem a versão publicada (usados no editor para comparar com o rascunho). */
export interface PublicationSnapshot {
  slug: string;
  segment: Segment;
  familyKey: string;
  finishKey: string;
  content: CardContent;
  publishedAt: string;
  updatedAt: string;
}

export interface PublicationSummary {
  cardId: string;
  slug: string;
  publishedAt: string;
  updatedAt: string;
}

export interface PublishableDoc {
  segment: Segment;
  familyKey: string;
  finishKey: string;
  content: CardContent;
}

export function snapshotOf(publication: CardPublication): PublicationSnapshot {
  return {
    slug: publication.slug,
    segment: publication.segment,
    familyKey: publication.familyKey,
    finishKey: publication.finishKey,
    content: publication.content,
    publishedAt: publication.publishedAt,
    updatedAt: publication.updatedAt,
  };
}
