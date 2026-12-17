import 'server-only';
import type { Browser } from 'playwright-core';

function isServerlessRuntime(): boolean {
  return Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.AWS_EXECUTION_ENV);
}

/**
 * Abre o Chromium para gerar PDFs.
 * - Na Vercel/Lambda: binário leve do @sparticuz/chromium.
 * - Local (Windows/macOS/Linux): usa o Edge ou Chrome instalado via playwright-core.
 */
export async function launchPdfBrowser(): Promise<Browser> {
  const { chromium: playwrightChromium } = await import('playwright-core');

  if (isServerlessRuntime()) {
    const chromium = (await import('@sparticuz/chromium')).default;
    return playwrightChromium.launch({
      args: chromium.args,
      executablePath: await chromium.executablePath(),
      headless: true,
    });
  }

  const preferred = process.env.PDF_BROWSER_CHANNEL ?? 'msedge';
  const channels = Array.from(new Set([preferred, 'msedge', 'chrome']));

  let lastError: unknown;
  for (const channel of channels) {
    try {
      return await playwrightChromium.launch({
        channel: channel as 'msedge' | 'chrome' | 'chromium',
        headless: true,
      });
    } catch (error) {
      lastError = error;
    }
  }
  throw new Error(
    `Não foi possível abrir o navegador para gerar o PDF. Instale o Edge/Chrome ou defina PDF_BROWSER_CHANNEL. Detalhe: ${String(lastError)}`,
  );
}
