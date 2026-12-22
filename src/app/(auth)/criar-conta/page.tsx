import type { Metadata } from 'next';
import { SignupForm } from '@/components/auth/signup-form';
import { isGoogleAuthEnabled } from '@/lib/auth/google';
import { getFamily, getFinishDefinition, isValidModel } from '@/templates/registry';

export const metadata: Metadata = {
  title: 'Criar conta grátis',
  description: 'Crie sua conta gratuita e monte seu cartão digital em PDF com botões e catálogo.',
  robots: { index: false, follow: true },
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ modelo?: string }>;
}) {
  const { modelo } = await searchParams;
  let selectedModel: string | null = null;
  if (typeof modelo === 'string') {
    const [familyKey, finishKey] = modelo.split(':');
    if (familyKey && finishKey && isValidModel(familyKey, finishKey)) {
      const family = getFamily(familyKey);
      if (family) selectedModel = `${family.name} ${getFinishDefinition(familyKey, finishKey).name}`;
    }
  }
  return <SignupForm googleEnabled={isGoogleAuthEnabled()} selectedModel={selectedModel} />;
}
