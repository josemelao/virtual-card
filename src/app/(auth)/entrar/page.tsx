import type { Metadata } from 'next';
import { LoginForm } from '@/components/auth/login-form';
import { isGoogleAuthEnabled } from '@/lib/auth/google';
import { sanitizeNext } from '@/lib/auth/redirect';

export const metadata: Metadata = {
  title: 'Entrar',
  description: 'Entre na sua conta para editar e baixar seus cartões digitais.',
  robots: { index: false, follow: true },
};

function resolveError(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  if (raw === 'link-invalido') return 'O link que você abriu expirou ou já foi usado. Peça um novo link e tente outra vez.';
  if (raw === 'oauth') return 'Não foi possível entrar com o Google. Tente novamente ou use seu e-mail e senha.';
  return raw.slice(0, 200);
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; erro?: string }> }) {
  const params = await searchParams;
  const next = sanitizeNext(params.next);
  return <LoginForm next={next} googleEnabled={isGoogleAuthEnabled()} initialError={resolveError(params.erro)} />;
}
