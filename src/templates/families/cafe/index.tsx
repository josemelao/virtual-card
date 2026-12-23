import { ArrowRight, ArrowUpRight, BookOpen } from 'lucide-react';
import { coverCssVars, findFinish, summarizeFinishes } from '@/templates/finish';
import { resolveSignature } from '@/templates/signatures';
import { coverPhotoStyle } from '@/templates/text-scale';
import { ActionIcon } from '@/templates/shared/action-icon';
import { CatalogPageShell } from '@/templates/shared/catalog-shell';
import { CoverInfo, pageLabel } from '@/templates/shared/cover-parts';
import { IndexPageShell } from '@/templates/shared/index-shell';
import { PageFrame } from '@/templates/shared/page-frame';
import type { CatalogPageProps, CoverProps, FamilyDefinition, IndexPageProps, TemplateFinish } from '@/templates/types';

const FINISHES: TemplateFinish[] = [
  {
    key: 'coado',
    name: 'Coado',
    swatch: ['#F3E9DA', '#8A4B2A', '#C98A4B'],
    palette: {
      bg: '#F3E9DA',
      bgAlt: '#EADCC8',
      surface: '#FBF4E8',
      ink: '#33241A',
      inkSoft: '#594536',
      muted: '#766351',
      accent: '#8A4B2A',
      accentInk: '#FCF6EE',
      accentSoft: '#E6D3BC',
      line: '#D8C3A9',
      highlight: '#C98A4B',
      highlightInk: '#2A1A0E',
    },
    fonts: { heading: 'Fraunces', body: 'Manrope', accent: 'Caveat' },
    headingWeight: 600,
    bodyWeight: 500,
    radius: 18,
    catalogVariant: 'menu',
    decoration: 'polaroid',
  },
  {
    key: 'oliva',
    name: 'Oliva',
    swatch: ['#EEF0E3', '#55663A', '#C98A4B'],
    palette: {
      bg: '#EEF0E3',
      bgAlt: '#E2E6D2',
      surface: '#F8F8F0',
      ink: '#2B3024',
      inkSoft: '#4C5441',
      muted: '#656D59',
      accent: '#55663A',
      accentInk: '#F8FAF2',
      accentSoft: '#DDE2CE',
      line: '#C9D0B8',
      highlight: '#C98A4B',
      highlightInk: '#2A1A0E',
    },
    fonts: { heading: 'Fraunces', body: 'Manrope', accent: 'Caveat' },
    headingWeight: 600,
    bodyWeight: 500,
    radius: 18,
    catalogVariant: 'menu',
    decoration: 'polaroid',
  },
  {
    key: 'rosa',
    name: 'Rosé',
    swatch: ['#F8E8E1', '#A8553E', '#D7A05A'],
    palette: {
      bg: '#F8E8E1',
      bgAlt: '#F0D8CE',
      surface: '#FFF7F2',
      ink: '#3A2724',
      inkSoft: '#604741',
      muted: '#7A625C',
      accent: '#A8553E',
      accentInk: '#FFF8F4',
      accentSoft: '#F0D5C9',
      line: '#E3C9BE',
      highlight: '#D7A05A',
      highlightInk: '#2F1C0B',
    },
    fonts: { heading: 'Fraunces', body: 'Manrope', accent: 'Caveat' },
    headingWeight: 600,
    bodyWeight: 500,
    radius: 18,
    catalogVariant: 'menu',
    decoration: 'polaroid',
  },
  {
    key: 'noite',
    name: 'Noite',
    swatch: ['#221A16', '#E0A66B', '#F7EBDD'],
    palette: {
      bg: '#221A16',
      bgAlt: '#2C221D',
      surface: '#2E241E',
      ink: '#F7EBDD',
      inkSoft: '#DCC9B8',
      muted: '#AD9785',
      accent: '#E0A66B',
      accentInk: '#221A16',
      accentSoft: '#3D2E25',
      line: '#4D3B30',
      highlight: '#E0A66B',
      highlightInk: '#221A16',
    },
    fonts: { heading: 'Fraunces', body: 'Manrope', accent: 'Caveat' },
    headingWeight: 600,
    bodyWeight: 500,
    radius: 18,
    catalogVariant: 'menu',
    decoration: 'polaroid',
  },
];

function getFinish(key: string): TemplateFinish {
  return findFinish(FINISHES, key);
}

