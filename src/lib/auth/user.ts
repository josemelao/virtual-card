import 'server-only';
import { createClient } from '@/lib/supabase/server';

export interface CurrentUser {
  id: string;
  email: string;
  fullName: string;
}

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  const user = data.user;
  return {
    id: user.id,
    email: user.email ?? '',
    fullName: (user.user_metadata?.full_name as string | undefined)?.trim() ?? '',
  };
}

/** Nome de exibição: perfil ou prefixo do e-mail. */
export function displayName(user: Pick<CurrentUser, 'fullName' | 'email'>): string {
  if (user.fullName.trim()) return user.fullName.trim();
  const local = user.email.split('@')[0] ?? '';
  return local ? local.charAt(0).toUpperCase() + local.slice(1) : 'Lojista';
}
