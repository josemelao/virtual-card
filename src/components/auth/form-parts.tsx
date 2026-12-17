'use client';

import { AlertCircle, CheckCircle2, MailCheck } from 'lucide-react';
import { useFormStatus } from 'react-dom';
import { signInWithGoogleAction } from '@/actions/auth';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';

export function SubmitButton({
  children,
  pendingLabel,
  className,
  variant = 'primary',
  size = 'lg',
}: {
  children: React.ReactNode;
  pendingLabel?: string;
  className?: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'soft' | 'sun';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} aria-disabled={pending} variant={variant} size={size} className={cn('w-full', className)}>
      {pending ? (
        <>
          <Spinner label="Enviando" />
          {pendingLabel ?? 'Aguarde…'}
        </>
      ) : (
        children
      )}
    </Button>
  );
}

export function FormAlert({ tone, children }: { tone: 'error' | 'success'; children: React.ReactNode }) {
  const isError = tone === 'error';
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-[13px] leading-relaxed',
        isError ? 'border-danger/20 bg-danger-soft text-danger' : 'border-accent/20 bg-accent-soft text-accent-strong',
      )}
    >
      {isError ? (
        <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      )}
      <div>{children}</div>
    </div>
  );
}

export function CheckEmailPanel({ email }: { email: string }) {
  return (
    <div className="rounded-[28px] border border-line bg-surface p-6 text-center shadow-card sm:p-8">
      <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-accent-soft text-accent">
        <MailCheck className="size-7" aria-hidden="true" />
      </div>
      <h1 className="mt-5 font-display text-[30px] font-semibold leading-tight tracking-[-0.02em]">Confira seu e-mail</h1>
      <p className="mt-3 text-[14.5px] leading-relaxed text-muted">
        Enviamos um link de confirmação para <strong className="break-all font-semibold text-ink">{email}</strong>. Abra o link para ativar sua conta e começar a montar seu cartão.
      </p>
      <p className="mt-3 text-[13px] leading-relaxed text-muted">
        Não achou? Olhe em spam ou promoções. O link pode levar alguns minutos para chegar.
      </p>
      <a
        href="/entrar"
        className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-white transition hover:bg-accent-strong"
      >
        Já confirmei, quero entrar
      </a>
    </div>
  );
}

export function GoogleButton({ next }: { next?: string }) {
  return (
    <form action={signInWithGoogleAction}>
      <input type="hidden" name="next" value={next ?? '/cartoes'} />
      <SubmitButton variant="secondary" size="lg" pendingLabel="Abrindo Google…">
        <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden="true">
          <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81Z" />
          <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.92l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.72-4.95H1.27v3.1A12 12 0 0 0 12 24Z" />
          <path fill="#FBBC05" d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28V6.62H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.38l4.01-3.1Z" />
          <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.62l4.01 3.1C6.22 6.88 8.87 4.77 12 4.77Z" />
        </svg>
        Continuar com Google
      </SubmitButton>
    </form>
  );
}

export function OrDivider() {
  return (
    <div className="flex items-center gap-3 text-[12px] font-medium text-muted/80" aria-hidden="true">
      <span className="h-px flex-1 bg-line" />
      ou com e-mail
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}
