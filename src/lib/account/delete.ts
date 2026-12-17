import 'server-only';
import { collectAssetPaths } from '@/features/cards/asset-paths';
import { parseStoredContent } from '@/features/cards/normalize';
import { SEGMENTS, type Segment } from '@/features/cards/schema';
import { createAdminClient } from '@/lib/supabase/admin';

function toSegment(value: unknown): Segment {
  return typeof value === 'string' && (SEGMENTS as readonly string[]).includes(value) ? (value as Segment) : 'other';
}

/**
 * Remove as imagens de um cartão que não são mais usadas por nenhum outro cartão da conta.
 *
 * Importante: um cartão duplicado compartilha os mesmos arquivos do original (as referências
 * apontam para a pasta do cartão de origem). Por isso a limpeza é feita por caminho de arquivo
 * e não apagando a pasta inteira: assim, excluir o original não quebra as imagens da cópia, e
 * excluir a última cópia que usa um arquivo finalmente o remove do bucket.
 */
export async function removeCardAssets(userId: string, cardId: string): Promise<void> {
  const admin = createAdminClient();
  const prefix = `${userId}/${cardId}`;

  const { data: cards, error } = await admin.from('cards').select('id, segment, content').eq('user_id', userId);
  if (error) throw error;

  const ownPaths = new Set<string>();
  const otherPaths = new Set<string>();

  for (const row of cards ?? []) {
    const paths = collectAssetPaths(parseStoredContent(toSegment(row.segment), row.content));
    for (const path of paths) {
      if (row.id === cardId) ownPaths.add(path);
      else otherPaths.add(path);
    }
  }

  const removable = new Set<string>();

  // Arquivos referenciados por este cartão (mesmo que fiquem em pasta compartilhada com o original).
  for (const path of ownPaths) {
    if (!otherPaths.has(path) && path.startsWith(`${userId}/`)) removable.add(path);
  }

  // Arquivos órfãos que estejam na própria pasta do cartão (ex.: imagem trocada antes de salvar).
  const { data: files } = await admin.storage.from('card-assets').list(prefix, { limit: 200 });
  for (const file of files ?? []) {
    const fullPath = `${prefix}/${file.name}`;
    if (!otherPaths.has(fullPath)) removable.add(fullPath);
  }

  if (removable.size > 0) {
    await admin.storage.from('card-assets').remove([...removable]);
  }
}

/**
 * Exclui a conta de vez: imagens dos cartões (respeitando arquivos compartilhados entre cópias),
 * registro em auth.users (perfil e cartões caem por cascade). Usa service role — só no servidor.
 */
export async function deleteUserAccount(userId: string): Promise<void> {
  const admin = createAdminClient();
  const { data: cards, error: cardsError } = await admin.from('cards').select('id').eq('user_id', userId);
  if (cardsError) throw cardsError;

  for (const card of cards ?? []) {
    await removeCardAssets(userId, card.id as string);
  }

  // Garante que nenhum arquivo residual da pasta do usuário fique para trás.
  const { data: userFiles } = await admin.storage.from('card-assets').list(userId, { limit: 200 });
  for (const entry of userFiles ?? []) {
    // "entry" pode ser uma pasta de cartão; lista e remove o conteúdo interno.
    const folder = `${userId}/${entry.name}`;
    const { data: inner } = await admin.storage.from('card-assets').list(folder, { limit: 200 });
    if (inner?.length) {
      await admin.storage.from('card-assets').remove(inner.map((file) => `${folder}/${file.name}`));
    }
  }

  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) throw error;
}
