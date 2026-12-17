import type { Metadata } from 'next';
import { ForgotPasswordForm } from '@/components/auth/password-forms';

export const metadata: Metadata = {
  title: 'Recuperar senha',
  description: 'Peça um link para criar uma nova senha da sua conta.',
  robots: { index: false, follow: true },
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
