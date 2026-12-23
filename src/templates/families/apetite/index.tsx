import type { CSSProperties } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, UtensilsCrossed } from 'lucide-react';
import { coverCssVars, findFinish, summarizeFinishes } from '@/templates/finish';
import { resolveSignature } from '@/templates/signatures';
import { coverPhotoStyle } from '@/templates/text-scale';
import { ActionIcon } from '@/templates/shared/action-icon';
import { planActionGrid } from '@/templates/shared/action-grid';
import { CatalogPageShell } from '@/templates/shared/catalog-shell';
import { CoverInfo, pageLabel } from '@/templates/shared/cover-parts';
import { IndexPageShell } from '@/templates/shared/index-shell';
import { PageFrame } from '@/templates/shared/page-frame';
import type { CatalogPageProps, CoverProps, FamilyDefinition, IndexPageProps, TemplateFinish } from '@/templates/types';

const FINISHES: TemplateFinish[] = [
  {
    key: 'brasa',
    name: 'Brasa',
    swatch: ['#FFF5EA', '#E65825', '#F3B33F'],
    palette: {
      bg: '#FFF5EA',
      bgAlt: '#F7E6D4',
      surface: '#FFFDF9',
      ink: '#2B1A12',
      inkSoft: '#5A3E31',
      muted: '#85695B',
      accent: '#C14A1F',
      accentInk: '#FFF9F4',
      accentSoft: '#F8D8C6',
      line: '#EBD3C1',
      highlight: '#F3B33F',
      highlightInk: '#2B1A12',
    },
    fonts: { heading: 'Baloo 2', body: 'Manrope', accent: 'Caveat' },
    headingWeight: 700,
    bodyWeight: 500,
    radius: 26,
    catalogVariant: 'cards',
    decoration: 'fullbleed',
  },
  {
    key: 'mostarda',
    name: 'Mostarda',
    swatch: ['#FFF7E3', '#D79412', '#3D6B3A'],
    palette: {
      bg: '#FFF7E3',
      bgAlt: '#F5E8C5',
      surface: '#FFFDF6',
      ink: '#2A2112',
      inkSoft: '#55462A',
      muted: '#7C6A3F',
      accent: '#D79412',
      accentInk: '#2A2112',
      accentSoft: '#F5E0A8',
      line: '#EADBB8',
      highlight: '#3D6B3A',
      highlightInk: '#F5FAF0',
    },
    fonts: { heading: 'Baloo 2', body: 'Manrope', accent: 'Caveat' },
    headingWeight: 700,
    bodyWeight: 500,
    radius: 26,
    catalogVariant: 'cards',
    decoration: 'fullbleed',
  },
  {
    key: 'pesto',
    name: 'Pesto',
    swatch: ['#F6F8EC', '#4D8535', '#F0B03F'],
    palette: {
      bg: '#F6F8EC',
      bgAlt: '#E8EED8',
      surface: '#FCFEF7',
      ink: '#1F2A17',
      inkSoft: '#405033',
      muted: '#62734F',
      accent: '#487D32',
      accentInk: '#F7FCF2',
      accentSoft: '#D9E8C9',
      line: '#D2DFC2',
      highlight: '#F0B03F',
      highlightInk: '#2A1B06',
    },
    fonts: { heading: 'Baloo 2', body: 'Manrope', accent: 'Caveat' },
    headingWeight: 700,
    bodyWeight: 500,
    radius: 26,
    catalogVariant: 'cards',
    decoration: 'fullbleed',
  },
  {
    key: 'vinho',
    name: 'Vinho',
    swatch: ['#FBF0EC', '#9B2C3F', '#EFB24A'],
    palette: {
      bg: '#FBF0EC',
      bgAlt: '#F2DDD7',
      surface: '#FFFBF9',
      ink: '#2C171B',
      inkSoft: '#56363D',
      muted: '#85636A',
      accent: '#9B2C3F',
      accentInk: '#FFF7F4',
      accentSoft: '#F0D4D8',
      line: '#E7CBCB',
      highlight: '#EFB24A',
      highlightInk: '#2B1C06',
    },
    fonts: { heading: 'Baloo 2', body: 'Manrope', accent: 'Caveat' },
    headingWeight: 700,
    bodyWeight: 500,
    radius: 26,
    catalogVariant: 'cards',
    decoration: 'fullbleed',
  },
];

function getFinish(key: string): TemplateFinish {
  return findFinish(FINISHES, key);
}