function CafeCover({ cover, finishKey, page }: CoverProps) {
  const finish = getFinish(finishKey);
  const signature = resolveSignature('cafe', cover.signature);
  return (
    <PageFrame id="capa" className={`f-page f-cafe tp-cat-${finish.catalogVariant}`} style={coverCssVars(finish, cover)} data-density={cover.density} data-page-kind="cover">
      <div className="f-cafe__rings" aria-hidden="true">
        <i />
        <i />
      </div>
      <div className="f-cafe__inner">
        <header className="f-cafe__top">
          <div className="f-cafe__brand">
            {cover.logoSrc ? (
              <span className="f-cafe__logoWrap" data-logo-frame>
                <img src={cover.logoSrc} alt="" data-logo />
              </span>
            ) : (
              <span className="f-cafe__topmono">{cover.monogram}</span>
            )}
            <span className="f-cafe__toplabel">
              <b>Cartão digital</b>
              {signature ? <small>{signature}</small> : null}
            </span>
          </div>
          <span className="f-cafe__topstars" aria-hidden="true">
            ✦ ✦ ✦
          </span>
        </header>

        <div className="f-cafe__hero" data-cover-hero>
          <div className="f-cafe__figure">
            <div className="f-cafe__polaroidBack" aria-hidden="true" />
            <div className="f-cafe__polaroid">
            <span className="f-cafe__tape" aria-hidden="true" />
            <div className="f-cafe__photo">
              {cover.coverPhotoSrc ? (
                <img src={cover.coverPhotoSrc} alt="" style={coverPhotoStyle(cover)} data-cover-photo />
              ) : (
                <div className="f-cafe__fallback">
                  <span>{cover.monogram}</span>
                </div>
              )}
            </div>
              <div className="f-cafe__caption" aria-hidden="true">
                feito por aqui, com calma
              </div>
            </div>
          </div>
        </div>

        <div className="f-cafe__identity" data-cover-identity>
          {cover.categoryLabel ? <p className="f-cafe__category">{cover.categoryLabel}</p> : null}
          <h1 className="f-cafe__name tp-clamp-2">{cover.businessName}</h1>
          {cover.description ? <p className="f-cafe__desc tp-desc">{cover.description}</p> : null}
        </div>

        <div className="f-cafe__bottom" data-cover-bottom>
          {cover.actions.length > 0 || cover.catalogCta ? (
            <div className="f-cafe__actions">
              {cover.actions.map((action, index) => (
                <a
                  key={action.key}
                  href={action.href}
                  className={`f-cafe__action${index === 0 && !cover.catalogCta ? ' is-primary' : ''}`}
                >
                  <span className="f-cafe__actionicon">
                    <ActionIcon type={action.type} />
                  </span>
                  <span className="f-cafe__actionlabel tp-clamp-2">{action.label}</span>
                  <ArrowUpRight className="f-cafe__actionarrow" aria-hidden="true" />
                </a>
              ))}
              {cover.catalogCta ? (
                <a href={cover.catalogCta.href} className="f-cafe__action is-primary">
                  <span className="f-cafe__actionicon">
                    <BookOpen />
                  </span>
                  <span className="f-cafe__actionlabel tp-clamp-2">{cover.catalogCta.label}</span>
                  <ArrowRight className="f-cafe__actionarrow" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}

          <CoverInfo cover={cover} className="f-cafe__info" />

          <footer className="f-cafe__foot">
            <span>Feito à mão no bairro</span>
            <span>{pageLabel(page.pageNumber, page.totalPages)}</span>
          </footer>
        </div>
      </div>
    </PageFrame>
  );
}

function CafeIndex({ finishKey, page }: IndexPageProps) {
  return <IndexPageShell page={page} tokens={getFinish(finishKey)} />;
}

function CafeCatalog({ finishKey, page }: CatalogPageProps) {
  return <CatalogPageShell page={page} tokens={getFinish(finishKey)} />;
}

export const cafeFamily: FamilyDefinition = {
  key: 'cafe',
  name: 'Café',
  universe: 'food',
  tagline: 'Acolhedor, artesanal e com foto de polaroid.',
  description: 'Textura de papel, selo redondo e uma foto com fita adesiva. Perfeito para cafés, padarias e cozinhas autorais.',
  bestFor: 'Cafeterias, padarias, docerias, brunch, comida artesanal',
  finishes: summarizeFinishes(FINISHES),
  Cover: CafeCover,
  IndexPage: CafeIndex,
  CatalogPage: CafeCatalog,
};

export { FINISHES as cafeFinishes };
