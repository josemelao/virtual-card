import Link from 'next/link';
import { Logo } from '@/components/brand/logo';
import { brand } from '@/config/brand';

export function SiteFooter() {
  return (
    <footer className="border-t-2 border-ink bg-surface">
      <div className="container-page flex flex-col gap-8 py-10 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
            Cartões digitais em PDF para negócios do bairro. Simples de montar, bonito de compartilhar.
          </p>
        </div>
        <nav aria-label="Links do rodapé" className="grid grid-cols-2 gap-x-12 gap-y-2.5 text-sm sm:grid-cols-3">
          <div className="flex flex-col gap-2.5">
            <span className="text-[12px] font-extrabold uppercase tracking-[0.14em] text-muted">Produto</span>
            <Link href="/criar-conta" className="font-semibold text-ink/80 transition hover:text-vermilion">
              Criar conta grátis
            </Link>
            <Link href="/entrar" className="font-semibold text-ink/80 transition hover:text-vermilion">
              Entrar
            </Link>
            <Link href="/modelos" className="font-semibold text-ink/80 transition hover:text-vermilion">
              Modelos
            </Link>
          </div>
          <div className="flex flex-col gap-2.5">
            <span className="text-[12px] font-extrabold uppercase tracking-[0.14em] text-muted">Legal</span>
            <Link href="/termos" className="font-semibold text-ink/80 transition hover:text-vermilion">
              Termos de uso
            </Link>
            <Link href="/privacidade" className="font-semibold text-ink/80 transition hover:text-vermilion">
              Privacidade
            </Link>
            <a href={`mailto:${brand.supportEmail}`} className="font-semibold text-ink/80 transition hover:text-vermilion">
              Falar com a gente
            </a>
          </div>
        </nav>
      </div>
      <div className="border-t border-ink/15">
        <div className="container-page flex flex-col gap-2 py-5 text-[12px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} {brand.name}. Feito para negócios do bairro.</span>
          <span>Um serviço oferecido pela sua vitrine do bairro.</span>
        </div>
      </div>
    </footer>
  );
}