function ApetiteCover({ cover, finishKey, page }: CoverProps) {
  const finish = getFinish(finishKey);
  const signature = resolveSignature('apetite', cover.signature);
  const actionGrid = planActionGrid({
    family: 'apetite',
    columns: cover.actionColumns,
    actions: cover.actions,
    hasCatalog: Boolean(cover.catalogCta),
    density: cover.density,
    textScale: cover.densityTextScale,
    bodyFont: finish.fonts.body,
  });
  return (
    <PageFrame id="capa" className={`f-page f-apetite tp-cat-${finish.catalogVariant}`} style={coverCssVars(finish, cover)} data-density={cover.density} data-page-kind="cover">
      <div className="f-apetite__hero" data-cover-hero>
        {cover.coverPhotoSrc ? (
          <img className="f-apetite__img" src={cover.coverPhotoSrc} alt="" style={coverPhotoStyle(cover)} data-cover-photo />
        ) : (
          <div className="f-apetite__fallback" aria-hidden="true">
            <span>{cover.monogram}</span>
          </div>
        )}
        <div className="f-apetite__fade" aria-hidden="true" />

        <header className="f-apetite__top">
          {cover.logoSrc ? (
            <span className="f-apetite__logoWrap">
              <img src={cover.logoSrc} alt="" data-logo />
            </span>
          ) : (
            <span className="f-apetite__topmono">{cover.monogram}</span>
          )}
          <span className="f-apetite__toppill">
            <UtensilsCrossed aria-hidden="true" />
            Cardápio digital
          </span>
        </header>
      </div>

      <div className="f-apetite__body">
        <div className="f-apetite__identity" data-cover-identity>
          {cover.categoryLabel ? <p className="f-apetite__category">{cover.categoryLabel}</p> : null}
          <h1 className="f-apetite__name tp-clamp-2">{cover.businessName}</h1>
          {cover.description ? <p className="f-apetite__desc tp-desc">{cover.description}</p> : null}
          {signature ? <p className="f-apetite__script tp-clamp-1">{signature}</p> : null}
        </div>

        <div className="f-apetite__bottom" data-cover-bottom>
          {cover.actions.length > 0 || cover.catalogCta ? (
            <div
              className={`f-apetite__actions${actionGrid.singleColumn ? ' f-apetite__actions--single' : ''}`}
              style={{ '--action-label-scale': actionGrid.labelScale } as CSSProperties}
              data-action-two={actionGrid.forcedTwo ? 'true' : undefined}
              data-action-wrap={actionGrid.wrapQuickIndexes.length > 0 ? 'true' : undefined}
            >
              {cover.actions.map((action, index) => (
                <a
                  key={action.key}
                  href={action.href}
                  className={`f-apetite__action${index === 0 && !cover.catalogCta ? ' is-primary' : ''}${
                    actionGrid.wideQuickIndexes.includes(index) ? ' f-apetite__action--wide' : ''
                  }`}
                >
                  <span className="f-apetite__actionicon">
                    <ActionIcon type={action.type} />
                  </span>
                  <span className="f-apetite__actionlabel tp-clamp-2">{action.label}</span>
                  <ArrowUpRight className="f-apetite__actionarrow" aria-hidden="true" />
                </a>
              ))}
              {cover.catalogCta ? (
                <a href={cover.catalogCta.href} className="f-apetite__action f-apetite__action--wide is-primary">
                  <span className="f-apetite__actionicon">
                    <BookOpen />
                  </span>
                  <span className="f-apetite__actionlabel tp-clamp-2">{cover.catalogCta.label}</span>
                  <ArrowRight className="f-apetite__actionarrow" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}

          <CoverInfo cover={cover} className="f-apetite__info" />

          <footer className="f-apetite__foot">
            <span className="f-cover-foot-name">{cover.businessName}</span>
            <span>{pageLabel(page.pageNumber, page.totalPages)}</span>
          </footer>
        </div>
      </div>
    </PageFrame>
  );
}

function ApetiteIndex({ finishKey, page }: IndexPageProps) {
  return <IndexPageShell page={page} tokens={getFinish(finishKey)} />;
}

function ApetiteCatalog({ finishKey, page }: CatalogPageProps) {
  return <CatalogPageShell page={page} tokens={getFinish(finishKey)} />;
}

export const apetiteFamily: FamilyDefinition = {
  key: 'apetite',
  name: 'Apetite',
  universe: 'food',
  tagline: 'Foto inteira, cores quentes e tipografia redonda.',
  description: 'A comida é a estrela: foto sangrada no topo, degradê quente e letras arredondadas que abrem o apetite.',
  bestFor: 'Lanchonetes, restaurantes, marmitarias, docerias',
  finishes: summarizeFinishes(FINISHES),
  Cover: ApetiteCover,
  IndexPage: ApetiteIndex,
  CatalogPage: ApetiteCatalog,
};

export { FINISHES as apetiteFinishes };
