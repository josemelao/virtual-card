'use client';

import { useEffect } from 'react';

/**
 * Marca o documento como pronto para o Chromium depois que fontes e imagens
 * terminam de carregar. A rota de PDF espera por documentElement.dataset.pdfReady.
 */
export function PdfReadySignal() {
  useEffect(() => {
    let cancelled = false;

    const waitForImage = (img: HTMLImageElement) =>
      new Promise<void>((resolve) => {
        if (img.complete) {
          if (typeof img.decode === 'function') {
            img.decode().then(() => resolve()).catch(() => resolve());
          } else {
            resolve();
          }
          return;
        }
        const done = () => resolve();
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
      });

    const run = async () => {
      try {
        await document.fonts.ready;
        await Promise.all(Array.from(document.querySelectorAll('img')).map(waitForImage));
        // Espera mais dois frames para garantir layout e pintura finais.
        await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      } finally {
        if (!cancelled) document.documentElement.dataset.pdfReady = 'true';
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
