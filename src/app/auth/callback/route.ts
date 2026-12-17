import { NextResponse, type NextRequest } from 'next/server';
import { sanitizeNext } from '@/lib/auth/redirect';
import { createClient } from '@/lib/supabase/server';

/** Retorno do login social (Google) com código PKCE. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = sanitizeNext(searchParams.get('next'));

  if (!code) return NextResponse.redirect(new URL('/entrar?erro=oauth', origin));

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(new URL('/entrar?erro=oauth', origin));

  return NextResponse.redirect(new URL(next, origin));
}
