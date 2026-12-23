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
    key: 'neon',
    name: 'Neon',
    swatch: ['#0C0D14', '#D8FF3E', '#FF4FD8'],
    palette: {
      bg: '#0C0D14',
      bgAlt: '#151824',
      surface: '#1A1D2B',
      ink: '#F4F6FF',
      inkSoft: '#C9D0E0',
      muted: '#9AA3B8',
      accent: '#D8FF3E',
      accentInk: '#0C0D14',
      accentSoft: '#23283A',
      line: '#2A3045',
      highlight: '#FF4FD8',
      highlightInk: '#0C0D14',
    },
    fonts: { heading: 'Sora', body: 'Manrope' },
    headingWeight: 800,
    bodyWeight: 600,
    radius: 26,
    catalogVariant: 'bold',
    decoration: 'pulse',
  },
  {
    key: 'chrom',
    name: 'Chrom',
    swatch: ['#F3F1EA', '#2D4BFF', '#C93B19'],
    palette: {
      bg: '#F3F1EA',
      bgAlt: '#E7E3D8',
      surface: '#FFFDF9',
      ink: '#0C0D14',
      inkSoft: '#33384A',
      muted: '#5B6070',
      accent: '#2D4BFF',
      accentInk: '#FFFFFF',
      accentSoft: '#DFE4FF',
      line: '#D5D8E4',
      highlight: '#C93B19',
      highlightInk: '#FFFFFF',
    },
    fonts: { heading: 'Sora', body: 'Manrope' },
    headingWeight: 800,
    bodyWeight: 600,
    radius: 26,
    catalogVariant: 'bold',
    decoration: 'pulse',
  },
  {
    key: 'sunset',
    name: 'Sunset',
    swatch: ['#FFF1E4', '#D9431F', '#6B3FA0'],
    palette: {
      bg: '#FFF1E4',
      bgAlt: '#FFE0CE',
      surface: '#FFFDF9',
      ink: '#2A1730',
      inkSoft: '#4A2E48',
      muted: '#7A5B62',
      accent: '#C63F1F',
      accentInk: '#FFFFFF',
      accentSoft: '#FFD8C4',
      line: '#F0CDBD',
      highlight: '#6B3FA0',
      highlightInk: '#FFFFFF',
    },
    fonts: { heading: 'Plus Jakarta Sans', body: 'Sora' },
    headingWeight: 800,
    bodyWeight: 500,
    radius: 26,
    catalogVariant: 'bold',
    decoration: 'pulse',
  },
  {
    key: 'menta',
    name: 'Menta',
    swatch: ['#0E2B27', '#8CF5D2', '#FFD166'],
    palette: {
      bg: '#0E2B27',
      bgAlt: '#163B35',
      surface: '#173B35',
      ink: '#F2FFF9',
      inkSoft: '#D2EBE2',
      muted: '#9EC9BC',
      accent: '#8CF5D2',
      accentInk: '#0E2B27',
      accentSoft: '#1B433C',
      line: '#2A544C',
      highlight: '#FFD166',
      highlightInk: '#1A1405',
    },
    fonts: { heading: 'Sora', body: 'Manrope' },
    headingWeight: 800,
    bodyWeight: 500,
    radius: 26,
    catalogVariant: 'bold',
    decoration: 'pulse',
  },
];

function getFinish(key: string): TemplateFinish {
  return findFinish(FINISHES, key);
}

