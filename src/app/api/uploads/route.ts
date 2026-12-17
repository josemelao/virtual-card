import { NextResponse, type NextRequest } from 'next/server';
import {
  ASSET_USAGES,
  AssetError,
  CardAssetForbiddenError,
  uploadCardAsset,
  type AssetUsage,
} from '@/features/cards/assets';
import { cardIdSchema } from '@/features/cards/schema';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const maxDuration = 30;

const MAX_BODY_BYTES = 6 * 1024 * 1024;

function fail(status: number, code: string, error: string) {
  return NextResponse.json({ ok: false, code, error }, { status });
}

export async function POST(request: NextRequest) {
  // Proteção básica contra CSRF: se houver Origin, precisa ser a mesma origem.
  const origin = request.headers.get('origin');
  if (origin) {
    try {
      if (new URL(origin).host !== request.nextUrl.host) return fail(403, 'bad_origin', 'Origem não permitida.');
    } catch {
      return fail(403, 'bad_origin', 'Origem não permitida.');
    }
  }

  const length = Number(request.headers.get('content-length') ?? '0');
  if (Number.isFinite(length) && length > MAX_BODY_BYTES) {
    return fail(413, 'too_large', 'A imagem passa de 5 MB. Escolha um arquivo menor.');
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return fail(401, 'unauthorized', 'Entre na sua conta para enviar imagens.');

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(400, 'bad_request', 'Não conseguimos ler o envio.');
  }

  const file = form.get('file');
  const cardId = String(form.get('cardId') ?? '');
  const usage = String(form.get('usage') ?? '');

  if (!(file instanceof File)) return fail(400, 'missing_file', 'Escolha uma imagem para enviar.');
  if (!ASSET_USAGES.includes(usage as AssetUsage)) return fail(400, 'bad_usage', 'Tipo de imagem inválido.');
  const id = cardIdSchema.safeParse(cardId);
  if (!id.success) return fail(400, 'bad_card', 'Cartão inválido.');
  if (file.size === 0) return fail(400, 'empty_file', 'O arquivo está vazio.');
  if (file.size > 5 * 1024 * 1024) return fail(413, 'too_large', 'A imagem passa de 5 MB. Escolha um arquivo menor.');

  try {
    const bytes = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadCardAsset(supabase, user.id, id.data, { bytes, usage: usage as AssetUsage });
    return NextResponse.json({ ok: true, ...uploaded });
  } catch (error) {
    if (error instanceof CardAssetForbiddenError) {
      return fail(404, 'card_not_found', 'Cartão não encontrado.');
    }
    if (error instanceof AssetError) {
      return fail(error.code === 'too_large' ? 413 : 422, error.code, error.message);
    }
    console.error('[uploads] erro inesperado', error);
    return fail(500, 'upload_failed', 'Não foi possível enviar a imagem agora. Tente novamente.');
  }
}
