'use server';

import { revalidatePath } from 'next/cache';
import { getCurrentUser } from '@/lib/auth/user';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { foreignAssetPaths } from '@/features/cards/asset-paths';
import { getCard } from '@/features/cards/data';
import { LIMITS, cardIdSchema, type CardRecord } from '@/features/cards/schema';
import { validateForExport, type ExportIssue } from '@/features/cards/validate';
import {
  InvalidSlugError,
  PublicationValidationError,
  SlugTakenError,
  deletePublication,
  getPublicationForCard,
  isSlugTaken,
  upsertPublication,
} from '@/features/publications/data';
import { buildPublicPath, normalizeSlugInput, validateSlug } from '@/features/publications/slug';
import { buildCardRenderModel } from '@/templates/render-model';
import { isValidModel } from '@/templates/registry';

export type PublishCardResult =
  | {
      ok: true;
      data: { slug: string; path: string; publishedAt: string; updatedAt: string; wasUpdate: boolean };
    }
  | {
      ok: false;
      code: 'unauthorized' | 'invalid_input' | 'invalid_slug' | 'slug_taken' | 'validation' | 'not_found' | 'unexpected';
      error: string;
      field?: 'slug' | 'card';
      issues?: ExportIssue[];
    };

function validationResult(issues: ExportIssue[]): PublishCardResult {
  return {
    ok: false,
    code: 'validation',
    error: 'Faltam ajustes no cartão antes de publicar a página.',
    field: 'card',
    issues,
  };
}

/**
 * Valida o cartão com as mesmas regras do PDF e grava (ou atualiza) o snapshot público.
 * O link público só muda quando esta ação é chamada — editar o rascunho não altera a página no ar.
 */
export async function publishCardAction(input: { cardId: string; slug: string }): Promise<PublishCardResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, code: 'unauthorized', error: 'Sua sessão expirou. Entre novamente para publicar.' };

  const parsedCardId = cardIdSchema.safeParse(input?.cardId);
  if (!parsedCardId.success) return { ok: false, code: 'invalid_input', error: 'Cartão inválido.' };

  const slug = normalizeSlugInput(String(input?.slug ?? ''));
  const slugError = validateSlug(slug);
  if (slugError) return { ok: false, code: 'invalid_slug', error: slugError, field: 'slug' };

  try {
    const supabase = await createClient();
    const card = await getCard(supabase, user.id, parsedCardId.data);
    if (!card) return { ok: false, code: 'not_found', error: 'Cartão não encontrado. Ele pode ter sido excluído.' };
    if (!isValidModel(card.familyKey, card.finishKey)) {
      return { ok: false, code: 'invalid_input', error: 'O modelo deste cartão não está mais disponível. Escolha outro modelo.' };
    }

    const issues = validateForExport({ content: card.content });
    if (issues.length > 0) return validationResult(issues);

    if (foreignAssetPaths(card.content, user.id, card.id).length > 0) {
      return { ok: false, code: 'validation', error: 'Uma das imagens não pertence a este cartão. Envie a imagem novamente.' };
    }

    // Confere o teto de páginas/estrutura antes de publicar.
    try {
      const plan = buildCardRenderModel(card as CardRecord, {});
      if (plan.totalPages > LIMITS.maxPdfPages) {
        return { ok: false, code: 'validation', error: `O cartão passou do limite de ${LIMITS.maxPdfPages} páginas.` };
      }
    } catch {
      return { ok: false, code: 'validation', error: 'Não foi possível montar o cartão com o conteúdo atual.' };
    }

    const existing = await getPublicationForCard(supabase, user.id, card.id);
    const admin = createAdminClient();
    if (await isSlugTaken(admin, slug, card.id)) {
      return { ok: false, code: 'slug_taken', error: 'Esse endereço já está em uso. Escolha outro.', field: 'slug' };
    }

    const publication = await upsertPublication(supabase, {
      cardId: card.id,
      userId: user.id,
      slug,
      segment: card.segment,
      familyKey: card.familyKey,
      finishKey: card.finishKey,
      content: card.content,
    });

    revalidatePath('/cartoes');
    return {
      ok: true,
      data: {
        slug: publication.slug,
        path: buildPublicPath(publication.slug),
        publishedAt: publication.publishedAt,
        updatedAt: publication.updatedAt,
        wasUpdate: Boolean(existing),
      },
    };
  } catch (error) {
    if (error instanceof SlugTakenError) {
      return { ok: false, code: 'slug_taken', error: error.message, field: 'slug' };
    }
    if (error instanceof InvalidSlugError) {
      return { ok: false, code: 'invalid_slug', error: error.message, field: 'slug' };
    }
    if (error instanceof PublicationValidationError) {
      return { ok: false, code: 'validation', error: error.message, field: 'card' };
    }
    console.error('[publications] erro ao publicar', error);
    return { ok: false, code: 'unexpected', error: 'Não foi possível publicar a página agora. Tente novamente em instantes.' };
  }
}

export type UnpublishCardResult = { ok: true } | { ok: false; error: string };

export async function unpublishCardAction(cardId: string): Promise<UnpublishCardResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: 'Sua sessão expirou. Entre novamente.' };
  const parsed = cardIdSchema.safeParse(cardId);
  if (!parsed.success) return { ok: false, error: 'Cartão inválido.' };

  try {
    const supabase = await createClient();
    const card = await getCard(supabase, user.id, parsed.data);
    if (!card) return { ok: false, error: 'Cartão não encontrado. Ele pode ter sido excluído.' };
    await deletePublication(supabase, user.id, card.id);
    revalidatePath('/cartoes');
    return { ok: true };
  } catch (error) {
    console.error('[publications] erro ao despublicar', error);
    return { ok: false, error: 'Não foi possível despublicar a página agora. Tente novamente em instantes.' };
  }
}

export type SlugCheckResult =
  | { ok: true; normalized: string; available: boolean }
  | { ok: false; error: string };

/** Verifica em tempo real se um endereço está livre (ignorando o próprio cartão). */
export async function checkSlugAvailabilityAction(input: { slug: string; cardId?: string }): Promise<SlugCheckResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: 'Sua sessão expirou. Entre novamente.' };

  const slug = normalizeSlugInput(String(input?.slug ?? ''));
  const error = validateSlug(slug);
  if (error) return { ok: false, error };

  let exceptCardId: string | undefined;
  if (input?.cardId) {
    const parsed = cardIdSchema.safeParse(input.cardId);
    if (!parsed.success) return { ok: false, error: 'Cartão inválido.' };
    exceptCardId = parsed.data;
  }

  try {
    const admin = createAdminClient();
    const taken = await isSlugTaken(admin, slug, exceptCardId);
    return { ok: true, normalized: slug, available: !taken };
  } catch (error) {
    console.error('[publications] erro ao verificar endereço', error);
    return { ok: false, error: 'Não foi possível verificar o endereço agora.' };
  }
}