function PulsoCover({ cover, finishKey, page }: CoverProps) {
  const finish = getFinish(finishKey);
  const totalActions = cover.actions.length + (cover.catalogCta ? 1 : 0);
  const nameSize = cover.businessName.length <= 16 ? 'xl' : cover.businessName.length <= 28 ? 'lg' : 'md';
  const actionGrid = planActionGrid({
    family: 'pulso',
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
      className={`f-page f-pulso tp-cat-${finish.catalogVariant}`}
      style={coverCssVars(finish, cover)}
      data-density={cover.density} data-page-kind="cover"
      data-name-size={nameSize}
    >
      <div className="f-pulso__inner">
        <header className="f-pulso__top">
          {cover.logoSrc ? (
            <span className="f-pulso__logo" data-logo-frame>
              <img src={cover.logoSrc} alt="" data-logo />
            </span>
          ) : (
            <span className="f-pulso__logo f-pulso__logo--mono" aria-hidden="true">
              {cover.monogram}
            </span>
          )}
          <div className="f-pulso__topright">
            {t.badge ? (
              <span className="f-pulso__badge">
                <i aria-hidden="true" />
                {t.badge}
              </span>
            ) : null}
          </div>
        </header>

        <div className="f-pulso__hero" data-cover-hero>
          <div className="f-pulso__grid" aria-hidden="true" />
          <div className="f-pulso__glow" aria-hidden="true" />
          {cover.coverPhotoSrc ? (
            <div className="f-pulso__photo">
              <img src={cover.coverPhotoSrc} alt="" style={coverPhotoStyle(cover)} data-cover-photo />
            </div>
          ) : (
            <div className="f-pulso__heroMark" aria-hidden="true">
              <span>{cover.monogram}</span>
            </div>
          )}
          <div className="f-pulso__pulse" aria-hidden="true">
            <svg viewBox="0 0 600 80" preserveAspectRatio="none">
              <polyline points="0,54 150,54 190,16 230,72 270,30 310,54 600,54" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>

        <div className="f-pulso__identity" data-cover-identity>
          {cover.categoryLabel ? <p className="f-pulso__cat">{cover.categoryLabel}</p> : null}
          <h1 className="f-pulso__name tp-clamp-3">{cover.businessName}</h1>
          {cover.description ? <p className="f-pulso__desc tp-desc">{cover.description}</p> : null}
          {t.highlight ? (
            <p className="f-pulso__handle">
              <span className="f-pulso__handleDot" aria-hidden="true" />
              <span className="tp-clamp-1">{t.highlight}</span>
            </p>
          ) : null}
        </div>

        <div className="f-pulso__bottom" data-cover-bottom>
          {totalActions > 0 ? (
            <div
              className={`f-pulso__actions${actionGrid.singleColumn ? ' f-pulso__actions--single' : ''}`}
              style={{ '--action-label-scale': actionGrid.labelScale } as CSSProperties}
              data-action-two={actionGrid.forcedTwo ? 'true' : undefined}
              data-action-wrap={actionGrid.wrapQuickIndexes.length > 0 ? 'true' : undefined}
            >
              {cover.actions.map((action, index) => (
                <a
                  key={action.key}
                  href={action.href}
                  className={`f-pulso__action${index === 0 ? ' is-primary' : ''}${actionGrid.wideQuickIndexes.includes(index) ? ' f-pulso__action--wide' : ''}`}
                >
                  <span className="f-pulso__actionicon">
                    <ActionIcon type={action.type} />
                  </span>
                  <span className="f-pulso__actionlabel tp-clamp-2">{action.label}</span>
                  <ArrowUpRight className="f-pulso__actionarrow" aria-hidden="true" />
                </a>
              ))}
              {cover.catalogCta ? (
                <a
                  href={cover.catalogCta.href}
                  className={`f-pulso__action f-pulso__action--catalog${cover.actions.length === 0 ? ' is-primary' : ''}`}
                >
                  <span className="f-pulso__actionicon">
                    <BookOpen aria-hidden="true" />
                  </span>
                  <span className="f-pulso__actionlabel tp-clamp-2">{cover.catalogCta.label}</span>
                  <ArrowRight className="f-pulso__actionarrow" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}

          <CoverInfo cover={cover} />

          <footer className="f-pulso__foot">
            <span className="f-cover-foot-name">{cover.businessName}</span>
            <span>{pageLabel(page.pageNumber, page.totalPages)}</span>
          </footer>
        </div>
      </div>
    </PageFrame>
  );
}

function PulsoIndex({ finishKey, page }: IndexPageProps) {
  return <IndexPageShell page={page} tokens={getFinish(finishKey)} />;
}

function PulsoCatalog({ finishKey, page }: CatalogPageProps) {
  return <CatalogPageShell page={page} tokens={getFinish(finishKey)} />;
}

export const pulsoFinishes = FINISHES;

export const pulsoFamily: FamilyDefinition = {
  key: 'pulso',
  name: 'Pulso',
  universe: 'digital',
  tagline: 'Link-in-bio editorial para profissionais digitais.',
  description: 'Capa tipográfica com selo de status, bloco de destaque e botões em grade. Funciona com ou sem foto.',
  bestFor: 'Social media, design, dev, marketing, consultoria online e criadores.',
  supportsNoMedia: true,
  finishes: summarizeFinishes(FINISHES),
  Cover: PulsoCover,
  IndexPage: PulsoIndex,
  CatalogPage: PulsoCatalog,
};
