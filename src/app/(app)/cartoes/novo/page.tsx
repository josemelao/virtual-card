import type { Metadata } from 'next';
import { AppHeader } from '@/components/app/app-header';
import { NewCardWizard } from '@/features/gallery/new-card-wizard';
import { displayName } from '@/lib/auth/user';
import { requireUserOrRedirect } from '@/features/cards/server';
import { isValidModel } from '@/templates/registry';

export const metadata: Metadata = {
  title: 'Novo cartão',
  robots: { index: false, follow: false },
};

export default async function NewCardPage({
  searchParams,
}: {
  searchParams: Promise<{ modelo?: string }>;
}) {
  const user = await requireUserOrRedirect('/cartoes/novo');
  const { modelo } = await searchParams;
  let initialModel: { familyKey: string; finishKey: string } | null = null;
  if (typeof modelo === 'string') {
    const [familyKey, finishKey] = modelo.split(':');
    if (familyKey && finishKey && isValidModel(familyKey, finishKey)) {
      initialModel = { familyKey, finishKey };
    }
  }
  return (
    <div className="min-h-dvh">
      <AppHeader userName={displayName(user)} email={user.email} active="cards" />
      <main className="container-page py-8 sm:py-10">
        <NewCardWizard initialModel={initialModel} />
        <div className="h-12" />
      </main>
    </div>
  );
}
