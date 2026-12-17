import type { SupabaseClient } from '@supabase/supabase-js';
import { foreignAssetPaths } from './asset-paths';
import { createEmptyContent } from './defaults';
import { parseStoredContent } from './normalize';
import {
  LIMITS,
  SEGMENTS,
  createCardInputSchema,
  saveCardInputSchema,
  type CardContent,
  type CardRecord,
  type CreateCardInput,
  type SaveCardInput,
  type Segment,
} from './schema';

export class CardNotFoundError extends Error {
  constructor() {
    super('Cartão não encontrado.');
    this.name = 'CardNotFoundError';
  }
}

export class CardLimitError extends Error {
  constructor() {
    super(`Você chegou ao limite de ${LIMITS.maxCardsPerAccount} cartões salvos. Exclua um cartão antigo para criar outro.`);
    this.name = 'CardLimitError';
  }
}

export class CardValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CardValidationError';
  }
}

export interface CardRow {
  id: string;
  user_id: string;
  segment: string;
  family_key: string;
  finish_key: string;
  content: unknown;
  created_at: string;
  updated_at: string;
}

function isSegment(value: string): value is Segment {
  return (SEGMENTS as readonly string[]).includes(value);
}

/** Converte uma linha do banco em CardRecord, reparando conteúdo antigo quando necessário. */
export function mapRowToCardRecord(row: CardRow): CardRecord {
  const segment: Segment = isSegment(row.segment) ? row.segment : 'other';
  return {
    id: row.id,
    userId: row.user_id,
    segment,
    familyKey: row.family_key,
    finishKey: row.finish_key,
    content: parseStoredContent(segment, row.content),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function countCards(client: SupabaseClient, userId: string): Promise<number> {
  const { count, error } = await client.from('cards').select('id', { count: 'exact', head: true }).eq('user_id', userId);
  if (error) throw error;
  return count ?? 0;
}

export async function listCards(client: SupabaseClient, userId: string): Promise<CardRecord[]> {
  const { data, error } = await client
    .from('cards')
    .select('id, user_id, segment, family_key, finish_key, content, created_at, updated_at')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false })
    .limit(100);
  if (error) throw error;
  return ((data ?? []) as CardRow[]).map(mapRowToCardRecord);
}

export async function getCard(client: SupabaseClient, userId: string, id: string): Promise<CardRecord | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error } = await client
    .from('cards')
    .select('id, user_id, segment, family_key, finish_key, content, created_at, updated_at')
    .eq('id', id)
    .eq('user_id', userId)
    .maybeSingle();
  if (error) return null;
  return data ? mapRowToCardRecord(data as CardRow) : null;
}

function isLimitError(error: { message?: string; code?: string } | null): boolean {
  return Boolean(error && (error.message?.includes('card_limit_reached') || error.code === '23514' && error.message?.includes('card_limit_reached')));
}

export async function createCardRecord(
  client: SupabaseClient,
  userId: string,
  input: CreateCardInput & { content?: CardContent },
): Promise<CardRecord> {
  const parsed = createCardInputSchema.safeParse(input);
  if (!parsed.success) throw new CardValidationError('Dados do cartão inválidos.');

  const current = await countCards(client, userId);
  if (current >= LIMITS.maxCardsPerAccount) throw new CardLimitError();

  const content = input.content ?? createEmptyContent(parsed.data.segment);

  const { data, error } = await client
    .from('cards')
    .insert({
      user_id: userId,
      segment: parsed.data.segment,
      family_key: parsed.data.familyKey,
      finish_key: parsed.data.finishKey,
      content,
    })
    .select('id, user_id, segment, family_key, finish_key, content, created_at, updated_at')
    .single();

  if (error) {
    if (isLimitError(error)) throw new CardLimitError();
    throw error;
  }
  return mapRowToCardRecord(data as CardRow);
}

export async function updateCardRecord(client: SupabaseClient, userId: string, input: SaveCardInput): Promise<CardRecord> {
  const parsed = saveCardInputSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new CardValidationError(issue?.message ?? 'Dados do cartão inválidos.');
  }

  // Segurança: uma imagem só pode ser referenciada pelo cartão dono da pasta onde foi enviada.
  if (foreignAssetPaths(parsed.data.content, userId, parsed.data.id).length > 0) {
    throw new CardValidationError('Uma das imagens não pertence a este cartão. Envie a imagem novamente.');
  }

  const { data, error } = await client
    .from('cards')
    .update({
      segment: parsed.data.segment,
      family_key: parsed.data.familyKey,
      finish_key: parsed.data.finishKey,
      content: parsed.data.content,
    })
    .eq('id', parsed.data.id)
    .eq('user_id', userId)
    .select('id, user_id, segment, family_key, finish_key, content, created_at, updated_at')
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new CardNotFoundError();
  return mapRowToCardRecord(data as CardRow);
}

function copyName(name: string): string {
  const suffix = ' (cópia)';
  const base = name.trim() || 'Novo cartão';
  const room = LIMITS.businessName - suffix.length;
  return `${base.slice(0, Math.max(1, room)).trim()}${suffix}`;
}

export async function duplicateCardRecord(client: SupabaseClient, userId: string, id: string): Promise<CardRecord> {
  const original = await getCard(client, userId, id);
  if (!original) throw new CardNotFoundError();

  const content: CardContent = {
    ...original.content,
    businessName: copyName(original.content.businessName),
  };

  return createCardRecord(client, userId, {
    segment: original.segment,
    familyKey: original.familyKey,
    finishKey: original.finishKey,
    content,
  });
}

export async function deleteCardRecord(client: SupabaseClient, userId: string, id: string): Promise<CardRecord | null> {
  const existing = await getCard(client, userId, id);
  if (!existing) return null;
  const { error } = await client.from('cards').delete().eq('id', id).eq('user_id', userId);
  if (error) throw error;
  return existing;
}

