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
import { resolveSignature } from '@/templates/signatures';
import type { CatalogPageProps, CoverProps, FamilyDefinition, IndexPageProps, TemplateFinish } from '@/templates/types';

const FINISHES: TemplateFinish[] = [
  {
    key: 'kraft',
    name: 'Kraft',
    swatch: ['#E8D5B8', '#A64628', '#566747'],
    palette: {
      bg: '#E8D5B8',
      bgAlt: '#DDC6A4',
      surface: '#FBF4E8',
      ink: '#33241A',
      inkSoft: '#564233',
      muted: '#6B5645',
      accent: '#A64628',
      accentInk: '#FFF8EF',
      accentSoft: '#D9C09E',
      line: '#CDB592',
      highlight: '#566747',
      highlightInk: '#F6FAF0',
    },
    fonts: { heading: 'Fraunces', body: 'Manrope' },
    headingWeight: 600,
    bodyWeight: 500,
    radius: 10,
    catalogVariant: 'cards',
    decoration: 'stamp',
  },
  {
    key: 'barro',
    name: 'Barro',
    swatch: ['#DDA78F', '#8E3E2E', '#F4E3D0'],
    palette: {
      bg: '#DDA78F',
      bgAlt: '#D29479',
      surface: '#FCEFE3',
      ink: '#3D2521',
      inkSoft: '#4A2E29',
      muted: '#54362F',
      accent: '#7E3526',
      accentInk: '#FFF8F2',
      accentSoft: '#EBC7B6',
      line: '#D39D87',
      highlight: '#F4E3D0',
      highlightInk: '#3A2617',
    },
    fonts: { heading: 'DM Serif Display', body: 'Plus Jakarta Sans' },
    headingWeight: 400,
    bodyWeight: 500,
    radius: 10,
    catalogVariant: 'cards',
    decoration: 'stamp',
  },
  {
    key: 'linho',
    name: 'Linho',
    swatch: ['#F4EEE2', '#8C5A10', '#47627A'],
    palette: {
      bg: '#F4EEE2',
      bgAlt: '#EAE1D0',
      surface: '#FFFDF8',
      ink: '#29323B',
      inkSoft: '#46505A',
      muted: '#645F56',
      accent: '#8C5A10',
      accentInk: '#FFF8EC',
      accentSoft: '#E6DBC8',
      line: '#DCD1BE',
      highlight: '#47627A',
      highlightInk: '#F6FAFD',
    },
    fonts: { heading: 'Playfair Display', body: 'Manrope' },
    headingWeight: 600,
    bodyWeight: 500,
    radius: 10,
    catalogVariant: 'cards',
    decoration: 'stamp',
  },
  {
    key: 'tinta',
    name: 'Tinta',
    swatch: ['#1F2B25', '#D8B26A', '#92AD92'],
    palette: {
      bg: '#1F2B25',
      bgAlt: '#2A3A32',
      surface: '#26352E',
      ink: '#F2E8D6',
      inkSoft: '#D4C7B0',
      muted: '#A8B3A6',
      accent: '#D8B26A',
      accentInk: '#1F2B25',
      accentSoft: '#2C3C34',
      line: '#3A4A41',
      highlight: '#92AD92',
      highlightInk: '#14201A',
    },
    fonts: { heading: 'Fraunces', body: 'Manrope' },
    headingWeight: 600,
    bodyWeight: 500,
    radius: 10,
    catalogVariant: 'cards',
    decoration: 'stamp',
  },
];

function getFinish(key: string): TemplateFinish {
  return findFinish(FINISHES, key);
}

