'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getRequestOrigin } from '@/lib/auth/origin';
import { translateAuthError } from '@/lib/auth/errors';
import { sanitizeNext } from '@/lib/auth/redirect';
import { deleteUserAccount } from '@/lib/account/delete';
import { createClient } from '@/lib/supabase/server';

export interface AuthFormState {
  error?: string;
  message?: string;
  checkEmail?: string;
}

const emailSchema = z.string().trim().toLowerCase().email('Confira o e-mail digitado.').max(160, 'E-mail longo demais.');
const passwordSchema = z.string().min(8, 'A senha precisa ter pelo menos 8 caracteres.').max(72, 'A senha pode ter no máximo 72 caracteres.');

export async function signUpAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const fullName = String(formData.get('fullName') ?? '').trim();
  const emailRaw = String(formData.get('email') ?? '');
  const password = String(formData.get('password') ?? '');
  const acceptedTerms = formData.get('acceptTerms') === 'on';

  if (fullName.length < 2 || fullName.length > 80) return { error: 'Informe seu nome (de 2 a 80 caracteres).' };
  const email = emailSchema.safeParse(emailRaw);
  if (!email.success) return { error: email.error.issues[0]?.message ?? 'Confira o e-mail digitado.' };
  const pass = passwordSchema.safeParse(password);
  if (!pass.success) return { error: pass.error.issues[0]?.message ?? 'Senha inválida.' };
  if (!acceptedTerms) return { error: 'Para criar a conta, aceite os Termos de Uso e a Política de Privacidade.' };

  const supabase = await createClient();
  const origin = await getRequestOrigin();
  const { data, error } = await supabase.auth.signUp({
    email: email.data,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${origin}/auth/confirm?next=/cartoes`,
    },
  });

  if (error) return { error: translateAuthError(error.message) };

  // Com confirmação de e-mail desligada (alguns ambientes locais), a sessão já vem pronta.
  if (data.session) redirect('/cartoes');

  return {
    checkEmail: email.data,
    message: 'Conta criada! Enviamos um link de confirmação para o seu e-mail. Abra o link para entrar.',
  };
}

export async function signInAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const emailRaw = String(formData.get('email') ?? '');
  const password = String(formData.get('password') ?? '');
  const next = sanitizeNext(formData.get('next'));

  const email = emailSchema.safeParse(emailRaw);
  if (!email.success) return { error: email.error.issues[0]?.message ?? 'Confira o e-mail digitado.' };
  if (!password) return { error: 'Digite sua senha.' };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email: email.data, password });
  if (error) return { error: translateAuthError(error.message) };

  redirect(next);
}

export async function signInWithGoogleAction(formData: FormData): Promise<void> {
  const next = sanitizeNext(formData.get('next'));
  const supabase = await createClient();
  const origin = await getRequestOrigin();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error || !data.url) redirect(`/entrar?erro=${encodeURIComponent(translateAuthError(error?.message))}`);
  redirect(data.url);
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/');
}

export async function requestPasswordResetAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = emailSchema.safeParse(String(formData.get('email') ?? ''));
  if (!email.success) return { error: email.error.issues[0]?.message ?? 'Confira o e-mail digitado.' };

  const supabase = await createClient();
  const origin = await getRequestOrigin();
  await supabase.auth.resetPasswordForEmail(email.data, {
    redirectTo: `${origin}/auth/confirm?next=/redefinir-senha`,
  });

  // Resposta deliberadamente genérica: não revela se o e-mail tem conta.
  return { message: 'Se existir uma conta com este e-mail, enviaremos um link para você criar uma nova senha.' };
}

export async function updatePasswordAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const password = String(formData.get('password') ?? '');
  const confirm = String(formData.get('confirmPassword') ?? '');
  const pass = passwordSchema.safeParse(password);
  if (!pass.success) return { error: pass.error.issues[0]?.message ?? 'Senha inválida.' };
  if (password !== confirm) return { error: 'As duas senhas precisam ser iguais.' };

  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) {
    return { error: 'Seu link expirou. Peça um novo link de recuperação de senha.' };
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: translateAuthError(error.message) };

  revalidatePath('/conta');
  redirect('/cartoes?senha=atualizada');
}

export async function updateProfileAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const fullName = String(formData.get('fullName') ?? '').trim();
  if (fullName.length < 2 || fullName.length > 80) return { error: 'Informe seu nome (de 2 a 80 caracteres).' };

  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) return { error: 'Sua sessão expirou. Entre novamente.' };

  const { error } = await supabase.auth.updateUser({ data: { full_name: fullName } });
  if (error) return { error: translateAuthError(error.message) };
  await supabase.from('profiles').upsert({ id: userData.user.id, full_name: fullName });
  revalidatePath('/conta');
  revalidatePath('/cartoes');
  return { message: 'Nome atualizado.' };
}

export async function deleteAccountAction(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const confirmation = String(formData.get('confirmation') ?? '').trim().toUpperCase();
  if (confirmation !== 'EXCLUIR') {
    return { error: 'Digite EXCLUIR (em letras maiúsculas) para confirmar a exclusão da conta.' };
  }

  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) return { error: 'Sua sessão expirou. Entre novamente para excluir a conta.' };

  try {
    await deleteUserAccount(userData.user.id);
  } catch {
    return { error: 'Não foi possível excluir a conta agora. Tente novamente em instantes.' };
  }

  try {
    await supabase.auth.signOut();
  } catch {
    // A conta já foi removida; a sessão antiga deixa de valer.
  }
  redirect('/?conta=excluida');
}

// ---------------------------------------------------------------------------
// Ações de formulário simples (sem estado), usadas com <form action={...}>.
// ---------------------------------------------------------------------------
export async function requestPasswordResetSimpleAction(formData: FormData): Promise<void> {
  const email = emailSchema.safeParse(String(formData.get('email') ?? ''));
  if (!email.success) redirect('/conta?senha=erro');
  const supabase = await createClient();
  const origin = await getRequestOrigin();
  const { error } = await supabase.auth.resetPasswordForEmail(email.data, {
    redirectTo: `${origin}/auth/confirm?next=/redefinir-senha`,
  });
  // A página /conta é protegida (o usuário já está logado); por isso o retorno aparece nela.
  redirect(error ? '/conta?senha=erro' : '/conta?senha=enviada');
}
