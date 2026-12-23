import { ArrowRight, ArrowUpRight, BookOpen, Crosshair } from 'lucide-react';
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
    key: 'petroleo',
    name: 'Petróleo',
    swatch: ['#F0F5F4', '#0E4F55', '#EDB24C'],
    palette: {
      bg: '#F0F5F4',
      bgAlt: '#E2ECEA',
      surface: '#FBFDFD',
      ink: '#10282A',
      inkSoft: '#334B4D',
      muted: '#587172',
      accent: '#0E4F55',
      accentInk: '#F2FCFB',
      accentSoft: '#CFE3E1',
      line: '#C0D4D1',
      highlight: '#EDB24C',
      highlightInk: '#2B1D05',
    },
    fonts: { heading: 'Sora', body: 'Manrope' },
    headingWeight: 700,
    bodyWeight: 500,
    radius: 8,
    catalogVariant: 'bold',
    decoration: 'blueprint',
  },
  {
    key: 'aco',
    name: 'Aço',
    swatch: ['#F1F4F7', '#2E4B70', '#E5A13C'],
    palette: {
      bg: '#F1F4F7',
      bgAlt: '#E4EAF0',
      surface: '#FCFDFE',
      ink: '#172230',
      inkSoft: '#38485C',
      muted: '#5D6E82',
      accent: '#2E4B70',
      accentInk: '#F5F9FF',
      accentSoft: '#D5E0EC',
      line: '#C6D3E1',
      highlight: '#E5A13C',
      highlightInk: '#2A1B06',
    },
    fonts: { heading: 'Sora', body: 'Manrope' },
    headingWeight: 700,
    bodyWeight: 500,
    radius: 8,
    catalogVariant: 'bold',
    decoration: 'blueprint',
  },
  {
    key: 'cobre',
    name: 'Cobre',
    swatch: ['#F7F1EA', '#A24E2A', '#2F5D62'],
    palette: {
      bg: '#F7F1EA',
      bgAlt: '#EEE4D9',
      surface: '#FFFCF8',
      ink: '#2A1F19',
      inkSoft: '#4D3D33',
      muted: '#7A675B',
      accent: '#A24E2A',
      accentInk: '#FFF8F3',
      accentSoft: '#F0DACB',
      line: '#E2D0BF',
      highlight: '#2F5D62',
      highlightInk: '#F1F7F5',
    },
    fonts: { heading: 'Sora', body: 'Manrope' },
    headingWeight: 700,
    bodyWeight: 500,
    radius: 8,
    catalogVariant: 'bold',
    decoration: 'blueprint',
  },
  {
    key: 'musgo',
    name: 'Musgo',
    swatch: ['#F1F4EB', '#40602F', '#E3A64A'],
    palette: {
      bg: '#F1F4EB',
      bgAlt: '#E5EBDB',
      surface: '#FBFDF7',
      ink: '#1D2916',
      inkSoft: '#3C4C33',
      muted: '#617158',
      accent: '#40602F',
      accentInk: '#F6FBEF',
      accentSoft: '#D9E5CC',
      line: '#C9D7BA',
      highlight: '#E3A64A',
      highlightInk: '#2A1B06',
    },
    fonts: { heading: 'Sora', body: 'Manrope' },
    headingWeight: 700,
    bodyWeight: 500,
    radius: 8,
    catalogVariant: 'bold',
    decoration: 'blueprint',
  },
];

function getFinish(key: string): TemplateFinish {
  return findFinish(FINISHES, key);
}

