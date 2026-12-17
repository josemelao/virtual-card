import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Logo } from '@/components/brand/logo';
import { brand } from '@/config/brand';

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <header className="border-b border-line/70 bg-paper/85 backdrop-blur">
        <div className="container-page flex h-[72px] items-center justify-between gap-4">
          <Logo />
          <Link href="/" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-muted transition hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden="true" /> Voltar ao início
          </Link>
        </div>
      </header>
      <main className="container-page max-w-3xl flex-1 py-10 sm:py-14">{children}</main>
      <footer className="border-t border-line/70">
        <div className="container-page flex flex-col gap-2 py-5 text-[12px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {new Date().getFullYear()} {brand.name}. Todos os direitos reservados.
          </span>
          <span className="flex gap-4">
            <Link href="/termos" className="hover:text-ink">
              Termos de uso
            </Link>
            <Link href="/privacidade" className="hover:text-ink">
              Privacidade
            </Link>
          </span>
        </div>
      </footer>
    </div>
  );
}
