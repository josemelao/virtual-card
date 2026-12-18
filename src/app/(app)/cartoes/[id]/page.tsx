import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getSiteUrl } from '@/config/brand';
import { EditorApp } from '@/features/editor/editor-app';
import { loadEditorCard } from '@/features/cards/server';
import { getCurrentUser } from '@/lib/auth/user';

export const metadata: Metadata = {
  title: 'Editar cartão',
  robots: { index: false, follow: false },
};

export default async function EditCardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(`/entrar?next=${encodeURIComponent(`/cartoes/${id}`)}`);

  const data = await loadEditorCard(id);
  if (!data) notFound();

  return (
    <EditorApp
      card={data.card}
      assetUrls={data.assetUrls}
      initialPublication={data.publication}
      siteOrigin={getSiteUrl()}
    />
  );
}
