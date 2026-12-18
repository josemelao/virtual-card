import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { brand } from '@/config/brand';
import { signAssetUrls } from '@/features/cards/assets';
import type { CardRecord } from '@/features/cards/schema';
import { getPublishedCard } from '@/features/publications/server';
import { WebCard } from '@/features/web-card/web-card';
import { buildWebCardModel } from '@/features/web-card/web-model';
import { createAdminClient } from '@/lib/supabase/admin';
import { getFamilyOrFallback, getFinishDefinition } from '@/templates/registry';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const publication = await getPublishedCard(slug);
  if (!publication) {
    return {
      title: 'Cartão não encontrado',
      description: 'Este cartão digital não está disponível.',
      robots: { index: false, follow: false },
    };
  }

  const name = publication.content.businessName.trim() || 'Cartão digital';
  const category = publication.content.categoryLabel.trim();
  const title = category ? `${name} — ${category}` : name;
  const description =
    publication.content.description.trim() ||
    `Fale com ${name} pelo WhatsApp, veja a localização, o Instagram e o catálogo completo.`;
  const path = `/c/${publication.slug}`;
  const image = `${path}/opengraph-image`;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    robots: { index: true, follow: true },
    openGraph: {
      type: 'website',
      locale: 'pt_BR',
      siteName: brand.name,
      url: path,
      title,
      description,
      images: [{ url: image, width: 1200, height: 630, alt: `Cartão digital de ${name}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ url: image, alt: `Cartão digital de ${name}` }],
    },
  };
}

export default async function PublicCardPage({ params }: PageProps) {
  const { slug } = await params;
  const publication = await getPublishedCard(slug);
  if (!publication) notFound();

  const family = getFamilyOrFallback(publication.familyKey);
  const finish = getFinishDefinition(family.key, publication.finishKey);

  // O bucket é privado: as URLs das imagens são assinadas no servidor a cada visita,
  // sempre restritas à pasta do dono/cartão publicado.
  const admin = createAdminClient();
  const assetUrls = await signAssetUrls(
    admin,
    publication.content,
    3600,
    `${publication.userId}/${publication.cardId}/`,
  );

  const record: CardRecord = {
    id: publication.cardId,
    userId: publication.userId,
    segment: publication.segment,
    familyKey: family.key,
    finishKey: finish.key,
    content: publication.content,
    createdAt: publication.publishedAt,
    updatedAt: publication.updatedAt,
  };

  const model = buildWebCardModel(record, assetUrls);

  return (
    <main>
      <WebCard familyKey={family.key} finish={finish} model={model} />
    </main>
  );
}
