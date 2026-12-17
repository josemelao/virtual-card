'use server';

import { revalidatePath } from 'next/cache';
import { removeCardAssets } from '@/lib/account/delete';
import { getCurrentUser } from '@/lib/auth/user';
import { createClient } from '@/lib/supabase/server';
import {
  CardLimitError,
  CardNotFoundError,
  CardValidationError,
  createCardRecord,
  deleteCardRecord,
  duplicateCardRecord,
  getCard,
  updateCardRecord,
} from '@/features/cards/data';
import { cardIdSchema, createCardInputSchema, saveCardInputSchema, type CreateCardInput, type SaveCardInput } from '@/features/cards/schema';
import { isValidModel } from '@/templates/registry';

export type CardActionResult<T = undefined> = { ok: true; data: T } | { ok: false; error: string; code?: string };

function friendlyError(error: unknown): CardActionResult<never> {
  if (error instanceof CardLimitError) return { ok: false, error: error.message, code: 'card_limit' };
  if (error instanceof CardNotFoundError) return { ok: false, error: 'Cartão não encontrado. Ele pode ter sido excluído.', code: 'not_found' };
  if (error instanceof CardValidationError) return { ok: false, error: error.message, code: 'validation' };
  console.error('[cards action] erro inesperado', error);
  return { ok: false, error: 'Não foi possível concluir agora. Tente novamente.', code: 'unexpected' };
}

export async function createCardAction(input: CreateCardInput): Promise<CardActionResult<{ id: string }>> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: 'Sua sessão expirou. Entre novamente.', code: 'unauthorized' };

  const parsed = createCardInputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'Dados do cartão inválidos.', code: 'validation' };
  if (!isValidModel(parsed.data.familyKey, parsed.data.finishKey)) {
    return { ok: false, error: 'Escolha um modelo disponível na galeria.', code: 'invalid_model' };
  }

  try {
    const supabase = await createClient();
    const card = await createCardRecord(supabase, user.id, parsed.data);
    revalidatePath('/cartoes');
    return { ok: true, data: { id: card.id } };
  } catch (error) {
    return friendlyError(error);
  }
}

export async function saveCardAction(input: SaveCardInput): Promise<CardActionResult<{ updatedAt: string }>> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: 'Sua sessão expirou. Entre novamente para salvar.', code: 'unauthorized' };

  const parsed = saveCardInputSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'Confira os dados do cartão.', code: 'validation' };
  }
  if (!isValidModel(parsed.data.familyKey, parsed.data.finishKey)) {
    return { ok: false, error: 'Modelo inválido. Escolha outro na galeria.', code: 'invalid_model' };
  }

  try {
    const supabase = await createClient();
    const card = await updateCardRecord(supabase, user.id, parsed.data);
    return { ok: true, data: { updatedAt: card.updatedAt } };
  } catch (error) {
    return friendlyError(error);
  }
}

export async function deleteCardAction(id: string): Promise<CardActionResult<undefined>> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: 'Sua sessão expirou. Entre novamente.', code: 'unauthorized' };
  const parsed = cardIdSchema.safeParse(id);
  if (!parsed.success) return { ok: false, error: 'Cartão inválido.', code: 'validation' };

  try {
    const supabase = await createClient();
    const existing = await getCard(supabase, user.id, parsed.data);
    if (!existing) return { ok: false, error: 'Cartão não encontrado. Ele pode ter sido excluído.', code: 'not_found' };

    // Primeiro apaga as imagens (service role, depois de confirmar o dono) e depois o registro.
    try {
      await removeCardAssets(user.id, existing.id);
    } catch (error) {
      console.error('[cards action] falha ao limpar imagens', error);
    }
    const deleted = await deleteCardRecord(supabase, user.id, parsed.data);
    if (!deleted) return { ok: false, error: 'Cartão não encontrado. Ele pode ter sido excluído.', code: 'not_found' };
    revalidatePath('/cartoes');
    return { ok: true, data: undefined };
  } catch (error) {
    return friendlyError(error);
  }
}

export async function duplicateCardAction(id: string): Promise<CardActionResult<{ id: string }>> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: 'Sua sessão expirou. Entre novamente.', code: 'unauthorized' };
  const parsed = cardIdSchema.safeParse(id);
  if (!parsed.success) return { ok: false, error: 'Cartão inválido.', code: 'validation' };

  try {
    const supabase = await createClient();
    const copy = await duplicateCardRecord(supabase, user.id, parsed.data);
    revalidatePath('/cartoes');
    return { ok: true, data: { id: copy.id } };
  } catch (error) {
    return friendlyError(error);
  }
}
