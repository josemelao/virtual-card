import { NextResponse, type NextRequest } from 'next/server';
import { getCard } from '@/features/cards/data';
import { buildPdfFilename } from '@/features/cards/format';
import { cardIdSchema, LIMITS } from '@/features/cards/schema';
import { validateForExport } from '@/features/cards/validate';
import { getCurrentUser } from '@/lib/auth/user';
import { getRequestOrigin } from '@/lib/auth/origin';
import { pdfResponseHeaders, renderCardPdf } from '@/lib/pdf/render';
import { createClient } from '@/lib/supabase/server';
import { buildCardRenderModel } from '@/templates/render-model';
import { isValidModel } from '@/templates/registry';

export const runtime = 'nodejs';
export const maxDuration = 60;

function jsonError(status: number, code: string, error: string, extra?: Record<string, unknown>) {
  return NextResponse.json({ ok: false, code, error, ...extra }, { status });
}

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const origin = request.headers.get('origin');
  if (origin) {
    try {
      if (new URL(origin).host !== request.nextUrl.host) return jsonError(403, 'bad_origin', 'Origem não permitida.');
    } catch {
      return jsonError(403, 'bad_origin', 'Origem não permitida.');
    }
  }

  const user = await getCurrentUser();
  if (!user) return jsonError(401, 'unauthorized', 'Entre na sua conta para baixar o PDF.');

  const { id } = await context.params;
  const parsedId = cardIdSchema.safeParse(id);
  if (!parsedId.success) return jsonError(400, 'bad_card', 'Cartão inválido.');

  const supabase = await createClient();
  const card = await getCard(supabase, user.id, parsedId.data);
  if (!card) return jsonError(404, 'not_found', 'Cartão não encontrado. Ele pode ter sido excluído.');
  if (!isValidModel(card.familyKey, card.finishKey)) {
    return jsonError(422, 'invalid_model', 'O modelo deste cartão não está mais disponível. Escolha outro modelo e tente de novo.');
  }

  const issues = validateForExport({ content: card.content });
  if (issues.length > 0) {
    return jsonError(422, 'validation', 'Faltam alguns dados para gerar o PDF.', { issues });
  }

  try {
    const plan = buildCardRenderModel(card, {});
    if (plan.totalPages > LIMITS.maxPdfPages) {
      return jsonError(422, 'too_many_pages', `O PDF permite no máximo ${LIMITS.maxPdfPages} páginas.`);
    }
  } catch {
    return jsonError(422, 'too_many_pages', `O PDF permite no máximo ${LIMITS.maxPdfPages} páginas.`);
  }

  try {
    const baseUrl = await getRequestOrigin();
    const pdf = await renderCardPdf({ baseUrl, cardId: card.id, userId: user.id });
    const filename = buildPdfFilename(card.content.businessName);
    return new Response(new Uint8Array(pdf), {
      status: 200,
      headers: {
        ...pdfResponseHeaders(card.content.businessName),
        'Content-Length': String(pdf.length),
        'X-Pdf-Filename': encodeURIComponent(filename),
      },
    });
  } catch (error) {
    console.error('[pdf] falha ao gerar PDF', error);
    return jsonError(500, 'pdf_failed', 'Não foi possível gerar o PDF agora. Tente novamente em instantes.');
  }
}
