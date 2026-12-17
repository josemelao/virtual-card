import 'server-only';
import { buildPdfFilename } from '@/features/cards/format';
import { launchPdfBrowser } from './browser';
import { signRenderToken } from './token';

export interface RenderPdfInput {
  baseUrl: string;
  cardId: string;
  userId: string;
  /** Tempo máximo para a rota de impressão ficar pronta (fontes e imagens). */
  readyTimeoutMs?: number;
}

/**
 * Transforma a rota interna de impressão em PDF usando o Chromium.
 * A rota recebe um token HMAC de curta duração; o PDF sai com links e âncoras reais.
 */
export async function renderCardPdf(input: RenderPdfInput): Promise<Buffer> {
  const token = await signRenderToken({ cardId: input.cardId, userId: input.userId }, 240);
  const baseUrl = input.baseUrl.replace(/\/+$/, '');
  const browser = await launchPdfBrowser();

  try {
    const context = await browser.newContext({
      viewport: { width: 1080, height: 1920 },
      deviceScaleFactor: 1,
      locale: 'pt-BR',
      javaScriptEnabled: true,
    });
    const page = await context.newPage();

    const response = await page.goto(`${baseUrl}/render/${token}`, { waitUntil: 'load', timeout: 30_000 });
    if (!response || response.status() !== 200) {
      throw new Error(`Rota de impressão respondeu ${response?.status() ?? 'sem resposta'}.`);
    }

    await page.waitForFunction(() => document.documentElement.dataset.pdfReady === 'true', undefined, {
      timeout: input.readyTimeoutMs ?? 20_000,
    });
    await page.emulateMedia({ media: 'print' });

    const pdf = await page.pdf({
      preferCSSPageSize: true,
      printBackground: true,
      displayHeaderFooter: false,
      margin: { top: '0', right: '0', bottom: '0', left: '0' },
    });

    await context.close();
    return Buffer.from(pdf);
  } finally {
    await browser.close().catch(() => undefined);
  }
}

export function pdfResponseHeaders(businessName: string): Record<string, string> {
  const filename = buildPdfFilename(businessName);
  const ascii = filename.normalize('NFD').replace(/[^\x20-\x7E]/g, '').replace(/"/g, '') || 'cartao.pdf';
  return {
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
    'Cache-Control': 'private, no-store, max-age=0',
    'X-Content-Type-Options': 'nosniff',
  };
}
