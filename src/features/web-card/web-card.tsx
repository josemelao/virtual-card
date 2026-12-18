import { ArrowDown, ArrowUpRight, BookOpen, Clock, MapPin, Sparkles } from 'lucide-react';
import { finishCssVars } from '@/templates/finish';
import { ActionIcon, WhatsAppGlyph } from '@/templates/shared/action-icon';
import { coverPhotoStyle, textScaleCssVars } from '@/templates/text-scale';
import type { FamilyDefinition, TemplateFinish } from '@/templates/types';
import type { WebCardModel } from './web-model';

function externalProps(href: string) {
  return /^https?:\/\//i.test(href) ? { target: '_blank' as const, rel: 'noopener noreferrer' } : {};
}

/**
 * Página pública do cartão (versão web responsiva).
 * Usa a identidade do modelo (paleta, fontes, raio e motivo visual) com botões e links HTML nativos.
 */
export function WebCard({ family, finish, model }: { family: FamilyDefinition; finish: TemplateFinish; model: WebCardModel }) {
  const cover = model.cover;
  const hasInfo = Boolean(cover.hours || cover.address || cover.notes);
  const hasActions = cover.actions.length > 0 || Boolean(model.catalogCta);

  return (
    <div
      className={`wc wc--cat-${finish.catalogVariant} wc--deco-${finish.decoration}`}
      style={{ ...finishCssVars(finish), ...textScaleCssVars(model.textScale) }}
      data-family={family.key}
      data-finish={finish.key}
      data-text-scale={model.textScale}
      data-web-card
    >
      <div className="wc-shell">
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

        <main className="wc-main">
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
                        key={action.type}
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
                    <a href={model.catalogCta.href} className="wc-action wc-action--primary wc-action--catalog" data-action="catalog">
                      <span className="wc-actionIcon" aria-hidden="true">
                        <BookOpen />
                      </span>
                      <span className="wc-actionLabel">{model.catalogCta.label}</span>
                      <ArrowDown className="wc-actionArrow" aria-hidden="true" />
                    </a>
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

          {model.hasCatalog && (
            <section id="catalogo" className="wc-catalog" aria-labelledby="wc-catalog-title">
              <header className="wc-catalogHead">
                <p className="wc-catalogKicker">Catálogo</p>
                <h2 id="wc-catalog-title" className="wc-catalogTitle">
                  {model.catalogTitle}
                </h2>
              </header>

              <nav className="wc-chips" aria-label="Categorias do catálogo">
                {model.categories.map((category) => (
                  <a key={category.id} href={`#${category.anchor}`} className="wc-chip">
                    {category.name}
                    <span className="wc-chipCount" aria-hidden="true">
                      {category.items.length}
                    </span>
                  </a>
                ))}
              </nav>

              <div className="wc-cats">
                {model.categories.map((category) => (
                  <section key={category.id} id={category.anchor} className="wc-cat" aria-label={category.name}>
                    <h3 className="wc-catName">{category.name}</h3>
                    <ul className="wc-items">
                      {category.items.map((item) => (
                        <li key={item.id} className="wc-item">
                          {item.photoSrc ? <img className="wc-itemPhoto" src={item.photoSrc} alt="" loading="lazy" /> : null}
                          <div className="wc-itemMain">
                            <div className="wc-itemHead">
                              <h4 className="wc-itemName">{item.name}</h4>
                              <span className="wc-itemLead" aria-hidden="true" />
                              {item.price ? <span className="wc-itemPrice">{item.price}</span> : null}
                            </div>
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
                                <span>{item.orderLabel ?? 'Pedir'} no WhatsApp</span>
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
            </section>
          )}
        </main>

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
