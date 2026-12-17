import type { Metadata } from 'next';
import { ExpiredResetLink, ResetPasswordForm } from '@/components/auth/password-forms';
import { getCurrentUser } from '@/lib/auth/user';

export const metadata: Metadata = {
  title: 'Criar nova senha',
  description: 'Escolha uma nova senha para sua conta.',
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage() {
  const user = await getCurrentUser();
  return user ? <ResetPasswordForm /> : <ExpiredResetLink />;
}
