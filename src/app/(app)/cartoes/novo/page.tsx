import type { Metadata } from 'next';
import { AppHeader } from '@/components/app/app-header';
import { NewCardWizard } from '@/features/gallery/new-card-wizard';
import { displayName } from '@/lib/auth/user';
import { requireUserOrRedirect } from '@/features/cards/server';

export const metadata: Metadata = {
  title: 'Novo cartão',
  robots: { index: false, follow: false },
};

export default async function NewCardPage() {
  const user = await requireUserOrRedirect('/cartoes/novo');
  return (
    <div className="min-h-dvh">
      <AppHeader userName={displayName(user)} email={user.email} active="cards" />
      <main className="container-page py-8 sm:py-10">
        <NewCardWizard />
        <div className="h-12" />
      </main>
    </div>
  );
}
