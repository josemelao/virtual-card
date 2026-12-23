import type { CSSProperties } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen } from 'lucide-react';
import { coverCssVars, findFinish, summarizeFinishes } from '@/templates/finish';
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
    key: 'laranja',
    name: 'Laranja',
    swatch: ['#141414', '#FF6A1A', '#FFD166'],
    palette: {
      bg: '#141414',
      bgAlt: '#1F1F1F',
      surface: '#242424',
      ink: '#FFF7EC',
      inkSoft: '#E8DCCB',
      muted: '#C9C0B4',
      accent: '#FF6A1A',
      accentInk: '#141414',
      accentSoft: '#2A2A2A',
      line: '#3A3632',
      highlight: '#FFD166',
      highlightInk: '#1A1405',
    },
    fonts: { heading: 'Barlow Condensed', body: 'Manrope' },
    headingWeight: 700,
    bodyWeight: 600,
    radius: 10,
    catalogVariant: 'bold',
    decoration: 'hazard',
  },
  {
    key: 'grafite',
    name: 'Grafite',
    swatch: ['#23272B', '#F4C430', '#FF6A1A'],
    palette: {
      bg: '#23272B',
      bgAlt: '#2E3338',
      surface: '#30353A',
      ink: '#F5F5F2',
      inkSoft: '#D6D9DB',
      muted: '#B6BCC2',
      accent: '#F4C430',
      accentInk: '#23272B',
      accentSoft: '#33383E',
      line: '#454B52',
      highlight: '#FF6A1A',
      highlightInk: '#1A0D05',
    },
    fonts: { heading: 'Bebas Neue', body: 'Manrope' },
    headingWeight: 400,
    bodyWeight: 600,
    radius: 10,
    catalogVariant: 'bold',
    decoration: 'hazard',
  },
  {
    key: 'azul',
    name: 'Azul',
    swatch: ['#F5F0E5', '#1B56B3', '#F2B84B'],
    palette: {
      bg: '#F5F0E5',
      bgAlt: '#EAE2D1',
      surface: '#FFFDF8',
      ink: '#11213B',
      inkSoft: '#2E3D57',
      muted: '#4E5A72',
      accent: '#1B56B3',
      accentInk: '#FFFFFF',
      accentSoft: '#DCE5F5',
      line: '#C9D2E2',
      highlight: '#E0A22F',
      highlightInk: '#231704',
    },
    fonts: { heading: 'Barlow Condensed', body: 'Manrope' },
    headingWeight: 700,
    bodyWeight: 600,
    radius: 10,
    catalogVariant: 'bold',
    decoration: 'hazard',
  },
  {
    key: 'verde',
    name: 'Verde',
    swatch: ['#10382B', '#C9E265', '#F4A261'],
    palette: {
      bg: '#10382B',
      bgAlt: '#194838',
      surface: '#174233',
      ink: '#F4F1E4',
      inkSoft: '#D6D4C4',
      muted: '#A9C2B4',
      accent: '#C9E265',
      accentInk: '#10382B',
      accentSoft: '#1E4A3B',
      line: '#2C5947',
      highlight: '#F4A261',
      highlightInk: '#261305',
    },
    fonts: { heading: 'Bebas Neue', body: 'Manrope' },
    headingWeight: 400,
    bodyWeight: 600,
    radius: 10,
    catalogVariant: 'bold',
    decoration: 'hazard',
  },
];

function getFinish(key: string): TemplateFinish {
  return findFinish(FINISHES, key);
}

