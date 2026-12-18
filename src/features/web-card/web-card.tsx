'use client';

import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { finishCssVars } from '@/templates/finish';
import { ActionIcon, WhatsAppGlyph } from '@/templates/shared/action-icon';
import { coverPhotoStyle, textScaleCssVars } from '@/templates/text-scale';
import type { TemplateFinish } from '@/templates/types';
import { webCategoryAnchor, type WebCardModel, type WebSlide } from './web-model';

function externalProps(href: string) {
  return /^https?:\/\//i.test(href) ? { target: '_blank' as const, rel: 'noopener noreferrer' } : {};
}

const PAGE_KIND_LABEL: Record<WebSlide['kind'], string> = {
  cover: 'Capa',
  index: 'Sumário',
  catalog: 'Catálogo',
};

/**
 * Página pública do cartão (versão web responsiva) organizada em páginas:
 * Capa → Sumário (quando há 2+ categorias) → uma página por categoria, com todos os itens.
 * A paginação é própria da web (não depende do PDF). Os botões e links são HTML nativos,
 * com transições direcionais entre páginas, swipe e setas do teclado.
 */
export function WebCard({
  familyKey,
  finish,
  model,
}: {
  familyKey: string;
  finish: TemplateFinish;
  model: WebCardModel;
}) {
  const [pageIndex, setPageIndex] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev' | null>(null);
  const cardTopRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const total = model.slides.length;
  const safeIndex = Math.min(Math.max(pageIndex, 0), total - 1);
  const slide = model.slides[safeIndex];
  const cover = model.cover;
  const hasInfo = Boolean(cover.hours || cover.address || cover.notes);
  const hasActions = cover.actions.length > 0 || Boolean(model.catalogCta);
  const enterClass = direction === 'prev' ? ' wc-slide--fromPrev' : direction === 'next' ? ' wc-slide--fromNext' : '';

  const goTo = useCallback(
    (index: number) => {
      const nextIndex = Math.min(Math.max(index, 0), total - 1);
      if (nextIndex === safeIndex) return;
      setDirection(nextIndex > safeIndex ? 'next' : 'prev');
      setPageIndex(nextIndex);
      requestAnimationFrame(() => {
        cardTopRef.current?.scrollIntoView({ block: 'start' });
      });
    },
    [safeIndex, total],
  );

  const prev = useCallback(() => goTo(safeIndex - 1), [goTo, safeIndex]);
  const next = useCallback(() => goTo(safeIndex + 1), [goTo, safeIndex]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        prev();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        next();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [next, prev]);

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    const touch = event.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) >= 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) next();
      else prev();
    }
  }

  return (
    <div
      ref={cardTopRef}
      className={`wc wc--cat-${finish.catalogVariant} wc--deco-${finish.decoration}`}
      style={{ ...finishCssVars(finish), ...textScaleCssVars(model.textScale) }}
      data-family={familyKey}
      data-finish={finish.key}
      data-text-scale={model.textScale}
      data-page-index={safeIndex}
      data-page-kind={slide.kind}
      data-direction={direction ?? 'none'}
      data-web-card
    >
      <div className="wc-shell">
        <div className="wc-slides" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
          {slide.kind === 'cover' && (
            <section key={`cover-${safeIndex}`} className={`wc-slide wc-slide--cover${enterClass}`} aria-label="Capa">
              <header className={`wc-hero wc-hero--${finish.decoration}`}>
                <div className="wc-heroBackdrop" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </div>

                <div className="wc-heroTop">
                  {cover.logoSrc ? (
                    <span className="wc-logoWrap">
                      <img src={cover.logoSrc} alt="" />
                    </span>
                  ) : (
                    <span className="wc-topMono" aria-hidden="true">
                      {cover.monogram}
                    </span>
                  )}
                  <span className="wc-topLabel">Cartão digital</span>
                </div>

                <div className="wc-heroMedia">
                  {cover.coverPhotoSrc ? (
                    <img className="wc-heroImg" src={cover.coverPhotoSrc} alt="" fetchPriority="high" style={coverPhotoStyle(cover)} data-cover-photo />
                  ) : (
                    <div className="wc-heroFallback" aria-hidden="true">
                      <span>{cover.monogram}</span>
                    </div>
                  )}
                </div>
              </header>

              <div className="wc-main">
                <section className="wc-identity" aria-labelledby="wc-name">
                  {cover.categoryLabel ? <p className="wc-category">{cover.categoryLabel}</p> : null}
                  <h1 id="wc-name" className="wc-name">
                    {cover.businessName}
                  </h1>
                  {cover.description ? <p className="wc-desc">{cover.description}</p> : null}
                </section>

                {(hasActions || hasInfo) && (
                  <section className="wc-contact" aria-label="Contato e informações">
                    {hasActions && (
                      <nav className="wc-actions" aria-label="Fale com a loja">
                        {cover.actions.map((action, index) => {
                          const primary = index === 0 && !model.catalogCta;
                          return (
                            <a
                              key={action.key}
                              href={action.href}
                              {...externalProps(action.href)}
                              className={`wc-action${primary ? ' wc-action--primary' : ''}`}
                              data-action={action.type}
                            >
                              <span className="wc-actionIcon" aria-hidden="true">
                                <ActionIcon type={action.type} />
                              </span>
                              <span className="wc-actionLabel">{action.label}</span>
                              <ArrowUpRight className="wc-actionArrow" aria-hidden="true" />
                            </a>
                          );
                        })}
                        {model.catalogCta && (
                          <button
                            type="button"
                            onClick={() => goTo(model.catalogCta!.targetSlide)}
                            className="wc-action wc-action--primary wc-action--catalog"
                            data-action="catalog"
                          >
                            <span className="wc-actionIcon" aria-hidden="true">
                              <BookOpen />
                            </span>
                            <span className="wc-actionLabel">{model.catalogCta.label}</span>
                            <ArrowRight className="wc-actionArrow" aria-hidden="true" />
                          </button>
                        )}
                      </nav>
                    )}

                    {hasInfo && (
                      <div className="wc-info">
                        {cover.hours ? (
                          <p className="wc-infoLine">
                            <Clock aria-hidden="true" />
                            <span>{cover.hours}</span>
                          </p>
                        ) : null}
                        {cover.address ? (
                          <p className="wc-infoLine">
                            <MapPin aria-hidden="true" />
                            {cover.addressHref ? (
                              <a href={cover.addressHref} {...externalProps(cover.addressHref)}>
                                {cover.address}
                              </a>
                            ) : (
                              <span>{cover.address}</span>
                            )}
                          </p>
                        ) : null}
                        {cover.notes ? (
                          <p className="wc-infoLine">
                            <Sparkles aria-hidden="true" />
                            <span>{cover.notes}</span>
                          </p>
                        ) : null}
                      </div>
                    )}
                  </section>
                )}
              </div>
            </section>
          )}

          {slide.kind === 'index' && (
            <section key={`index-${safeIndex}`} className={`wc-slide wc-slide--index${enterClass}`} aria-label="Sumário">
              <div className="wc-main">
                <div className="wc-index">
                  <header className="wc-indexHead">
                    <p className="wc-catalogKicker">Catálogo</p>
                    <h2 className="wc-indexTitle">{model.catalogTitle}</h2>
                    <p className="wc-indexSub">{slide.subtitle || 'Escolha uma categoria para ir direto ao que você procura.'}</p>
                  </header>
                  <ol className="wc-indexList">
                    {slide.entries.map((entry, index) => (
                      <li key={entry.categoryId}>
                        <button
                          type="button"
                          className="wc-indexItem"
                          onClick={() => goTo(entry.slideIndex)}
                          aria-label={`Ir para ${entry.name} (${entry.itemCount} ${entry.itemCount === 1 ? 'item' : 'itens'})`}
                        >
                          <span className="wc-indexNum" aria-hidden="true">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          <span className="wc-indexName">{entry.name}</span>
                          <span className="wc-indexCount">
                            {entry.itemCount} {entry.itemCount === 1 ? 'item' : 'itens'}
                          </span>
                          <ChevronRight className="wc-indexArrow" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </section>
          )}

          {slide.kind === 'catalog' && (
            <section
              key={`${slide.id}-${safeIndex}`}
              className={`wc-slide wc-slide--catalog${enterClass}`}
              aria-label={`Catálogo — ${slide.sections[0]?.name ?? model.catalogTitle} (página ${safeIndex + 1} de ${total})`}
            >
              <div className="wc-main">
                <div className="wc-catalog">
                  <header className="wc-catalogHead">
                    <p className="wc-catalogKicker">Catálogo</p>
                    <h2 className="wc-catalogTitle">{model.catalogTitle}</h2>
                  </header>

                  {model.categories.length > 1 && (
                    <nav className="wc-chips" aria-label="Categorias do catálogo">
                      {model.categories.map((category) => {
                        const active = category.slideIndex === safeIndex;
                        return (
                          <button
                            key={category.id}
                            type="button"
                            onClick={() => goTo(category.slideIndex)}
                            className={`wc-chip${active ? ' wc-chip--active' : ''}`}
                            aria-current={active ? 'true' : undefined}
                          >
                            {category.name}
                            <span className="wc-chipCount" aria-hidden="true">
                              {category.itemCount}
                            </span>
                          </button>
                        );
                      })}
                    </nav>
                  )}

                  <div className="wc-cats">
                    {slide.sections.map((section, index) => (
                      <section
                        key={`${section.categoryId}-${section.continuation ? 'cont' : 'start'}-${index}`}
                        id={section.continuation ? undefined : webCategoryAnchor(section.categoryId)}
                        className="wc-cat"
                        aria-label={section.name}
                      >
                        <h3 className="wc-catName">
                          {section.name}
                          {section.continuation ? <span className="wc-catCont"> · continuação</span> : null}
                        </h3>
                        <ul className="wc-items">
                          {section.items.map((item) => (
                            <li key={item.id} className="wc-item">
                              {item.photoSrc ? <img className="wc-itemPhoto" src={item.photoSrc} alt="" loading="lazy" /> : null}
                              <div className="wc-itemMain">
                                <h4 className="wc-itemName">{item.name}</h4>
                                {item.price ? <span className="wc-itemPrice">{item.price}</span> : null}
                                {item.description ? <p className="wc-itemDesc">{item.description}</p> : null}
                                {item.orderHref ? (
                                  <a
                                    className="wc-itemCta"
                                    href={item.orderHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`${item.orderLabel ?? 'Pedir'} ${item.name} pelo WhatsApp`}
                                  >
                                    <WhatsAppGlyph aria-hidden="true" />
                                    <span>{item.orderLabel ?? 'Pedir'}</span>
                                    <ArrowUpRight aria-hidden="true" />
                                  </a>
                                ) : null}
                              </div>
                            </li>
                          ))}
                        </ul>
                      </section>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>

        {total > 1 && (
          <nav className="wc-pager" aria-label="Páginas do cartão">
            <button type="button" className="wc-pagerBtn" onClick={prev} disabled={safeIndex === 0} aria-label="Página anterior">
              <ChevronLeft aria-hidden="true" />
              <span>Anterior</span>
            </button>
            <div className="wc-pagerInfo">
              <p className="wc-pagerLabel" aria-live="polite">
                {PAGE_KIND_LABEL[slide.kind]} · {safeIndex + 1} de {total}
              </p>
              <div className="wc-pagerProgress" aria-hidden="true">
                <span style={{ width: `${((safeIndex + 1) / total) * 100}%` }} />
              </div>
              <div className="wc-pagerDots" aria-hidden="true">
                {model.slides.map((item, index) => (
                  <span key={item.id} className={`wc-pagerDot${index === safeIndex ? ' wc-pagerDot--active' : ''}`} />
                ))}
              </div>
            </div>
            <button
              type="button"
              className="wc-pagerBtn wc-pagerBtn--primary"
              onClick={next}
              disabled={safeIndex === total - 1}
              aria-label="Próxima página"
            >
              <span>Próxima</span>
              <ChevronRight aria-hidden="true" />
            </button>
          </nav>
        )}

        <footer className="wc-foot">
          <span className="wc-footBrand">
            <span className="wc-footMono" aria-hidden="true">
              {cover.monogram}
            </span>
            {cover.businessName}
          </span>
          <a href="/" target="_blank" rel="noopener noreferrer" className="wc-footCredit">
            Feito com <strong>Cartão do Bairro</strong>
          </a>
        </footer>
      </div>
    </div>
  );
}
