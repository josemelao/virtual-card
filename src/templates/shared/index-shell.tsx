import { ArrowRight } from 'lucide-react';
import { finishCssVars } from '../finish';
import type { IndexPageModel, TemplateFinish } from '../types';
import { PageFrame } from './page-frame';

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** Página de sumário clicável, compartilhada pelas famílias (o visual muda pelo acabamento). */
export function IndexPageShell({ page, tokens }: { page: IndexPageModel; tokens: TemplateFinish }) {
  return (
    <PageFrame id={page.anchorId} className={`tp-page tp-index tp-cat-${tokens.catalogVariant}`} style={finishCssVars(tokens)} data-page-kind="index">
      <header className="tp-index__head">
        <div className="tp-store">
          {page.logoSrc ? (
            <img src={page.logoSrc} className="tp-store__logo" alt="" data-logo />
          ) : (
            <span className="tp-store__mono" aria-hidden="true">
              {page.monogram}
            </span>
          )}
          <span className="tp-store__name tp-clamp-1">{page.storeName}</span>
        </div>
        <span className="tp-index__kicker">{page.kicker}</span>
      </header>

      <div className="tp-index__titlewrap">
        <p className="tp-eyebrow">{page.kicker}</p>
        <h1 className="tp-index__title tp-clamp-2">{page.title}</h1>
        <p className="tp-index__subtitle tp-clamp-2">{page.subtitle}</p>
      </div>

      <nav className="tp-index__list" aria-label="Categorias do catálogo">
        {page.entries.map((entry, index) => (
          <a key={entry.categoryId} href={entry.href} className="tp-index__entry">
            <span className="tp-index__num" aria-hidden="true">
              {pad(index + 1)}
            </span>
            <span className="tp-index__entrymain">
              <span className="tp-index__entryname tp-clamp-1">{entry.name}</span>
              <span className="tp-index__entrycount">
                {entry.itemCount} {entry.itemCount === 1 ? 'item' : 'itens'}
              </span>
            </span>
            <span className="tp-index__arrow" aria-hidden="true">
              <ArrowRight />
            </span>
          </a>
        ))}
      </nav>

      <footer className="tp-foot">
        <span className="tp-clamp-1">{page.storeName}</span>
        <span>
          {pad(page.pageNumber)} / {pad(page.totalPages)}
        </span>
      </footer>
    </PageFrame>
  );
}
