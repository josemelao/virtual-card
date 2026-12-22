import { ArrowRight, ArrowUpRight, BookOpen } from 'lucide-react';
import { finishCssVars, findFinish, summarizeFinishes } from '@/templates/finish';
import { coverPhotoStyle } from '@/templates/text-scale';
import { ActionIcon } from '@/templates/shared/action-icon';
import { CatalogPageShell } from '@/templates/shared/catalog-shell';
import { CoverInfo, pageLabel } from '@/templates/shared/cover-parts';
import { IndexPageShell } from '@/templates/shared/index-shell';
import { PageFrame } from '@/templates/shared/page-frame';
import type { CatalogPageProps, CoverProps, FamilyDefinition, IndexPageProps, TemplateFinish } from '@/templates/types';

const FINISHES: TemplateFinish[] = [
  {
    key: 'galeria',
    name: 'Galeria',
    swatch: ['#F6F3EC', '#1D3FBF', '#E0A458'],
    palette: {
      bg: '#F6F3EC',
      bgAlt: '#ECE6D9',
      surface: '#FFFDF9',
      ink: '#15130F',
      inkSoft: '#3E3A33',
      muted: '#6C665C',
      accent: '#1D3FBF',
      accentInk: '#FFFFFF',
      accentSoft: '#E3E5F5',
      line: '#DDD4C4',
      highlight: '#E0A458',
      highlightInk: '#2A1C07',
    },
    fonts: { heading: 'Fraunces', body: 'Manrope' },
    headingWeight: 600,
    bodyWeight: 500,
    radius: 16,
    catalogVariant: 'linen',
    decoration: 'collage',
  },
  {
    key: 'carvao',
    name: 'Carvão',
    swatch: ['#17161A', '#FF6B4A', '#E9C46A'],
    palette: {
      bg: '#17161A',
      bgAlt: '#222027',
      surface: '#201F24',
      ink: '#F4EFE6',
      inkSoft: '#D0C8BD',
      muted: '#A7A0A0',
      accent: '#FF6B4A',
      accentInk: '#17161A',
      accentSoft: '#2A2830',
      line: '#34313A',
      highlight: '#E9C46A',
      highlightInk: '#1F1708',
    },
    fonts: { heading: 'Fraunces', body: 'Manrope' },
    headingWeight: 600,
    bodyWeight: 500,
    radius: 16,
    catalogVariant: 'linen',
    decoration: 'collage',
  },
  {
    key: 'salvia',
    name: 'Sálvia',
    swatch: ['#DEE6D7', '#B95536', '#E8C46B'],
    palette: {
      bg: '#DEE6D7',
      bgAlt: '#CDD8C3',
      surface: '#F4F6F0',
      ink: '#1C2E26',
      inkSoft: '#34483D',
      muted: '#53685B',
      accent: '#A34A2E',
      accentInk: '#FFF7EE',
      accentSoft: '#C9D7BF',
      line: '#BFCDB5',
      highlight: '#E8C46B',
      highlightInk: '#2A1D05',
    },
    fonts: { heading: 'DM Serif Display', body: 'Plus Jakarta Sans' },
    headingWeight: 400,
    bodyWeight: 500,
    radius: 16,
    catalogVariant: 'linen',
    decoration: 'collage',
  },
  {
    key: 'areia',
    name: 'Areia',
    swatch: ['#EFE6D8', '#5F7040', '#A34F2E'],
    palette: {
      bg: '#EFE6D8',
      bgAlt: '#E3D6C2',
      surface: '#FCF7EF',
      ink: '#2F261E',
      inkSoft: '#4A3E33',
      muted: '#6E6254',
      accent: '#5F7040',
      accentInk: '#FFFFFF',
      accentSoft: '#E2D5C1',
      line: '#D4C5AE',
      highlight: '#A34F2E',
      highlightInk: '#FFF9F2',
    },
    fonts: { heading: 'Playfair Display', body: 'Manrope' },
    headingWeight: 600,
    bodyWeight: 500,
    radius: 16,
    catalogVariant: 'linen',
    decoration: 'collage',
  },
];

function getFinish(key: string): TemplateFinish {
  return findFinish(FINISHES, key);
}

