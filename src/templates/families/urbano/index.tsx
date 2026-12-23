import { ArrowRight, ArrowUpRight, BookOpen } from 'lucide-react';
import { coverCssVars, findFinish, summarizeFinishes } from '@/templates/finish';
import { coverPhotoStyle } from '@/templates/text-scale';
import { ActionIcon } from '@/templates/shared/action-icon';
import { CatalogPageShell } from '@/templates/shared/catalog-shell';
import { CoverInfo, pageLabel } from '@/templates/shared/cover-parts';
import { IndexPageShell } from '@/templates/shared/index-shell';
import { PageFrame } from '@/templates/shared/page-frame';
import type { CatalogPageProps, CoverProps, FamilyDefinition, IndexPageProps, TemplateFinish } from '@/templates/types';

const FINISHES: TemplateFinish[] = [
  {
    key: 'mostarda',
    name: 'Mostarda',
    swatch: ['#FFC52E', '#1C1613', '#D9362A'],
    palette: {
      bg: '#FFC52E',
      bgAlt: '#F0B11C',
      surface: '#FFF6DC',
      ink: '#1C1613',
      inkSoft: '#3A2D1E',
      muted: '#5A450F',
      accent: '#D03428',
      accentInk: '#FFF8EE',
      accentSoft: '#FFE08A',
      line: '#1C1613',
      highlight: '#1C1613',
      highlightInk: '#FFC52E',
    },
    fonts: { heading: 'Bebas Neue', body: 'Manrope' },
    headingWeight: 400,
    bodyWeight: 700,
    radius: 10,
    catalogVariant: 'bold',
    decoration: 'street',
  },
  {
    key: 'ketchup',
    name: 'Ketchup',
    swatch: ['#D9362A', '#FFC52E', '#FFF4DC'],
    palette: {
      bg: '#D9362A',
      bgAlt: '#C22C21',
      surface: '#7E1C15',
      ink: '#FFFEFD',
      inkSoft: '#FFFEFE',
      muted: '#FFFEFD',
      accent: '#FFC52E',
      accentInk: '#1C1613',
      accentSoft: '#B62A20',
      line: '#F07A63',
      highlight: '#FFC52E',
      highlightInk: '#1C1613',
    },
    fonts: { heading: 'Bebas Neue', body: 'Manrope' },
    headingWeight: 400,
    bodyWeight: 700,
    radius: 10,
    catalogVariant: 'bold',
    decoration: 'street',
  },
  {
    key: 'carvao',
    name: 'Carvão',
    swatch: ['#1C1917', '#FFC52E', '#FFF4DC'],
    palette: {
      bg: '#1C1917',
      bgAlt: '#262220',
      surface: '#2B2623',
      ink: '#FFF4DC',
      inkSoft: '#E4D4C2',
      muted: '#B29F8C',
      accent: '#FFC52E',
      accentInk: '#1C1613',
      accentSoft: '#3A332D',
      line: '#4E453C',
      highlight: '#FFC52E',
      highlightInk: '#1C1613',
    },
    fonts: { heading: 'Bebas Neue', body: 'Manrope' },
    headingWeight: 400,
    bodyWeight: 700,
    radius: 10,
    catalogVariant: 'bold',
    decoration: 'street',
  },
  {
    key: 'creme',
    name: 'Creme',
    swatch: ['#FFF3DB', '#D9362A', '#1C1613'],
    palette: {
      bg: '#FFF3DB',
      bgAlt: '#F5E4C3',
      surface: '#FFFFFF',
      ink: '#1C1613',
      inkSoft: '#45382B',
      muted: '#76634B',
      accent: '#D03428',
      accentInk: '#FFF8EE',
      accentSoft: '#F7D9B4',
      line: '#1C1613',
      highlight: '#FFC52E',
      highlightInk: '#1C1613',
    },
    fonts: { heading: 'Bebas Neue', body: 'Manrope' },
    headingWeight: 400,
    bodyWeight: 700,
    radius: 10,
    catalogVariant: 'bold',
    decoration: 'street',
  },
];

function getFinish(key: string): TemplateFinish {
  return findFinish(FINISHES, key);
}

