'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { RotateCcw, TriangleAlert } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center px-5 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-danger-soft text-danger">
        <TriangleAlert className="size-6" aria-hidden="true" />
      </div>
      <h1 className="mt-5 font-display text-[32px] font-semibold leading-tight tracking-[-0.02em] text-ink">
        Algo não saiu como esperado.
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
        Não foi possível carregar esta parte do painel agora. Suas alterações salvas continuam seguras — tente de novo.
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <button type="button" onClick={() => reset()} className={buttonVariants({ size: 'md' })}>
          <RotateCcw aria-hidden="true" /> Tentar de novo
        </button>
        <Link href="/cartoes" className={buttonVariants({ variant: 'secondary', size: 'md' })}>
          Voltar para meus cartões
        </Link>
      </div>
    </div>
  );
}