function EstudioCover({ cover, finishKey, page }: CoverProps) {
  const finish = getFinish(finishKey);
  const totalActions = cover.actions.length + (cover.catalogCta ? 1 : 0);
  const dense = totalActions >= 5 || cover.businessName.length > 28 || cover.description.length > 80;
  const nameSize = cover.businessName.length <= 16 ? 'xl' : cover.businessName.length <= 28 ? 'lg' : 'md';
  const t = cover.modelTexts;

  return (
    <PageFrame
      id="capa"
      className={`f-page f-estudio tp-cat-${finish.catalogVariant}`}
      style={finishCssVars(finish)}
      data-page-kind="cover"
      data-density={dense ? 'dense' : 'normal'}
      data-name-size={nameSize}
    >
      <div className="f-estudio__inner">
        <header className="f-estudio__top">
          <div className="f-estudio__brand">
            {cover.logoSrc ? (
              <span className="f-estudio__logo" data-logo-frame>
                <img src={cover.logoSrc} alt="" data-logo />
              </span>
            ) : (
              <span className="f-estudio__logo f-estudio__logo--mono" aria-hidden="true">
                {cover.monogram}
              </span>
            )}
            {t.kicker ? <span className="f-estudio__kicker">{t.kicker}</span> : null}
          </div>
          <span className="f-estudio__topMark" aria-hidden="true">—</span>
        </header>

        <div className="f-estudio__hero" data-cover-hero>
          <div className="f-estudio__collage">
            <span className="f-estudio__block f-estudio__block--accent" aria-hidden="true" />
            <span className="f-estudio__block f-estudio__block--highlight" aria-hidden="true" />
            <span className="f-estudio__frame" aria-hidden="true" />
            <div className="f-estudio__photo">
              {cover.coverPhotoSrc ? (
                <img src={cover.coverPhotoSrc} alt="" style={coverPhotoStyle(cover)} data-cover-photo />
              ) : (
                <div className="f-estudio__fallback" aria-hidden="true">
                  <span className="f-estudio__fallbackMono">{cover.monogram}</span>
                  <span className="f-estudio__fallbackRing" />
                </div>
              )}
            </div>
            {t.tag ? <span className="f-estudio__tag">{t.tag}</span> : null}
          </div>
        </div>

        <div className="f-estudio__identity" data-cover-identity>
          {cover.categoryLabel ? <p className="f-estudio__cat">{cover.categoryLabel}</p> : null}
          <h1 className="f-estudio__name tp-clamp-3">{cover.businessName}</h1>
          {cover.description ? <p className="f-estudio__desc tp-desc">{cover.description}</p> : null}
        </div>

        <div className="f-estudio__bottom" data-cover-bottom>
          {totalActions > 0 ? (
            <div className="f-estudio__actions">
              {cover.actions.map((action, index) => (
                <a key={action.key} href={action.href} className={`f-estudio__action${index === 0 ? ' is-primary' : ''}`}>
                  <span className="f-estudio__actionicon">
                    <ActionIcon type={action.type} />
                  </span>
                  <span className="f-estudio__actionlabel tp-clamp-2">{action.label}</span>
                  <ArrowUpRight className="f-estudio__actionarrow" aria-hidden="true" />
                </a>
              ))}
              {cover.catalogCta ? (
                <a href={cover.catalogCta.href} className={`f-estudio__action${cover.actions.length === 0 ? ' is-primary' : ''}`}>
                  <span className="f-estudio__actionicon">
                    <BookOpen aria-hidden="true" />
                  </span>
                  <span className="f-estudio__actionlabel tp-clamp-2">{cover.catalogCta.label}</span>
                  <ArrowRight className="f-estudio__actionarrow" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}

          <CoverInfo cover={cover} />

          <footer className="f-estudio__foot">
            <span className="tp-clamp-1">{cover.businessName}</span>
            <span>{pageLabel(page.pageNumber, page.totalPages)}</span>
          </footer>
        </div>
      </div>
    </PageFrame>
  );
}

function EstudioIndex({ finishKey, page }: IndexPageProps) {
  return <IndexPageShell page={page} tokens={getFinish(finishKey)} />;
}

function EstudioCatalog({ finishKey, page }: CatalogPageProps) {
  return <CatalogPageShell page={page} tokens={getFinish(finishKey)} />;
}

export const estudioFinishes = FINISHES;

export const estudioFamily: FamilyDefinition = {
  key: 'estudio',
  name: 'Estúdio',
  universe: 'digital',
  tagline: 'Colagem editorial com moldura e etiqueta.',
  description: 'Capa de portfólio com blocos de cor, moldura deslocada e etiqueta sobre a imagem. Sem foto, vira um carimbo gráfico.',
  bestFor: 'Designers, fotógrafos, ilustradores, arquitetos e portfólios criativos.',
  supportsNoMedia: true,
  finishes: summarizeFinishes(FINISHES),
  Cover: EstudioCover,
  IndexPage: EstudioIndex,
  CatalogPage: EstudioCatalog,
};
