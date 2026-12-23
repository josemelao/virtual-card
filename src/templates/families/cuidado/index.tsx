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
    key: 'sereno',
    name: 'Sereno',
    swatch: ['#F1F7F5', '#2E746C', '#E8A78F'],
    palette: {
      bg: '#F1F7F5',
      bgAlt: '#DDEDE8',
      surface: '#FFFFFF',
      ink: '#17322E',
      inkSoft: '#33514B',
      muted: '#4F6B66',
      accent: '#2E746C',
      accentInk: '#FFFFFF',
      accentSoft: '#D5E9E4',
      line: '#C9DED8',
      highlight: '#E8A78F',
      highlightInk: '#2A1008',
    },
    fonts: { heading: 'Fraunces', body: 'Plus Jakarta Sans' },
    headingWeight: 600,
    bodyWeight: 500,
    radius: 28,
    catalogVariant: 'cards',
    decoration: 'garden',
  },
  {
    key: 'lavanda',
    name: 'Lavanda',
    swatch: ['#F4EFFA', '#63508A', '#E7B7A6'],
    palette: {
      bg: '#F4EFFA',
      bgAlt: '#E7DFF5',
      surface: '#FFFFFF',
      ink: '#2E2545',
      inkSoft: '#4A3F63',
      muted: '#62577A',
      accent: '#63508A',
      accentInk: '#FFFFFF',
      accentSoft: '#E3DBF2',
      line: '#D9CFEA',
      highlight: '#E7B7A6',
      highlightInk: '#2A1008',
    },
    fonts: { heading: 'DM Serif Display', body: 'Plus Jakarta Sans' },
    headingWeight: 400,
    bodyWeight: 500,
    radius: 28,
    catalogVariant: 'cards',
    decoration: 'garden',
  },
  {
    key: 'areia',
    name: 'Areia',
    swatch: ['#F8F1E7', '#A95F44', '#8FA98B'],
    palette: {
      bg: '#F8F1E7',
      bgAlt: '#EFE2D0',
      surface: '#FFFDF9',
      ink: '#35281F',
      inkSoft: '#54433A',
      muted: '#735F52',
      accent: '#9A5239',
      accentInk: '#FFF9F2',
      accentSoft: '#EEDCCB',
      line: '#E4D3C0',
      highlight: '#8FA98B',
      highlightInk: '#1B2417',
    },
    fonts: { heading: 'Fraunces', body: 'Manrope' },
    headingWeight: 600,
    bodyWeight: 500,
    radius: 28,
    catalogVariant: 'cards',
    decoration: 'garden',
  },
  {
    key: 'noite',
    name: 'Noite',
    swatch: ['#13213A', '#E6C36B', '#88B7A8'],
    palette: {
      bg: '#13213A',
      bgAlt: '#1B2F50',
      surface: '#1A2C4A',
      ink: '#F5ECDD',
      inkSoft: '#D9CEBD',
      muted: '#A9B7CC',
      accent: '#E6C36B',
      accentInk: '#13213A',
      accentSoft: '#1E3150',
      line: '#2A4166',
      highlight: '#88B7A8',
      highlightInk: '#0E1D1A',
    },
    fonts: { heading: 'Playfair Display', body: 'Plus Jakarta Sans' },
    headingWeight: 600,
    bodyWeight: 500,
    radius: 28,
    catalogVariant: 'cards',
    decoration: 'garden',
  },
];

function getFinish(key: string): TemplateFinish {
  return findFinish(FINISHES, key);
}

