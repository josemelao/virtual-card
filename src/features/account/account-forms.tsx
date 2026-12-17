'use client';

import { useActionState } from 'react';
import {
  deleteAccountAction,
  requestPasswordResetSimpleAction,
  updateProfileAction,
  type AuthFormState,
} from '@/actions/auth';
import { FormAlert, SubmitButton } from '@/components/auth/form-parts';
import { Input } from '@/components/ui/input';
import { FieldHint, Label } from '@/components/ui/label';

const initial: AuthFormState = {};

export function ProfileForm({ fullName, email }: { fullName: string; email: string }) {
  const [state, action] = useActionState(updateProfileAction, initial);
  return (
    <form action={action} className="space-y-5" noValidate>
      {state.error && <FormAlert tone="error">{state.error}</FormAlert>}
      {state.message && <FormAlert tone="success">{state.message}</FormAlert>}
      <div className="space-y-1.5">
        <Label htmlFor="account-name">Seu nome</Label>
        <Input id="account-name" name="fullName" defaultValue={fullName} autoComplete="name" maxLength={80} required />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="account-email">E-mail de acesso</Label>
        <Input id="account-email" value={email} readOnly disabled aria-describedby="account-email-hint" />
        <FieldHint id="account-email-hint">O e-mail de acesso não pode ser alterado por aqui.</FieldHint>
      </div>
      <div className="flex justify-end">
        <SubmitButton size="md" variant="secondary" pendingLabel="Salvando…" className="w-auto">
          Salvar nome
        </SubmitButton>
      </div>
    </form>
  );
}

export function PasswordSection({ email }: { email: string }) {
  return (
    <form action={requestPasswordResetSimpleAction} className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-semibold text-ink">Alterar minha senha</p>
        <p className="mt-1 max-w-md text-[13px] leading-relaxed text-muted">
          Enviamos um link para <strong className="font-medium text-ink">{email}</strong>. Você escolhe a nova senha ao abrir o link.
        </p>
      </div>
      <input type="hidden" name="email" value={email} />
      <SubmitButton size="md" variant="secondary" pendingLabel="Enviando…" className="w-full shrink-0 sm:w-auto">
        Enviar link de senha
      </SubmitButton>
    </form>
  );
}

export function DeleteAccountForm({ email }: { email: string }) {
  const [state, action] = useActionState(deleteAccountAction, initial);
  return (
    <form action={action} className="space-y-4" noValidate>
      {state.error && <FormAlert tone="error">{state.error}</FormAlert>}
      <p className="text-[13.5px] leading-relaxed text-muted">
        Esta ação é permanente. Todos os seus cartões, imagens enviadas e dados da conta <strong className="font-medium text-ink">{email}</strong> serão apagados e não poderão ser recuperados.
      </p>
      <div className="space-y-1.5">
        <Label htmlFor="delete-confirmation">Para confirmar, digite EXCLUIR</Label>
        <Input id="delete-confirmation" name="confirmation" autoComplete="off" placeholder="EXCLUIR" className="sm:max-w-xs" required />
      </div>
      <SubmitButton variant="danger" size="md" pendingLabel="Excluindo conta…" className="w-full sm:w-auto">
        Excluir minha conta definitivamente
      </SubmitButton>
    </form>
  );
}
