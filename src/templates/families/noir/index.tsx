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
    key: 'onyx',
    name: 'Onyx',
    swatch: ['#141210', '#D6B06A', '#2D251B'],
    palette: {
      bg: '#141210',
      bgAlt: '#1F1B18',
      surface: '#211D19',
      ink: '#F6EEE2',
      inkSoft: '#D9CCBC',
      muted: '#A39585',
      accent: '#D6B06A',
      accentInk: '#1A1510',
      accentSoft: '#2D251B',
      line: '#3B3329',
      highlight: '#D6B06A',
      highlightInk: '#1A1510',
    },
    fonts: { heading: 'Playfair Display', body: 'Manrope' },
    headingWeight: 500,
    bodyWeight: 500,
    radius: 16,
    catalogVariant: 'linen',
    decoration: 'oval',
  },
  {
    key: 'bordeaux',
    name: 'Bordeaux',
    swatch: ['#241315', '#E3B58A', '#45262A'],
    palette: {
      bg: '#241315',
      bgAlt: '#341A1E',
      surface: '#2C171A',
      ink: '#FBECE6',
      inkSoft: '#E6CBC4',
      muted: '#BA9790',
      accent: '#E3B58A',
      accentInk: '#2A1417',
      accentSoft: '#45262A',
      line: '#5A3539',
      highlight: '#E3B58A',
      highlightInk: '#2A1417',
    },
    fonts: { heading: 'Playfair Display', body: 'Sora' },
    headingWeight: 500,
    bodyWeight: 400,
    style: { '--body-text-adjust': 0.94 },
    radius: 20,
    catalogVariant: 'linen',
    decoration: 'oval',
  },
  {
    key: 'esmeralda',
    name: 'Esmeralda',
    swatch: ['#0F1F1A', '#D8B877', '#223C32'],
    palette: {
      bg: '#0F1F1A',
      bgAlt: '#172E26',
      surface: '#162A23',
      ink: '#F2EEE4',
      inkSoft: '#CAD8CE',
      muted: '#93A99D',
      accent: '#D8B877',
      accentInk: '#12201B',
      accentSoft: '#223C32',
      line: '#2F4A3F',
      highlight: '#D8B877',
      highlightInk: '#12201B',
    },
    fonts: { heading: 'Playfair Display', body: 'Manrope' },
    headingWeight: 500,
    bodyWeight: 500,
    radius: 16,
    catalogVariant: 'linen',
    decoration: 'oval',
  },
  {
    key: 'meia-noite',
    name: 'Meia-noite',
    swatch: ['#101726', '#B8C7E8', '#212E48'],
    palette: {
      bg: '#101726',
      bgAlt: '#182238',
      surface: '#162033',
      ink: '#EEF2FA',
      inkSoft: '#C4CFE3',
      muted: '#8E9BB5',
      accent: '#B8C7E8',
      accentInk: '#101726',
      accentSoft: '#212E48',
      line: '#2C3A55',
      highlight: '#E6C27A',
      highlightInk: '#1A1510',
    },
    fonts: { heading: 'Fraunces', body: 'Sora' },
    headingWeight: 500,
    bodyWeight: 400,
    style: { '--body-text-adjust': 0.94 },
    radius: 12,
    catalogVariant: 'cards',
    decoration: 'oval',
  },
];

function getFinish(key: string): TemplateFinish {
  return findFinish(FINISHES, key);
}

function NoirCover({ cover, finishKey, page }: CoverProps) {
  const finish = getFinish(finishKey);
  return (
    <PageFrame id="capa" className={`f-page f-noir tp-cat-${finish.catalogVariant}`} style={coverCssVars(finish, cover)} data-density={cover.density} data-page-kind="cover">
      <div className="f-noir__frame" aria-hidden="true" />
      <div className="f-noir__glow" aria-hidden="true" />
      <div className="f-noir__inner">
        <header className="f-noir__top">
          {cover.logoSrc ? (
            <img className="f-noir__logo" src={cover.logoSrc} alt="" data-logo />
          ) : (
            <span className="f-noir__topmono">{cover.monogram}</span>
          )}
          <span className="f-noir__toplabel">Cartão digital</span>
        </header>

        <div className="f-noir__hero" data-cover-hero>
          <div className="f-noir__figure">
            <div className="f-noir__ring" aria-hidden="true" />
            <div className="f-noir__oval">
            {cover.coverPhotoSrc ? (
              <img className="f-noir__img" src={cover.coverPhotoSrc} alt="" style={coverPhotoStyle(cover)} data-cover-photo />
            ) : (
              <div className="f-noir__fallback">
                <span>{cover.monogram}</span>
              </div>
            )}
            </div>
          </div>
        </div>

        <div className="f-noir__identity" data-cover-identity>
          {cover.categoryLabel ? <p className="f-noir__category">{cover.categoryLabel}</p> : null}
          <h1 className="f-noir__name tp-clamp-2">{cover.businessName}</h1>
          <div className="f-noir__ornament" aria-hidden="true">
            <i />
            <b>◆</b>
            <i />
          </div>
          {cover.description ? <p className="f-noir__desc tp-desc">{cover.description}</p> : null}
        </div>

        <div className="f-noir__bottom" data-cover-bottom>
          {cover.actions.length > 0 || cover.catalogCta ? (
            <div className="f-noir__actions">
              {cover.actions.map((action, index) => (
                <a
                  key={action.key}
                  href={action.href}
                  className={`f-noir__action${index === 0 && !cover.catalogCta ? ' is-primary' : ''}`}
                >
                  <span className="f-noir__actionicon">
                    <ActionIcon type={action.type} />
                  </span>
                  <span className="f-noir__actionlabel tp-clamp-2">{action.label}</span>
                </a>
              ))}
              {cover.catalogCta ? (
                <a href={cover.catalogCta.href} className="f-noir__action f-noir__action--wide is-primary">
                  <span className="f-noir__actionicon">
                    <BookOpen />
                  </span>
                  <span className="f-noir__actionlabel tp-clamp-2">{cover.catalogCta.label}</span>
                  <ArrowRight className="f-noir__actionarrow" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}

          <CoverInfo cover={cover} className="f-noir__info" />

          <footer className="f-noir__foot">
            <span className="f-cover-foot-name">{cover.businessName}</span>
            <span className="f-noir__footmark" aria-hidden="true">
              <ArrowUpRight />
            </span>
            <span>{pageLabel(page.pageNumber, page.totalPages)}</span>
          </footer>
        </div>
      </div>
    </PageFrame>
  );
}

function NoirIndex({ finishKey, page }: IndexPageProps) {
  return <IndexPageShell page={page} tokens={getFinish(finishKey)} />;
}

function NoirCatalog({ finishKey, page }: CatalogPageProps) {
  return <CatalogPageShell page={page} tokens={getFinish(finishKey)} />;
}

export const noirFamily: FamilyDefinition = {
  key: 'noir',
  name: 'Noir',
  universe: 'beauty',
  tagline: 'Escuro, sofisticado e com brilho dourado.',
  description: 'Fundo profundo, moldura fina e foto em oval. Para quem quer um cartão com cara de boutique e atendimento exclusivo.',
  bestFor: 'Estética avançada, cílios, sobrancelhas, barbearia premium',
  finishes: summarizeFinishes(FINISHES),
  Cover: NoirCover,
  IndexPage: NoirIndex,
  CatalogPage: NoirCatalog,
};

export { FINISHES as noirFinishes };
