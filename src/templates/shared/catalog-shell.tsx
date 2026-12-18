import { ArrowRight } from 'lucide-react';
import { finishCssVars } from '../finish';
import type { CatalogPageModel, CatalogRenderItem, TemplateFinish } from '../types';
import { PageFrame } from './page-frame';

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function ItemRow({ item }: { item: CatalogRenderItem }) {
  const hasSide = Boolean(item.price || item.orderHref);
  return (
    <li className={`tp-item${item.price ? ' tp-item--with-price' : ''}`}>
      {item.photoSrc ? <img className="tp-item__photo" src={item.photoSrc} alt="" /> : null}
      <div className="tp-item__main">
        <div className="tp-item__left">
          <h3 className="tp-item__name tp-clamp-1">{item.name}</h3>
          {item.description ? <p className="tp-item__desc tp-clamp-3">{item.description}</p> : null}
        </div>
        {hasSide ? (
          <div className="tp-item__side">
            {item.price ? <span className="tp-item__price">{item.price}</span> : null}
            {item.orderHref ? (
              <a className="tp-item__cta" href={item.orderHref}>
                <span>{item.orderLabel ?? 'Pedir'}</span>
                <ArrowRight className="tp-item__ctaicon" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </li>
  );
}

/**
 * Página de catálogo compartilhada. As alturas são fixas e batem com o planejador:
 * cabeçalho 148 + respiro 24 + conteúdo 1548 + respiro 16 + rodapé 56 + margens.
 * Cada item tem descrição (até 3 linhas) à esquerda e preço + botão à direita.
 */
export function CatalogPageShell({ page, tokens }: { page: CatalogPageModel; tokens: TemplateFinish }) {
  return (
    <PageFrame
      id={page.anchorId}
      className={`tp-page tp-catalog tp-cat-${tokens.catalogVariant}`}
      style={finishCssVars(tokens)}
      data-page-kind="catalog"
    >
      <header className="tp-catalog__head">
        <div className="tp-catalog__titleblock">
          <p className="tp-eyebrow tp-clamp-1">{page.storeName}</p>
          <h1 className="tp-catalog__title tp-clamp-1">{page.catalogTitle}</h1>
        </div>
        <div className="tp-catalog__badge" aria-hidden="true">
          {page.logoSrc ? <img src={page.logoSrc} alt="" /> : <span>{page.monogram}</span>}
        </div>
      </header>

      <div className="tp-catalog__content">
        {page.sections.map((section, index) => (
          <section
            key={`${section.categoryId}-${section.continuation ? 'cont' : 'start'}-${index}`}
            className={`tp-section${section.continuation ? ' tp-section--cont' : ''}`}
            id={section.anchorId ?? undefined}
          >
            <div className={`tp-section__head${section.continuation ? ' tp-section__head--cont' : ''}`}>
              <h2 className="tp-clamp-1">
                {section.name}
                {section.continuation ? <span className="tp-section__cont"> · continuação</span> : null}
              </h2>
            </div>
            <ul className="tp-items">
              {section.items.map((item) => (
                <ItemRow key={item.id} item={item} />
              ))}
            </ul>
          </section>
        ))}
      </div>

      <footer className="tp-foot">
        <span className="tp-clamp-1">
          {page.storeName} · {page.catalogTitle}
        </span>
        <span>
          {pad(page.pageNumber)} / {pad(page.totalPages)}
        </span>
      </footer>
    </PageFrame>
  );
}
