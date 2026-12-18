import type { SupabaseClient } from '@supabase/supabase-js';
import { parseStoredContent } from '@/features/cards/normalize';
import { SEGMENTS, cardContentSchema, type CardContent, type Segment } from '@/features/cards/schema';
import { normalizeSlugInput, validateSlug } from './slug';
import type { CardPublication, PublicationSummary } from './schema';

export class InvalidSlugError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidSlugError';
  }
}

export class SlugTakenError extends Error {
  constructor() {
    super('Esse endereço já está em uso. Escolha outro.');
    this.name = 'SlugTakenError';
  }
}

export class PublicationValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PublicationValidationError';
  }
}

interface PublicationRow {
  card_id: string;
  user_id: string;
  slug: string;
  segment: string;
  family_key: string;
  finish_key: string;
  content: unknown;
  published_at: string;
  updated_at: string;
}

function isSegment(value: string): value is Segment {
  return (SEGMENTS as readonly string[]).includes(value);
}

function mapRow(row: PublicationRow): CardPublication {
  const segment: Segment = isSegment(row.segment) ? row.segment : 'other';
  return {
    cardId: row.card_id,
    userId: row.user_id,
    slug: row.slug,
    segment,
    familyKey: row.family_key,
    finishKey: row.finish_key,
    content: parseStoredContent(segment, row.content),
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
  };
}

/** Busca a publicação de um cartão (respeitando RLS: só o dono enxerga). */
export async function getPublicationForCard(client: SupabaseClient, userId: string, cardId: string): Promise<CardPublication | null> {
  const { data, error } = await client
    .from('card_publications')
    .select('card_id, user_id, slug, segment, family_key, finish_key, content, published_at, updated_at')
    .eq('card_id', cardId)
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data ? mapRow(data as PublicationRow) : null;
}

/** Lista os resumos das publicações do usuário (para selos e atalhos no painel). */
export async function listPublicationSummaries(client: SupabaseClient, userId: string): Promise<PublicationSummary[]> {
  const { data, error } = await client
    .from('card_publications')
    .select('card_id, slug, published_at, updated_at')
    .eq('user_id', userId);
  if (error) throw error;
  return ((data ?? []) as { card_id: string; slug: string; published_at: string; updated_at: string }[]).map((row) => ({
    cardId: row.card_id,
    slug: row.slug,
    publishedAt: row.published_at,
    updatedAt: row.updated_at,
  }));
}

/**
 * Lê uma publicação pelo endereço. Use com cliente admin/server-only na página pública;
 * jamais com o cliente anônimo no navegador (as políticas RLS não expõem publicações).
 */
export async function findPublicationBySlug(client: SupabaseClient, slugInput: string): Promise<CardPublication | null> {
  const slug = normalizeSlugInput(slugInput);
  if (!slug || validateSlug(slug)) return null;
  const { data, error } = await client
    .from('card_publications')
    .select('card_id, user_id, slug, segment, family_key, finish_key, content, published_at, updated_at')
    .eq('slug', slug)
    .maybeSingle();
  if (error) throw error;
  return data ? mapRow(data as PublicationRow) : null;
}

/** Confere se o endereço já pertence a outro cartão. Requer um cliente que enxergue todos os registros (admin). */
export async function isSlugTaken(client: SupabaseClient, slugInput: string, exceptCardId?: string): Promise<boolean> {
  const slug = normalizeSlugInput(slugInput);
  if (!slug) return false;
  const { data, error } = await client.from('card_publications').select('card_id').eq('slug', slug).limit(1);
  if (error) throw error;
  const row = (data ?? [])[0] as { card_id: string } | undefined;
  return Boolean(row && row.card_id !== exceptCardId);
}

export interface UpsertPublicationInput {
  cardId: string;
  userId: string;
  slug: string;
  segment: Segment;
  familyKey: string;
  finishKey: string;
  content: CardContent;
}

/**
 * Cria ou atualiza o snapshot publicado de um cartão. O dono é confirmado pela RLS
 * (e pelo trigger que deriva user_id do cartão); endereço repetido vira SlugTakenError.
 */
export async function upsertPublication(client: SupabaseClient, input: UpsertPublicationInput): Promise<CardPublication> {
  const slug = normalizeSlugInput(input.slug);
  const slugError = validateSlug(slug);
  if (slugError) throw new InvalidSlugError(slugError);

  const content = cardContentSchema.safeParse(input.content);
  if (!content.success) {
    throw new PublicationValidationError(content.error.issues[0]?.message ?? 'O conteúdo do cartão está inválido.');
  }

  const { data, error } = await client
    .from('card_publications')
    .upsert(
      {
        card_id: input.cardId,
        user_id: input.userId,
        slug,
        segment: input.segment,
        family_key: input.familyKey,
        finish_key: input.finishKey,
        content: content.data,
        published_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'card_id' },
    )
    .select('card_id, user_id, slug, segment, family_key, finish_key, content, published_at, updated_at')
    .single();

  if (error) {
    if (error.code === '23505') throw new SlugTakenError();
    if (error.code === '23514' && /slug/i.test(error.message)) throw new InvalidSlugError('Esse endereço não é válido. Escolha outro.');
    if (error.code === '42501') throw new PublicationValidationError('Você não tem permissão para publicar este cartão.');
    throw error;
  }
  return mapRow(data as PublicationRow);
}

/** Remove a publicação (o link deixa de existir). */
export async function deletePublication(client: SupabaseClient, userId: string, cardId: string): Promise<void> {
  const { error } = await client.from('card_publications').delete().eq('card_id', cardId).eq('user_id', userId);
  if (error) throw error;
}
