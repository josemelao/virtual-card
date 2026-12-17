import type { Metadata } from 'next';
import { SignupForm } from '@/components/auth/signup-form';
import { isGoogleAuthEnabled } from '@/lib/auth/google';

export const metadata: Metadata = {
  title: 'Criar conta grátis',
  description: 'Crie sua conta gratuita e monte seu cartão digital em PDF com botões e catálogo.',
  robots: { index: false, follow: true },
};

export default function SignupPage() {
  return <SignupForm googleEnabled={isGoogleAuthEnabled()} />;
}
