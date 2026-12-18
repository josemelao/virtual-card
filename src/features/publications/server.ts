import 'server-only';
import { cache } from 'react';
import { createAdminClient } from '@/lib/supabase/admin';
import { findPublicationBySlug } from './data';
import type { CardPublication } from './schema';

/**
 * Lê a versão publicada de um cartão pelo endereço. Roda apenas no servidor,
 * com service role, porque o snapshot publicado não é exposto pelas políticas RLS.
 * `cache` evita repetir a consulta entre generateMetadata e a página na mesma requisição.
 */
export const getPublishedCard = cache(async (slug: string): Promise<CardPublication | null> => {
  try {
    const admin = createAdminClient();
    return await findPublicationBySlug(admin, slug);
  } catch (error) {
    console.error('[publications] falha ao buscar publicação', error);
    return null;
  }
});
