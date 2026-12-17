'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { signInAction, type AuthFormState } from '@/actions/auth';
import { FormAlert, GoogleButton, OrDivider, SubmitButton } from '@/components/auth/form-parts';
import { PasswordInput } from '@/components/auth/password-input';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const initial: AuthFormState = {};

export function LoginForm({ next = '/cartoes', googleEnabled, initialError }: { next?: string; googleEnabled: boolean; initialError?: string }) {
  const [state, action] = useActionState(signInAction, initial);
  const error = state.error ?? initialError;

  return (
    <div>
      <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-accent">Que bom te ver</p>
      <h1 className="mt-2.5 font-display text-[38px] font-semibold leading-[1.05] tracking-[-0.025em] sm:text-[42px]">Entre na sua conta</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-muted">Seus cartões estão guardados aqui, prontos para editar e baixar de novo.</p>

      <div className="mt-7 space-y-4">
        {error && <FormAlert tone="error">{error}</FormAlert>}
        {googleEnabled && (
          <>
            <GoogleButton next={next} />
            <OrDivider />
          </>
        )}

        <form action={action} className="space-y-4" noValidate>
          <input type="hidden" name="next" value={next} />
          <div className="space-y-1.5">
            <Label htmlFor="login-email">E-mail</Label>
            <Input id="login-email" name="email" type="email" autoComplete="email" inputMode="email" placeholder="voce@seunegocio.com" required aria-invalid={Boolean(error) || undefined} />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="login-password">Senha</Label>
              <Link href="/recuperar-senha" className="text-[12.5px] font-semibold text-accent hover:text-accent-strong">
                Esqueceu a senha?
              </Link>
            </div>
            <PasswordInput id="login-password" name="password" autoComplete="current-password" placeholder="Sua senha" required aria-invalid={Boolean(error) || undefined} />
          </div>
          <SubmitButton pendingLabel="Entrando…">Entrar</SubmitButton>
        </form>
      </div>

      <p className="mt-7 text-center text-sm text-muted">
        Ainda não tem conta?{' '}
        <Link href="/criar-conta" className="font-semibold text-accent underline decoration-accent/30 underline-offset-4 hover:text-accent-strong">
          Criar cartão grátis
        </Link>
      </p>
    </div>
  );
}
