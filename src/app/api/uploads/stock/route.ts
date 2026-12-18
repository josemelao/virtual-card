import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { NextResponse, type NextRequest } from 'next/server';
import { AssetError, CardAssetForbiddenError, uploadCardAsset } from '@/features/cards/assets';
import { cardIdSchema } from '@/features/cards/schema';
import { getStockPhoto, type StockUsage } from '@/features/cards/stock';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const maxDuration = 30;

function fail(status: number, code: string, error: string) {
  return NextResponse.json({ ok: false, code, error }, { status });
}

/** Aplica uma foto do banco gratuito ao cartão (copia para o bucket privado e devolve ref + URL assinada). */
export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (origin) {
    try {
      if (new URL(origin).host !== request.nextUrl.host) return fail(403, 'bad_origin', 'Origem não permitida.');
    } catch {
      return fail(403, 'bad_origin', 'Origem não permitida.');
    }
  }

  let body: { cardId?: unknown; usage?: unknown; stockId?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return fail(400, 'bad_request', 'Não conseguimos ler o pedido.');
  }

  const cardId = cardIdSchema.safeParse(String(body.cardId ?? ''));
  if (!cardId.success) return fail(400, 'bad_card', 'Cartão inválido.');
  const usage = String(body.usage ?? '');
  if (usage !== 'cover' && usage !== 'item') return fail(400, 'bad_usage', 'Tipo de imagem inválido.');
  const photo = getStockPhoto(String(body.stockId ?? ''));
  if (!photo || !photo.usages.includes(usage as StockUsage)) return fail(404, 'stock_not_found', 'Foto não encontrada.');

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return fail(401, 'unauthorized', 'Entre na sua conta para usar uma foto.');

  try {
    const bytes = await readFile(join(process.cwd(), 'public', 'samples', photo.file));
    const uploaded = await uploadCardAsset(supabase, user.id, cardId.data, { bytes, usage: usage as StockUsage });
    return NextResponse.json({ ok: true, ...uploaded });
  } catch (error) {
    if (error instanceof CardAssetForbiddenError) return fail(404, 'card_not_found', 'Cartão não encontrado.');
    if (error instanceof AssetError) return fail(error.code === 'too_large' ? 413 : 422, error.code, error.message);
    console.error('[uploads/stock] erro inesperado', error);
    return fail(500, 'stock_failed', 'Não foi possível usar a foto agora. Tente novamente.');
  }
}