function RotaMovelCover({ cover, finishKey, page }: CoverProps) {
  const finish = getFinish(finishKey);
  const totalActions = cover.actions.length + (cover.catalogCta ? 1 : 0);
  const nameSize = cover.businessName.length <= 16 ? 'xl' : cover.businessName.length <= 28 ? 'lg' : 'md';
  const actionGrid = planActionGrid({
    family: 'rota-movel',
    columns: cover.actionColumns,
    actions: cover.actions,
    hasCatalog: Boolean(cover.catalogCta),
    density: cover.density,
    textScale: cover.densityTextScale,
    bodyFont: finish.fonts.body,
  });
  const t = cover.modelTexts;

  return (
    <PageFrame
      id="capa"
      className={`f-page f-rota-movel tp-cat-${finish.catalogVariant}`}
      style={coverCssVars(finish, cover)}
      data-density={cover.density} data-page-kind="cover"
      data-name-size={nameSize}
    >
      <div className="f-rota-movel__hazard" aria-hidden="true" />
      <div className="f-rota-movel__inner">
        <header className="f-rota-movel__top">
          <div className="f-rota-movel__brand">
            {cover.logoSrc ? (
              <span className="f-rota-movel__logo" data-logo-frame>
                <img src={cover.logoSrc} alt="" data-logo />
              </span>
            ) : (
              <span className="f-rota-movel__logo f-rota-movel__logo--mono" aria-hidden="true">
                {cover.monogram}
              </span>
            )}
            {t.badge ? <span className="f-rota-movel__badge">{t.badge}</span> : null}
          </div>
          <span className="f-rota-movel__topStripes" aria-hidden="true" />
        </header>

        <div className="f-rota-movel__hero" data-cover-hero>
          {cover.coverPhotoSrc ? (
            <div className="f-rota-movel__photo">
              <img src={cover.coverPhotoSrc} alt="" style={coverPhotoStyle(cover)} data-cover-photo />
            </div>
          ) : (
            <div className="f-rota-movel__heroGraphic" aria-hidden="true">
              <span className="f-rota-movel__heroBlock f-rota-movel__heroBlock--a" />
              <span className="f-rota-movel__heroBlock f-rota-movel__heroBlock--b" />
              <span className="f-rota-movel__heroMono">{cover.monogram}</span>
            </div>
          )}
        </div>

        <div className="f-rota-movel__identity" data-cover-identity>
          {cover.categoryLabel ? <p className="f-rota-movel__cat">{cover.categoryLabel}</p> : null}
          <h1 className="f-rota-movel__name tp-clamp-3">{cover.businessName}</h1>
          {cover.description ? <p className="f-rota-movel__desc tp-desc">{cover.description}</p> : null}
        </div>

        <div className="f-rota-movel__bottom" data-cover-bottom>
          {totalActions > 0 ? (
            <div
              className={`f-rota-movel__actions${actionGrid.singleColumn ? ' f-rota-movel__actions--single' : ''}`}
              style={{ '--action-label-scale': actionGrid.labelScale } as CSSProperties}
              data-action-two={actionGrid.forcedTwo ? 'true' : undefined}
              data-action-wrap={actionGrid.wrapQuickIndexes.length > 0 ? 'true' : undefined}
            >
              {cover.actions.map((action, index) => (
                <a key={action.key} href={action.href} className={`f-rota-movel__action${index === 0 ? ' is-primary' : ''}${actionGrid.wideQuickIndexes.includes(index) ? ' f-rota-movel__action--wide' : ''}`}>
                  <span className="f-rota-movel__actionicon">
                    <ActionIcon type={action.type} />
                  </span>
                  <span className="f-rota-movel__actionlabel tp-clamp-2">{action.label}</span>
                  <ArrowUpRight className="f-rota-movel__actionarrow" aria-hidden="true" />
                </a>
              ))}
              {cover.catalogCta ? (
                <a
                  href={cover.catalogCta.href}
                  className={`f-rota-movel__action f-rota-movel__action--catalogWide${cover.actions.length === 0 ? ' is-primary' : ''}`}
                >
                  <span className="f-rota-movel__actionicon">
                    <BookOpen aria-hidden="true" />
                  </span>
                  <span className="f-rota-movel__actionlabel tp-clamp-2">{cover.catalogCta.label}</span>
                  <ArrowRight className="f-rota-movel__actionarrow" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}

          <CoverInfo cover={cover} />

          <footer className="f-rota-movel__foot">
            <span className="f-cover-foot-name">{cover.businessName}</span>
            <span>{pageLabel(page.pageNumber, page.totalPages)}</span>
          </footer>
        </div>
      </div>
    </PageFrame>
  );
}

function RotaMovelIndex({ finishKey, page }: IndexPageProps) {
  return <IndexPageShell page={page} tokens={getFinish(finishKey)} />;
}

function RotaMovelCatalog({ finishKey, page }: CatalogPageProps) {
  return <CatalogPageShell page={page} tokens={getFinish(finishKey)} />;
}

export const rotaMovelFinishes = FINISHES;

export const rotaMovelFamily: FamilyDefinition = {
  key: 'rota-movel',
  name: 'Rota Móvel',
  universe: 'independent',
  tagline: 'Faixa de sinalização e tipografia condensada para quem atende na rua.',
  description: 'Capa forte com faixa de alerta, nome condensado, blocos de ação com sombra e informação em caixas.',
  bestFor: 'Eletricistas, encanadores, diaristas, técnicos, pet mobile, beleza a domicílio e montadores.',
  supportsNoMedia: true,
  finishes: summarizeFinishes(FINISHES),
  Cover: RotaMovelCover,
  IndexPage: RotaMovelIndex,
  CatalogPage: RotaMovelCatalog,
};
