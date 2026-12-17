import 'server-only';
import { createAdminClient } from '@/lib/supabase/admin';

/** Remove todas as imagens de um cartão no bucket privado. */
export async function removeCardAssets(userId: string, cardId: string): Promise<void> {
  const admin = createAdminClient();
  const prefix = `${userId}/${cardId}`;
  const { data: files } = await admin.storage.from('card-assets').list(prefix, { limit: 200 });
  if (!files?.length) return;
  await admin.storage
    .from('card-assets')
    .remove(files.map((file) => `${prefix}/${file.name}`));
}

/**
 * Exclui a conta de vez: imagens dos cartões, registro em auth.users
 * (perfil e cartões caem por cascade). Usa service role — só no servidor.
 */
export async function deleteUserAccount(userId: string): Promise<void> {
  const admin = createAdminClient();
  const { data: cards, error: cardsError } = await admin.from('cards').select('id').eq('user_id', userId);
  if (cardsError) throw cardsError;

  for (const card of cards ?? []) {
    await removeCardAssets(userId, card.id as string);
  }

  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) throw error;
}
