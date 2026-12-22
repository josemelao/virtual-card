'use client';

import { useEffect } from 'react';

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="pt-BR">
      <body
        style={{
          margin: 0,
          minHeight: '100dvh',
          display: 'grid',
          placeItems: 'center',
          background: '#f5f0e7',
          color: '#1e1b17',
          fontFamily: 'Manrope, system-ui, sans-serif',
          padding: 24,
          textAlign: 'center',
        }}
      >
        <main>
          <h1 style={{ fontSize: 30, margin: 0 }}>Não foi possível carregar a página.</h1>
          <p style={{ opacity: 0.72, marginTop: 12 }}>Recarregue ou tente novamente em instantes.</p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              marginTop: 20,
              height: 44,
              padding: '0 22px',
              borderRadius: 999,
              border: 0,
              background: '#1f5b4b',
              color: '#fff',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Tentar de novo
          </button>
        </main>
      </body>
    </html>
  );
}
