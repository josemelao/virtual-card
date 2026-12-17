import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { signAssetUrls } from '@/features/cards/assets';
import { mapRowToCardRecord, type CardRow } from '@/features/cards/data';
import { LIMITS } from '@/features/cards/schema';
import { buildCardRenderModel } from '@/templates/render-model';
import { getFamily, resolveFinishKey } from '@/templates/registry';
import { PrintDocument } from '@/templates/print-document';
import { verifyRenderToken } from '@/lib/pdf/token';
import { createAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

export const metadata: Metadata = {
  title: 'Cartão digital',
  robots: { index: false, follow: false, nocache: true },
};

export default async function RenderPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const payload = await verifyRenderToken(token);
  if (!payload) notFound();

  const admin = createAdminClient();
  const { data, error } = await admin
    .from('cards')
    .select('id, user_id, segment, family_key, finish_key, content, created_at, updated_at')
    .eq('id', payload.cardId)
    .eq('user_id', payload.userId)
    .maybeSingle();

  if (error || !data) notFound();

  const card = mapRowToCardRecord(data as CardRow);
  const family = getFamily(card.familyKey);
  if (!family) notFound();

  const finishKey = resolveFinishKey(family, card.finishKey);
  const assetUrls = await signAssetUrls(admin, card.content, 900);
  const model = buildCardRenderModel({ ...card, familyKey: family.key, finishKey }, assetUrls);
  if (model.totalPages > LIMITS.maxPdfPages) notFound();

  return <PrintDocument family={family} model={model} />;
}