function CuidadoCover({ cover, finishKey, page }: CoverProps) {
  const finish = getFinish(finishKey);
  const totalActions = cover.actions.length + (cover.catalogCta ? 1 : 0);
  const nameSize = cover.businessName.length <= 16 ? 'xl' : cover.businessName.length <= 28 ? 'lg' : 'md';
  const actionGrid = planActionGrid({
    family: 'cuidado',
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
      className={`f-page f-cuidado tp-cat-${finish.catalogVariant}`}
      style={coverCssVars(finish, cover)}
      data-density={cover.density} data-page-kind="cover"
      data-name-size={nameSize}
    >
      <div className="f-cuidado__blob" aria-hidden="true" />
      <div className="f-cuidado__inner">
        <header className="f-cuidado__top">
          <div className="f-cuidado__brand">
            {cover.logoSrc ? (
              <span className="f-cuidado__logo" data-logo-frame>
                <img src={cover.logoSrc} alt="" data-logo />
              </span>
            ) : (
              <span className="f-cuidado__logo f-cuidado__logo--mono" aria-hidden="true">
                {cover.monogram}
              </span>
            )}
            {t.credential ? <span className="f-cuidado__credential tp-clamp-1">{t.credential}</span> : null}
          </div>
          {t.badge ? <span className="f-cuidado__badge">{t.badge}</span> : null}
        </header>

        <div className="f-cuidado__hero" data-cover-hero>
          <div className="f-cuidado__arch">
            <div className="f-cuidado__archInner">
              {cover.coverPhotoSrc ? (
                <img src={cover.coverPhotoSrc} alt="" style={coverPhotoStyle(cover)} data-cover-photo />
              ) : (
                <div className="f-cuidado__fallback" aria-hidden="true">
                  <svg viewBox="0 0 200 200" className="f-cuidado__botanical">
                    <path d="M100 182V74" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                    <path d="M100 122c-30-6-48-26-50-54 30 2 48 22 50 54Z" fill="currentColor" opacity=".28" />
                    <path d="M100 102c28-8 44-28 45-56-28 4-44 24-45 56Z" fill="currentColor" opacity=".45" />
                    <path d="M100 146c24-4 40-18 45-40-24 4-40 18-45 40Z" fill="currentColor" opacity=".2" />
                    <circle cx="100" cy="54" r="22" fill="none" stroke="currentColor" strokeWidth="3" />
                    <circle cx="100" cy="54" r="8" fill="currentColor" />
                  </svg>
                  <span className="f-cuidado__fallbackMono">{cover.monogram}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="f-cuidado__identity" data-cover-identity>
          <div className="f-cuidado__meta">
            {cover.categoryLabel ? <span className="f-cuidado__cat">{cover.categoryLabel}</span> : null}
            {t.tag ? <span className="f-cuidado__tag">{t.tag}</span> : null}
          </div>
          <h1 className="f-cuidado__name tp-clamp-3">{cover.businessName}</h1>
          {cover.description ? <p className="f-cuidado__desc tp-desc">{cover.description}</p> : null}
        </div>

        <div className="f-cuidado__bottom" data-cover-bottom>
          {totalActions > 0 ? (
            <div
              className={`f-cuidado__actions${actionGrid.singleColumn ? ' f-cuidado__actions--single' : ''}`}
              style={{ '--action-label-scale': actionGrid.labelScale } as CSSProperties}
              data-action-two={actionGrid.forcedTwo ? 'true' : undefined}
              data-action-wrap={actionGrid.wrapQuickIndexes.length > 0 ? 'true' : undefined}
            >
              {cover.actions.map((action, index) => (
                <a key={action.key} href={action.href} className={`f-cuidado__action${index === 0 ? ' is-primary' : ''}${actionGrid.wideQuickIndexes.includes(index) ? ' f-cuidado__action--wide' : ''}`}>
                  <span className="f-cuidado__actionicon">
                    <ActionIcon type={action.type} />
                  </span>
                  <span className="f-cuidado__actionlabel tp-clamp-2">{action.label}</span>
                  <ArrowUpRight className="f-cuidado__actionarrow" aria-hidden="true" />
                </a>
              ))}
              {cover.catalogCta ? (
                <a href={cover.catalogCta.href} className={`f-cuidado__action f-cuidado__action--catalog${cover.actions.length === 0 ? ' is-primary' : ''}`}>
                  <span className="f-cuidado__actionicon">
                    <BookOpen aria-hidden="true" />
                  </span>
                  <span className="f-cuidado__actionlabel tp-clamp-2">{cover.catalogCta.label}</span>
                  <ArrowRight className="f-cuidado__actionarrow" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}

          <CoverInfo cover={cover} />

          <footer className="f-cuidado__foot">
            <span className="f-cover-foot-name">{cover.businessName}</span>
            <span>{pageLabel(page.pageNumber, page.totalPages)}</span>
          </footer>
        </div>
      </div>
    </PageFrame>
  );
}

function CuidadoIndex({ finishKey, page }: IndexPageProps) {
  return <IndexPageShell page={page} tokens={getFinish(finishKey)} />;
}

function CuidadoCatalog({ finishKey, page }: CatalogPageProps) {
  return <CatalogPageShell page={page} tokens={getFinish(finishKey)} />;
}

export const cuidadoFinishes = FINISHES;

export const cuidadoFamily: FamilyDefinition = {
  key: 'cuidado',
  name: 'Cuidado',
  universe: 'independent',
  tagline: 'Arco orgânico e ilustração botânica para saúde e bem-estar.',
  description: 'Capa acolhedora com arco, selo de status, registro profissional opcional e botões arredondados.',
  bestFor: 'Psicólogos, nutricionistas, fisioterapeutas, personal trainers e terapeutas.',
  supportsNoMedia: true,
  finishes: summarizeFinishes(FINISHES),
  Cover: CuidadoCover,
  IndexPage: CuidadoIndex,
  CatalogPage: CuidadoCatalog,
};
