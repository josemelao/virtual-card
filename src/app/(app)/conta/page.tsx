import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, LockKeyhole, ShieldAlert, UserRound } from 'lucide-react';
import { AppHeader } from '@/components/app/app-header';
import { DeleteAccountForm, PasswordSection, ProfileForm } from '@/features/account/account-forms';
import { displayName, getCurrentUser } from '@/lib/auth/user';
import { redirect } from 'next/navigation';

export const metadata: Metadata = { title: 'Sua conta' };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ senha?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect('/entrar');
  const params = await searchParams;
  const name = displayName(user);

  return (
    <div className="min-h-dvh">
      <AppHeader userName={name} email={user.email} active="account" />
      <main className="container-page max-w-3xl py-9 sm:py-12">
        <Link href="/cartoes" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted transition hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden="true" /> Voltar para meus cartões
        </Link>
        <p className="mt-7 text-[12px] font-bold uppercase tracking-[0.16em] text-accent">Sua conta</p>
        <h1 className="mt-2 font-display text-[38px] font-semibold leading-none tracking-[-0.025em] sm:text-[44px]">Tudo certo por aqui</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">Atualize seu nome, altere a senha ou, se precisar, encerre sua conta.</p>

        {params.senha === 'enviada' && (
          <div role="status" className="mt-7 flex items-start gap-2.5 rounded-2xl border border-accent/20 bg-accent-soft px-4 py-3.5 text-sm leading-relaxed text-accent-strong">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>
              Enviamos um link para <strong className="font-semibold">{user.email}</strong>. Abra o link do e-mail para escolher a sua nova senha. Se não encontrar em alguns minutos, olhe em spam ou promoções.
            </span>
          </div>
        )}
        {params.senha === 'erro' && (
          <div role="alert" className="mt-7 flex items-start gap-2.5 rounded-2xl border border-danger/20 bg-danger-soft px-4 py-3.5 text-sm leading-relaxed text-danger">
            <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>Não foi possível enviar o link de alteração de senha agora. Aguarde alguns instantes e tente novamente.</span>
          </div>
        )}

        <div className="mt-9 space-y-5">
          <section className="rounded-[26px] border border-line bg-surface p-6 shadow-card sm:p-7" aria-labelledby="profile-title">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <UserRound className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="profile-title" className="font-display text-[22px] font-semibold leading-tight">Seus dados</h2>
                <p className="text-[13px] text-muted">Como você aparece dentro da ferramenta.</p>
              </div>
            </div>
            <ProfileForm fullName={user.fullName} email={user.email} />
          </section>

          <section className="rounded-[26px] border border-line bg-surface p-6 shadow-card sm:p-7" aria-labelledby="security-title">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-sun/25 text-[#7a560c]">
                <LockKeyhole className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="security-title" className="font-display text-[22px] font-semibold leading-tight">Acesso e segurança</h2>
                <p className="text-[13px] text-muted">Sua senha é guardada de forma criptografada e nunca aparece aqui.</p>
              </div>
            </div>
            <PasswordSection email={user.email} />
          </section>

          <section className="rounded-[26px] border border-danger/20 bg-surface p-6 shadow-card sm:p-7" aria-labelledby="danger-title">
            <div className="mb-5 flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-danger-soft text-danger">
                <ShieldAlert className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="danger-title" className="font-display text-[22px] font-semibold leading-tight text-danger">Excluir minha conta</h2>
                <p className="text-[13px] text-muted">Faça isso só se realmente não for mais usar o Cartão do Bairro.</p>
              </div>
            </div>
            <DeleteAccountForm email={user.email} />
          </section>
        </div>

        <p className="mt-8 text-center text-[12.5px] text-muted">
          Quer entender como tratamos seus dados? Leia a{' '}
          <Link href="/privacidade" className="font-semibold text-accent underline underline-offset-2">
            Política de Privacidade
          </Link>
          .
        </p>
      </main>
    </div>
  );
}
