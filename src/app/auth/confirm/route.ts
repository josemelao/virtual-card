import { NextResponse, type NextRequest } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { sanitizeNext } from '@/lib/auth/redirect';
import { createClient } from '@/lib/supabase/server';

/** Destino de links de e-mail (confirmação de conta e recuperação de senha). */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type');
  const nextParam = searchParams.get('next');
  const next = nextParam === '/redefinir-senha' ? '/redefinir-senha' : sanitizeNext(nextParam);

  const failure = NextResponse.redirect(new URL('/entrar?erro=link-invalido', origin));
  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, origin));
    return failure;
  }

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: type as EmailOtpType });
    if (!error) return NextResponse.redirect(new URL(next, origin));
    return failure;
  }

  return failure;
}
