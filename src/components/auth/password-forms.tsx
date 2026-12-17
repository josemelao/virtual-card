'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { requestPasswordResetAction, updatePasswordAction, type AuthFormState } from '@/actions/auth';
import { FormAlert, SubmitButton } from '@/components/auth/form-parts';
import { PasswordInput } from '@/components/auth/password-input';
import { Input } from '@/components/ui/input';
import { FieldHint, Label } from '@/components/ui/label';

const initial: AuthFormState = {};

export function ForgotPasswordForm() {
  const [state, action] = useActionState(requestPasswordResetAction, initial);

  return (
    <div>
      <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-accent">Recuperar acesso</p>
      <h1 className="mt-2.5 font-display text-[38px] font-semibold leading-[1.05] tracking-[-0.025em] sm:text-[42px]">Esqueceu a senha?</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-muted">Digite o e-mail da sua conta. Enviamos um link para você criar uma nova senha com segurança.</p>

      <div className="mt-7 space-y-4">
        {state.error && <FormAlert tone="error">{state.error}</FormAlert>}
        {state.message && <FormAlert tone="success">{state.message}</FormAlert>}
        <form action={action} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="forgot-email">E-mail</Label>
            <Input id="forgot-email" name="email" type="email" autoComplete="email" inputMode="email" placeholder="voce@seunegocio.com" required />
          </div>
          <SubmitButton pendingLabel="Enviando link…">Enviar link de recuperação</SubmitButton>
        </form>
      </div>

      <p className="mt-7 text-center text-sm text-muted">
        Lembrou a senha?{' '}
        <Link href="/entrar" className="font-semibold text-accent underline decoration-accent/30 underline-offset-4 hover:text-accent-strong">
          Voltar para entrar
        </Link>
      </p>
    </div>
  );
}

export function ResetPasswordForm() {
  const [state, action] = useActionState(updatePasswordAction, initial);

  return (
    <div>
      <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-accent">Quase lá</p>
      <h1 className="mt-2.5 font-display text-[38px] font-semibold leading-[1.05] tracking-[-0.025em] sm:text-[42px]">Crie uma nova senha</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-muted">Escolha uma senha nova para entrar na sua conta. Depois você volta direto para seus cartões.</p>

      <div className="mt-7 space-y-4">
        {state.error && <FormAlert tone="error">{state.error}</FormAlert>}
        <form action={action} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="reset-password">Nova senha</Label>
            <PasswordInput id="reset-password" name="password" autoComplete="new-password" placeholder="Mínimo de 8 caracteres" minLength={8} required />
            <FieldHint>Use pelo menos 8 caracteres, com letras e números.</FieldHint>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="reset-confirm">Repita a nova senha</Label>
            <PasswordInput id="reset-confirm" name="confirmPassword" autoComplete="new-password" placeholder="Digite de novo" minLength={8} required />
          </div>
          <SubmitButton pendingLabel="Salvando…">Salvar nova senha e entrar</SubmitButton>
        </form>
      </div>
    </div>
  );
}

export function ExpiredResetLink() {
  return (
    <div className="rounded-[28px] border border-line bg-surface p-6 text-center shadow-card sm:p-8">
      <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-sun/25 text-[#7a560c]">
        <span className="font-display text-2xl font-semibold">?</span>
      </div>
      <h1 className="mt-5 font-display text-[30px] font-semibold leading-tight tracking-[-0.02em]">Link expirado ou já usado</h1>
      <p className="mt-3 text-[14.5px] leading-relaxed text-muted">
        Por segurança, links de recuperação valem por pouco tempo e só podem ser usados uma vez. Peça um novo link para criar sua senha.
      </p>
      <Link
        href="/recuperar-senha"
        className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full bg-accent px-5 text-sm font-semibold text-white transition hover:bg-accent-strong"
      >
        Pedir um novo link
      </Link>
    </div>
  );
}
