import 'server-only';
import { redirect } from 'next/navigation';
import { signAssetUrls } from '@/features/cards/assets';
import { cardAssetPrefix } from '@/features/cards/asset-paths';
import { getCard, listCards } from '@/features/cards/data';
import type { CardRecord } from '@/features/cards/schema';
import { getPublicationForCard, listPublicationSummaries } from '@/features/publications/data';
import { snapshotOf, type PublicationSnapshot } from '@/features/publications/schema';
import { getCurrentUser, type CurrentUser } from '@/lib/auth/user';
import { createClient } from '@/lib/supabase/server';

export interface EditorCardData {
  card: CardRecord;
  assetUrls: Record<string, string>;
  publication: PublicationSnapshot | null;
}

export interface DashboardPublication {
  slug: string;
  publishedAt: string;
}

export interface DashboardCardData {
  card: CardRecord;
  assetUrls: Record<string, string>;
  publication: DashboardPublication | null;
}

export async function requireUserOrRedirect(next?: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(next ? `/entrar?next=${encodeURIComponent(next)}` : '/entrar');
  }
  return user;
}

export async function loadEditorCard(id: string): Promise<EditorCardData | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  const supabase = await createClient();
  const card = await getCard(supabase, user.id, id);
  if (!card) return null;
  const [assetUrls, publication] = await Promise.all([
    signAssetUrls(supabase, card.content, 3600, cardAssetPrefix(user.id, card.id)),
    getPublicationForCard(supabase, user.id, card.id),
  ]);
  return { card, assetUrls, publication: publication ? snapshotOf(publication) : null };
}

export async function loadDashboardCards(): Promise<DashboardCardData[]> {
  const user = await getCurrentUser();
  if (!user) return [];
  const supabase = await createClient();
  const [cards, publications] = await Promise.all([
    listCards(supabase, user.id),
    listPublicationSummaries(supabase, user.id),
  ]);
  const publishedByCard = new Map(publications.map((publication) => [publication.cardId, publication]));

  return Promise.all(
    cards.map(async (card) => {
      const publication = publishedByCard.get(card.id);
      return {
        card,
        assetUrls: await signAssetUrls(supabase, card.content, 3600, cardAssetPrefix(user.id, card.id)),
        publication: publication ? { slug: publication.slug, publishedAt: publication.publishedAt } : null,
      };
    }),
  );
}
