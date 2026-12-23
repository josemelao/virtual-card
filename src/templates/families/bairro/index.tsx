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
    key: 'amarelo',
    name: 'Amarelo',
    swatch: ['#FFD447', '#1F1B14', '#FFF8E3'],
    palette: {
      bg: '#FFD447',
      bgAlt: '#F3C02D',
      surface: '#FFF8E3',
      ink: '#1F1B14',
      inkSoft: '#3D3423',
      muted: '#5F4E1A',
      accent: '#1F1B14',
      accentInk: '#FFD447',
      accentSoft: '#FFE89A',
      line: '#1F1B14',
      highlight: '#FFF8E3',
      highlightInk: '#1F1B14',
    },
    fonts: { heading: 'Baloo 2', body: 'Manrope' },
    headingWeight: 700,
    bodyWeight: 600,
    radius: 26,
    catalogVariant: 'cards',
    decoration: 'hard-shadow',
  },
  {
    key: 'laranja',
    name: 'Laranja',
    swatch: ['#FF8A3D', '#241A12', '#FFF3E4'],
    palette: {
      bg: '#FF8A3D',
      bgAlt: '#F27A2C',
      surface: '#FFF3E4',
      ink: '#241A12',
      inkSoft: '#463322',
      muted: '#5A3318',
      accent: '#241A12',
      accentInk: '#FF8A3D',
      accentSoft: '#FFC7A1',
      line: '#241A12',
      highlight: '#FFF3E4',
      highlightInk: '#241A12',
    },
    fonts: { heading: 'Baloo 2', body: 'Manrope' },
    headingWeight: 700,
    bodyWeight: 600,
    radius: 26,
    catalogVariant: 'cards',
    decoration: 'hard-shadow',
  },
  {
    key: 'azul',
    name: 'Azul',
    swatch: ['#4D8DFF', '#0E1B3A', '#EEF4FF'],
    palette: {
      bg: '#4D8DFF',
      bgAlt: '#3E7DF0',
      surface: '#EEF4FF',
      ink: '#0E1B3A',
      inkSoft: '#1D273C',
      muted: '#17254C',
      accent: '#0E1B3A',
      accentInk: '#4D8DFF',
      accentSoft: '#B8D4FF',
      line: '#0E1B3A',
      highlight: '#EEF4FF',
      highlightInk: '#0E1B3A',
    },
    fonts: { heading: 'Baloo 2', body: 'Manrope' },
    headingWeight: 700,
    bodyWeight: 600,
    radius: 26,
    catalogVariant: 'cards',
    decoration: 'hard-shadow',
  },
  {
    key: 'rosa',
    name: 'Rosa',
    swatch: ['#FF85AE', '#33101E', '#FFF0F5'],
    palette: {
      bg: '#FF85AE',
      bgAlt: '#F2729D',
      surface: '#FFF0F5',
      ink: '#33101E',
      inkSoft: '#572C3C',
      muted: '#70223F',
      accent: '#33101E',
      accentInk: '#FF85AE',
      accentSoft: '#FFC2D5',
      line: '#33101E',
      highlight: '#FFF0F5',
      highlightInk: '#33101E',
    },
    fonts: { heading: 'Baloo 2', body: 'Manrope' },
    headingWeight: 700,
    bodyWeight: 600,
    radius: 26,
    catalogVariant: 'cards',
    decoration: 'hard-shadow',
  },
];

function getFinish(key: string): TemplateFinish {
  return findFinish(FINISHES, key);
}

