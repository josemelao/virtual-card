import 'server-only';
import { redirect } from 'next/navigation';
import { signAssetUrls } from '@/features/cards/assets';
import { cardAssetPrefix } from '@/features/cards/asset-paths';
import { getCard, listCards } from '@/features/cards/data';
import type { CardRecord } from '@/features/cards/schema';
import { getCurrentUser, type CurrentUser } from '@/lib/auth/user';
import { createClient } from '@/lib/supabase/server';

export interface EditorCardData {
  card: CardRecord;
  assetUrls: Record<string, string>;
}

export interface DashboardCardData {
  card: CardRecord;
  assetUrls: Record<string, string>;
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
  const assetUrls = await signAssetUrls(supabase, card.content, 3600, cardAssetPrefix(user.id, card.id));
  return { card, assetUrls };
}

export async function loadDashboardCards(): Promise<DashboardCardData[]> {
  const user = await getCurrentUser();
  if (!user) return [];
  const supabase = await createClient();
  const cards = await listCards(supabase, user.id);
  return Promise.all(
    cards.map(async (card) => ({
      card,
      assetUrls: await signAssetUrls(supabase, card.content, 3600, cardAssetPrefix(user.id, card.id)),
    })),
  );
}