function TecnicoCover({ cover, finishKey, page }: CoverProps) {
  const finish = getFinish(finishKey);
  return (
    <PageFrame id="capa" className={`f-page f-tecnico tp-cat-${finish.catalogVariant}`} style={coverCssVars(finish, cover)} data-density={cover.density} data-page-kind="cover">
      <div className="f-tecnico__inner">
        <header className="f-tecnico__top">
          <div className="f-tecnico__brand">
            {cover.logoSrc ? (
              <span className="f-tecnico__logoWrap" data-logo-frame>
                <img src={cover.logoSrc} alt="" data-logo />
              </span>
            ) : (
              <span className="f-tecnico__topmono">{cover.monogram}</span>
            )}
            <span className="f-tecnico__toplabel">Cartão técnico</span>
          </div>
          <span className="f-tecnico__meta">
            Ficha nº 01 <Crosshair aria-hidden="true" />
          </span>
        </header>

        <div className="f-tecnico__hero" data-cover-hero>
          <i className="f-tecnico__corner f-tecnico__corner--tl" aria-hidden="true" />
          <i className="f-tecnico__corner f-tecnico__corner--tr" aria-hidden="true" />
          <i className="f-tecnico__corner f-tecnico__corner--bl" aria-hidden="true" />
          <i className="f-tecnico__corner f-tecnico__corner--br" aria-hidden="true" />
          <div className="f-tecnico__photoFrame">
            {cover.coverPhotoSrc ? (
              <img className="f-tecnico__img" src={cover.coverPhotoSrc} alt="" style={coverPhotoStyle(cover)} data-cover-photo />
            ) : (
              <div className="f-tecnico__fallback">
                <span>{cover.monogram}</span>
                <Crosshair aria-hidden="true" />
              </div>
            )}
          </div>
          <span className="f-tecnico__heroChip">
            {cover.categoryLabel ? `— ${cover.categoryLabel}` : '— Cartão digital'}
          </span>
        </div>

        <div className="f-tecnico__identity" data-cover-identity>
          {cover.categoryLabel ? (
            <p className="f-tecnico__category">
              <span className="f-tecnico__catnum" aria-hidden="true">
                01
              </span>
              {cover.categoryLabel}
            </p>
          ) : null}
          <h1 className="f-tecnico__name tp-clamp-2">{cover.businessName}</h1>
          {cover.description ? <p className="f-tecnico__desc tp-desc">{cover.description}</p> : null}
        </div>

        <div className="f-tecnico__bottom" data-cover-bottom>
          {cover.actions.length > 0 || cover.catalogCta ? (
            <div className="f-tecnico__actions">
              {cover.actions.map((action, index) => (
                <a
                  key={action.key}
                  href={action.href}
                  className={`f-tecnico__action${index === 0 && !cover.catalogCta ? ' is-primary' : ''}`}
                >
                  <span className="f-tecnico__actionicon">
                    <ActionIcon type={action.type} />
                  </span>
                  <span className="f-tecnico__actionlabel tp-clamp-2">{action.label}</span>
                  <ArrowUpRight className="f-tecnico__actionarrow" aria-hidden="true" />
                </a>
              ))}
              {cover.catalogCta ? (
                <a href={cover.catalogCta.href} className="f-tecnico__action is-primary">
                  <span className="f-tecnico__actionicon">
                    <BookOpen />
                  </span>
                  <span className="f-tecnico__actionlabel tp-clamp-2">{cover.catalogCta.label}</span>
                  <ArrowRight className="f-tecnico__actionarrow" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}

          <CoverInfo cover={cover} className="f-tecnico__info" />

          <footer className="f-tecnico__foot">
            <span className="f-cover-foot-name">{cover.businessName}</span>
            <span>{pageLabel(page.pageNumber, page.totalPages)}</span>
          </footer>
        </div>
      </div>
    </PageFrame>
  );
}

function TecnicoIndex({ finishKey, page }: IndexPageProps) {
  return <IndexPageShell page={page} tokens={getFinish(finishKey)} />;
}

function TecnicoCatalog({ finishKey, page }: CatalogPageProps) {
  return <CatalogPageShell page={page} tokens={getFinish(finishKey)} />;
}

export const tecnicoFamily: FamilyDefinition = {
  key: 'tecnico',
  name: 'Técnico',
  universe: 'services',
  tagline: 'Preciso, em grade e com cara de ficha técnica.',
  description: 'Fundo quadriculado, molduras de canto e tipografia reta. Organizado como uma boa oficina: cada coisa no seu lugar.',
  bestFor: 'Assistência técnica, energia solar, reformas, manutenção, consultorias',
  finishes: summarizeFinishes(FINISHES),
  Cover: TecnicoCover,
  IndexPage: TecnicoIndex,
  CatalogPage: TecnicoCatalog,
};

export { FINISHES as tecnicoFinishes };
