import 'server-only';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { supabaseServiceRoleKey, supabaseUrl } from './env';

/**
 * Cliente com service role. Só pode ser importado em código de servidor
 * (ações, rotas, scripts). Nunca exponha a chave ao navegador.
 */
export function createAdminClient() {
  return createSupabaseClient(supabaseUrl(), supabaseServiceRoleKey(), {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