function AtelieCover({ cover, finishKey, page }: CoverProps) {
  const finish = getFinish(finishKey);
  const totalActions = cover.actions.length + (cover.catalogCta ? 1 : 0);
  const nameSize = cover.businessName.length <= 16 ? 'xl' : cover.businessName.length <= 28 ? 'lg' : 'md';
  const actionGrid = planActionGrid({
    family: 'atelie',
    columns: cover.actionColumns,
    actions: cover.actions,
    hasCatalog: Boolean(cover.catalogCta),
    density: cover.density,
    textScale: cover.densityTextScale,
    bodyFont: finish.fonts.body,
  });
  const signature = resolveSignature('atelie', cover.signature);
  const t = cover.modelTexts;

  return (
    <PageFrame
      id="capa"
      className={`f-page f-atelie tp-cat-${finish.catalogVariant}`}
      style={coverCssVars(finish, cover)}
      data-density={cover.density} data-page-kind="cover"
      data-name-size={nameSize}
    >
      <div className="f-atelie__stitch" aria-hidden="true" />
      <div className="f-atelie__inner">
        <header className="f-atelie__top">
          <div className="f-atelie__sealWrap">
            {cover.logoSrc ? (
              <span className="f-atelie__seal" data-logo-frame>
                <img src={cover.logoSrc} alt="" data-logo />
              </span>
            ) : (
              <span className="f-atelie__seal f-atelie__seal--mono" aria-hidden="true">
                {cover.monogram}
              </span>
            )}
            {t.tag ? <span className="f-atelie__tag">{t.tag}</span> : null}
          </div>
          {signature ? <span className="f-atelie__script">{signature}</span> : null}
        </header>

        <div className="f-atelie__hero" data-cover-hero>
          <div className="f-atelie__tape" aria-hidden="true" />
          <div className="f-atelie__polaroid">
            <div className="f-atelie__photo">
              {cover.coverPhotoSrc ? (
                <img src={cover.coverPhotoSrc} alt="" style={coverPhotoStyle(cover)} data-cover-photo />
              ) : (
                <div className="f-atelie__fallback" aria-hidden="true">
                  <span className="f-atelie__fallbackSeal">{cover.monogram}</span>
                  <span className="f-atelie__fallbackLine">feito à mão</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="f-atelie__identity" data-cover-identity>
          {cover.categoryLabel ? <p className="f-atelie__cat">{cover.categoryLabel}</p> : null}
          <h1 className="f-atelie__name tp-clamp-3">{cover.businessName}</h1>
          {cover.description ? <p className="f-atelie__desc tp-desc">{cover.description}</p> : null}
        </div>

        <div className="f-atelie__bottom" data-cover-bottom>
          {totalActions > 0 ? (
            <div
              className={`f-atelie__actions${actionGrid.singleColumn ? ' f-atelie__actions--single' : ''}`}
              style={{ '--action-label-scale': actionGrid.labelScale } as CSSProperties}
              data-action-two={actionGrid.forcedTwo ? 'true' : undefined}
              data-action-wrap={actionGrid.wrapQuickIndexes.length > 0 ? 'true' : undefined}
            >
              {cover.actions.map((action, index) => (
                <a key={action.key} href={action.href} className={`f-atelie__action${index === 0 ? ' is-primary' : ''}${actionGrid.wideQuickIndexes.includes(index) ? ' f-atelie__action--wide' : ''}`}>
                  <span className="f-atelie__actionicon">
                    <ActionIcon type={action.type} />
                  </span>
                  <span className="f-atelie__actionlabel tp-clamp-2">{action.label}</span>
                  <ArrowUpRight className="f-atelie__actionarrow" aria-hidden="true" />
                </a>
              ))}
              {cover.catalogCta ? (
                <a
                  href={cover.catalogCta.href}
                  className={`f-atelie__action f-atelie__action--catalogWide${cover.actions.length === 0 ? ' is-primary' : ''}`}
                >
                  <span className="f-atelie__actionicon">
                    <BookOpen aria-hidden="true" />
                  </span>
                  <span className="f-atelie__actionlabel tp-clamp-2">{cover.catalogCta.label}</span>
                  <ArrowRight className="f-atelie__actionarrow" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}

          <CoverInfo cover={cover} />

          <footer className="f-atelie__foot">
            <span className="f-cover-foot-name">{cover.businessName}</span>
            <span>{pageLabel(page.pageNumber, page.totalPages)}</span>
          </footer>
        </div>
      </div>
    </PageFrame>
  );
}

function AtelieIndex({ finishKey, page }: IndexPageProps) {
  return <IndexPageShell page={page} tokens={getFinish(finishKey)} />;
}

function AtelieCatalog({ finishKey, page }: CatalogPageProps) {
  return <CatalogPageShell page={page} tokens={getFinish(finishKey)} />;
}

export const atelieFinishes = FINISHES;

export const atelieFamily: FamilyDefinition = {
  key: 'atelie',
  name: 'Ateliê',
  universe: 'independent',
  tagline: 'Papel costurado, selo redondo e foto em polaroid.',
  description: 'Capa artesanal com moldura pontilhada, selo, frase manuscrita e botões com borda tracejada.',
  bestFor: 'Artesãos, costureiras, ceramistas, brechós, doceiras e encomendas.',
  supportsNoMedia: true,
  finishes: summarizeFinishes(FINISHES),
  Cover: AtelieCover,
  IndexPage: AtelieIndex,
  CatalogPage: AtelieCatalog,
};
