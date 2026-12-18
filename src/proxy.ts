import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from '@/lib/supabase/env';

const AUTH_PAGES = new Set(['/entrar', '/criar-conta', '/recuperar-senha']);

function isProtected(pathname: string): boolean {
  return pathname === '/cartoes' || pathname.startsWith('/cartoes/') || pathname === '/conta' || pathname.startsWith('/conta/');
}

export async function proxy(request: NextRequest) {
  if (!isSupabaseConfigured()) return NextResponse.next({ request });

  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl(), supabaseAnonKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) response.cookies.set(name, value, options);
      },
    },
  });

  // Importante: getUser() valida o token no servidor de auth (não confie só no cookie).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname, search } = request.nextUrl;

  if (isProtected(pathname) && !user) {
    const url = request.nextUrl.clone();
    url.pathname = '/entrar';
    url.search = '';
    const next = pathname + search;
    if (next !== '/cartoes') url.searchParams.set('next', next);
    return NextResponse.redirect(url);
  }

  if (user && AUTH_PAGES.has(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = '/cartoes';
    url.search = '';
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Ignora assets estáticos, imagens, rotas de API, autenticação, renderização de PDF
     * e qualquer caminho com extensão de arquivo.
     */
    '/((?!_next/static|_next/image|favicon.ico|fonts/|gallery/|samples/|api/|auth/|render/|render-sample/|web-sample/|c/|icon.svg|robots.txt|sitemap.xml|.*\\..*).*)',
  ],
};
