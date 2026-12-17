/** Traduz mensagens comuns do Supabase Auth para português claro. */
export function translateAuthError(message: string | undefined | null): string {
  const raw = (message ?? '').toLowerCase();
  if (!raw) return 'Não foi possível concluir agora. Tente novamente.';
  if (raw.includes('invalid login credentials')) return 'E-mail ou senha incorretos. Confira os dados e tente de novo.';
  if (raw.includes('email not confirmed')) return 'Confirme seu e-mail antes de entrar. Procure o link na sua caixa de entrada.';
  if (raw.includes('user already registered') || raw.includes('already been registered')) return 'Já existe uma conta com este e-mail. Tente entrar.';
  if (raw.includes('password should be at least')) return 'A senha precisa ter pelo menos 8 caracteres.';
  if (raw.includes('unable to validate email') || raw.includes('invalid email')) return 'Confira o e-mail digitado.';
  if (raw.includes('rate limit') || raw.includes('too many requests') || raw.includes('over_email_send_rate_limit')) {
    return 'Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente novamente.';
  }
  if (raw.includes('provider is not enabled') || raw.includes('unsupported provider')) {
    return 'Esta forma de entrada ainda não está ativada. Use e-mail e senha.';
  }
  if (raw.includes('signups not allowed')) return 'A criação de contas está temporariamente desativada.';
  if (raw.includes('weak password') || raw.includes('password is known')) return 'Escolha uma senha mais forte, com letras e números.';
  if (raw.includes('network') || raw.includes('fetch failed')) return 'Não conseguimos falar com o servidor. Verifique sua conexão e tente novamente.';
  return 'Não foi possível concluir agora. Tente novamente.';
}