function BairroCover({ cover, finishKey, page }: CoverProps) {
  const finish = getFinish(finishKey);
  return (
    <PageFrame id="capa" className={`f-page f-bairro tp-cat-${finish.catalogVariant}`} style={coverCssVars(finish, cover)} data-density={cover.density} data-page-kind="cover">
      <div className="f-bairro__ring" aria-hidden="true" />
      <div className="f-bairro__dots" aria-hidden="true" />

      <div className="f-bairro__inner">
        <header className="f-bairro__top">
          <div className="f-bairro__brand">
            {cover.logoSrc ? (
              <span className="f-bairro__logoWrap" data-logo-frame>
                <img src={cover.logoSrc} alt="" data-logo />
              </span>
            ) : (
              <span className="f-bairro__topmono">{cover.monogram}</span>
            )}
            <span className="f-bairro__toplabel">Cartão digital</span>
          </div>
          <span className="f-bairro__sticker" aria-hidden="true">
            <b>DO</b>
            <span>BAIRRO</span>
          </span>
        </header>

        <div className="f-bairro__hero" data-cover-hero>
          <div className="f-bairro__figure">
            <div className="f-bairro__photoShadow" aria-hidden="true" />
            <div className="f-bairro__photo">
            {cover.coverPhotoSrc ? (
              <img src={cover.coverPhotoSrc} alt="" style={coverPhotoStyle(cover)} data-cover-photo />
            ) : (
              <div className="f-bairro__fallback">
                <span>{cover.monogram}</span>
              </div>
            )}
            </div>
          </div>
        </div>

        <div className="f-bairro__identity" data-cover-identity>
          {cover.categoryLabel ? <p className="f-bairro__category">{cover.categoryLabel}</p> : null}
          <h1 className="f-bairro__name tp-clamp-2">{cover.businessName}</h1>
          {cover.description ? <p className="f-bairro__desc tp-desc">{cover.description}</p> : null}
        </div>

        <div className="f-bairro__bottom" data-cover-bottom>
          {cover.actions.length > 0 || cover.catalogCta ? (
            <div className="f-bairro__actions">
              {cover.actions.map((action, index) => (
                <a
                  key={action.key}
                  href={action.href}
                  className={`f-bairro__action${index === 0 && !cover.catalogCta ? ' is-primary' : ''}`}
                >
                  <span className="f-bairro__actionicon">
                    <ActionIcon type={action.type} />
                  </span>
                  <span className="f-bairro__actionlabel tp-clamp-2">{action.label}</span>
                  <ArrowUpRight className="f-bairro__actionarrow" aria-hidden="true" />
                </a>
              ))}
              {cover.catalogCta ? (
                <a href={cover.catalogCta.href} className="f-bairro__action is-primary">
                  <span className="f-bairro__actionicon">
                    <BookOpen />
                  </span>
                  <span className="f-bairro__actionlabel tp-clamp-2">{cover.catalogCta.label}</span>
                  <ArrowRight className="f-bairro__actionarrow" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}

          <CoverInfo cover={cover} className="f-bairro__info" />

          <footer className="f-bairro__foot">
            <span className="f-cover-foot-name">{cover.businessName}</span>
            <span>{pageLabel(page.pageNumber, page.totalPages)}</span>
          </footer>
        </div>
      </div>
    </PageFrame>
  );
}

function BairroIndex({ finishKey, page }: IndexPageProps) {
  return <IndexPageShell page={page} tokens={getFinish(finishKey)} />;
}

function BairroCatalog({ finishKey, page }: CatalogPageProps) {
  return <CatalogPageShell page={page} tokens={getFinish(finishKey)} />;
}

export const bairroFamily: FamilyDefinition = {
  key: 'bairro',
  name: 'Bairro',
  universe: 'services',
  tagline: 'Colorido, popular e com aquele astral de comércio local.',
  description: 'Cores vivas, formas gordinhas e etiquetas de esquina. É o cartão que parece conversar com o freguês pelo nome.',
  bestFor: 'Serviços locais, pet shop, salão popular, lanchonete de bairro',
  finishes: summarizeFinishes(FINISHES),
  Cover: BairroCover,
  IndexPage: BairroIndex,
  CatalogPage: BairroCatalog,
};

export { FINISHES as bairroFinishes };
