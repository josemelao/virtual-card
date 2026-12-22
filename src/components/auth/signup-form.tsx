'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { signUpAction, type AuthFormState } from '@/actions/auth';
import { CheckEmailPanel, FormAlert, GoogleButton, OrDivider, SubmitButton } from '@/components/auth/form-parts';
import { PasswordInput } from '@/components/auth/password-input';
import { Input } from '@/components/ui/input';
import { FieldHint, Label } from '@/components/ui/label';

const initial: AuthFormState = {};

export function SignupForm({ googleEnabled, selectedModel }: { googleEnabled: boolean; selectedModel?: string | null }) {
  const [state, action] = useActionState(signUpAction, initial);

  if (state.checkEmail) return <CheckEmailPanel email={state.checkEmail} />;

  return (
    <div>
      <p className="text-[12px] font-extrabold uppercase tracking-[0.16em] text-vermilion">Grátis para começar</p>
      <h1 className="mt-2.5 font-display text-[38px] font-semibold leading-[1.05] tracking-[-0.025em] sm:text-[42px]">Crie seu cartão do bairro</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-muted">Leva menos de um minuto. Depois é escolher um modelo, preencher e baixar o PDF.</p>
      {selectedModel && (
        <p
          data-selected-model
          className="mt-4 rounded-xl border-2 border-ink bg-surface px-3.5 py-2.5 text-[13px] font-semibold text-ink shadow-[3px_3px_0_var(--color-ink)]"
        >
          Modelo escolhido: <strong className="font-extrabold text-accent">{selectedModel}</strong>
        </p>
      )}

      <div className="mt-7 space-y-4">
        {state.error && <FormAlert tone="error">{state.error}</FormAlert>}
        {googleEnabled && (
          <>
            <GoogleButton />
            <OrDivider />
          </>
        )}

        <form action={action} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="signup-name">Seu nome</Label>
            <Input id="signup-name" name="fullName" autoComplete="name" placeholder="Como você quer ser chamado" maxLength={80} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="signup-email">E-mail</Label>
            <Input id="signup-email" name="email" type="email" autoComplete="email" inputMode="email" placeholder="voce@seunegocio.com" required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="signup-password">Senha</Label>
            <PasswordInput id="signup-password" name="password" autoComplete="new-password" placeholder="Mínimo de 8 caracteres" minLength={8} required />
            <FieldHint>Use pelo menos 8 caracteres, com letras e números.</FieldHint>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl bg-ink/[0.03] p-3 text-[13px] leading-relaxed text-muted">
            <input name="acceptTerms" type="checkbox" required className="mt-0.5 size-4 shrink-0 rounded border-line accent-[#1f5b4b]" />
            <span>
              Li e aceito os{' '}
              <Link href="/termos" className="font-semibold text-accent underline underline-offset-2">
                Termos de Uso
              </Link>{' '}
              e a{' '}
              <Link href="/privacidade" className="font-semibold text-accent underline underline-offset-2">
                Política de Privacidade
              </Link>
              .
            </span>
          </label>

          <SubmitButton pendingLabel="Criando conta…">Criar minha conta grátis</SubmitButton>
        </form>
      </div>

      <p className="mt-7 text-center text-sm text-muted">
        Já tem conta?{' '}
        <Link href="/entrar" className="font-semibold text-accent underline decoration-accent/30 underline-offset-4 hover:text-accent-strong">
          Entrar
        </Link>
      </p>
    </div>
  );
}