function UrbanoCover({ cover, finishKey, page }: CoverProps) {
  const finish = getFinish(finishKey);
  return (
    <PageFrame id="capa" className={`f-page f-urbano tp-cat-${finish.catalogVariant}`} style={coverCssVars(finish, cover)} data-density={cover.density} data-page-kind="cover">
      <div className="f-urbano__stripes" aria-hidden="true" />
      <div className="f-urbano__inner">
        <header className="f-urbano__top">
          <div className="f-urbano__brand">
            {cover.logoSrc ? (
              <span className="f-urbano__logoWrap" data-logo-frame>
                <img src={cover.logoSrc} alt="" data-logo />
              </span>
            ) : (
              <span className="f-urbano__topmono">{cover.monogram}</span>
            )}
            <span className="f-urbano__toplabel">Cardápio &amp; delivery</span>
          </div>
          <span className="f-urbano__topbadge" aria-hidden="true">
            Aberto hoje
          </span>
        </header>

        <div className="f-urbano__hero" data-cover-hero>
          {cover.coverPhotoSrc ? (
            <img src={cover.coverPhotoSrc} alt="" style={coverPhotoStyle(cover)} data-cover-photo />
          ) : (
            <div className="f-urbano__fallback">
              <span>{cover.monogram}</span>
            </div>
          )}
          <span className="f-urbano__tag">{cover.categoryLabel || 'Cardápio digital'}</span>
        </div>

        <div className="f-urbano__identity" data-cover-identity>
          <h1 className="f-urbano__name tp-clamp-2">{cover.businessName}</h1>
          {cover.description ? <p className="f-urbano__desc tp-desc">{cover.description}</p> : null}
        </div>

        <div className="f-urbano__bottom" data-cover-bottom>
          {cover.actions.length > 0 || cover.catalogCta ? (
            <div className="f-urbano__actions">
              {cover.actions.map((action, index) => (
                <a
                  key={action.key}
                  href={action.href}
                  className={`f-urbano__action${index === 0 && !cover.catalogCta ? ' is-primary' : ''}`}
                >
                  <span className="f-urbano__actionicon">
                    <ActionIcon type={action.type} />
                  </span>
                  <span className="f-urbano__actionlabel tp-clamp-2">{action.label}</span>
                  <ArrowUpRight className="f-urbano__actionarrow" aria-hidden="true" />
                </a>
              ))}
              {cover.catalogCta ? (
                <a href={cover.catalogCta.href} className="f-urbano__action is-primary">
                  <span className="f-urbano__actionicon">
                    <BookOpen />
                  </span>
                  <span className="f-urbano__actionlabel tp-clamp-2">{cover.catalogCta.label}</span>
                  <ArrowRight className="f-urbano__actionarrow" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}

          <CoverInfo cover={cover} className="f-urbano__info" />

          <footer className="f-urbano__foot">
            <span className="f-cover-foot-name">{cover.businessName}</span>
            <span>{pageLabel(page.pageNumber, page.totalPages)}</span>
          </footer>
        </div>
      </div>
    </PageFrame>
  );
}

function UrbanoIndex({ finishKey, page }: IndexPageProps) {
  return <IndexPageShell page={page} tokens={getFinish(finishKey)} />;
}

function UrbanoCatalog({ finishKey, page }: CatalogPageProps) {
  return <CatalogPageShell page={page} tokens={getFinish(finishKey)} />;
}

export const urbanoFamily: FamilyDefinition = {
  key: 'urbano',
  name: 'Urbano',
  universe: 'food',
  tagline: 'Street food: letras gigantes, contraste e atitude.',
  description: 'Tipografia condensada em letras garrafais, blocos de cor e etiquetas recortadas. Tem cara de lanchonete que vive cheia.',
  bestFor: 'Hamburguerias, pizzarias, food trucks, delivery',
  finishes: summarizeFinishes(FINISHES),
  Cover: UrbanoCover,
  IndexPage: UrbanoIndex,
  CatalogPage: UrbanoCatalog,
};

export { FINISHES as urbanoFinishes };
