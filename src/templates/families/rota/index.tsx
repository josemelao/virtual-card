import { ArrowUpRight, BookOpen } from 'lucide-react';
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
    key: 'laranja',
    name: 'Laranja',
    swatch: ['#F3F1EE', '#EE6A1F', '#22262B'],
    palette: {
      bg: '#F3F1EE',
      bgAlt: '#E7E2DC',
      surface: '#FFFFFF',
      ink: '#22262B',
      inkSoft: '#444A53',
      muted: '#656C76',
      accent: '#EE6A1F',
      accentInk: '#201209',
      accentSoft: '#F6D9C7',
      line: '#D9D4CC',
      highlight: '#22262B',
      highlightInk: '#FFFFFF',
    },
    fonts: { heading: 'Barlow Condensed', body: 'Manrope' },
    headingWeight: 700,
    bodyWeight: 500,
    radius: 12,
    catalogVariant: 'bold',
    decoration: 'diagonal',
  },
  {
    key: 'eletrico',
    name: 'Elétrico',
    swatch: ['#F2F5FB', '#2563EB', '#F97316'],
    palette: {
      bg: '#F2F5FB',
      bgAlt: '#E4EAF5',
      surface: '#FFFFFF',
      ink: '#172033',
      inkSoft: '#3A465C',
      muted: '#626E84',
      accent: '#2563EB',
      accentInk: '#F5F8FF',
      accentSoft: '#D7E3FB',
      line: '#CCD7EA',
      highlight: '#F97316',
      highlightInk: '#2A1206',
    },
    fonts: { heading: 'Barlow Condensed', body: 'Manrope' },
    headingWeight: 700,
    bodyWeight: 500,
    radius: 12,
    catalogVariant: 'bold',
    decoration: 'diagonal',
  },
  {
    key: 'limao',
    name: 'Limão',
    swatch: ['#F4F6EC', '#7BA62F', '#1E2717'],
    palette: {
      bg: '#F4F6EC',
      bgAlt: '#E7EBD8',
      surface: '#FFFFFF',
      ink: '#1E2717',
      inkSoft: '#3F4C35',
      muted: '#65715B',
      accent: '#8FBE3A',
      accentInk: '#172008',
      accentSoft: '#DFEAC8',
      line: '#CFDABF',
      highlight: '#1E2717',
      highlightInk: '#F4F6EC',
    },
    fonts: { heading: 'Barlow Condensed', body: 'Manrope' },
    headingWeight: 700,
    bodyWeight: 500,
    radius: 12,
    catalogVariant: 'bold',
    decoration: 'diagonal',
  },
  {
    key: 'vermelho',
    name: 'Vermelho',
    swatch: ['#FAF3EF', '#DC3B2E', '#22262B'],
    palette: {
      bg: '#FAF3EF',
      bgAlt: '#F0E2DA',
      surface: '#FFFFFF',
      ink: '#2A1B18',
      inkSoft: '#513B35',
      muted: '#7C6861',
      accent: '#CF372B',
      accentInk: '#FFF8F5',
      accentSoft: '#F6D6D0',
      line: '#E6CEC7',
      highlight: '#22262B',
      highlightInk: '#FFFFFF',
    },
    fonts: { heading: 'Barlow Condensed', body: 'Manrope' },
    headingWeight: 700,
    bodyWeight: 500,
    radius: 12,
    catalogVariant: 'bold',
    decoration: 'diagonal',
  },
];

function getFinish(key: string): TemplateFinish {
  return findFinish(FINISHES, key);
}

function RotaCover({ cover, finishKey, page }: CoverProps) {
  const finish = getFinish(finishKey);
  return (
    <PageFrame id="capa" className={`f-page f-rota tp-cat-${finish.catalogVariant}`} style={coverCssVars(finish, cover)} data-density={cover.density} data-page-kind="cover">
      <div className="f-rota__inner">
        <header className="f-rota__top">
          <div className="f-rota__brand">
            {cover.logoSrc ? (
              <span className="f-rota__logoWrap">
                <img src={cover.logoSrc} alt="" data-logo />
              </span>
            ) : (
              <span className="f-rota__topmono">
                <b>{cover.monogram}</b>
              </span>
            )}
            <span className="f-rota__toplabel">Cartão digital</span>
          </div>
          <span className="f-rota__topright" aria-hidden="true">
            Serviços do bairro
          </span>
        </header>

        <div className="f-rota__hero" data-cover-hero>
          <div className="f-rota__figure">
            <div className="f-rota__slash" aria-hidden="true">
            <span>01</span>
            <small>AGORA</small>
          </div>
          <div className="f-rota__stripe" aria-hidden="true" />
          <div className="f-rota__photoBack" aria-hidden="true" />
          <div className="f-rota__photo">
            {cover.coverPhotoSrc ? (
              <img src={cover.coverPhotoSrc} alt="" style={coverPhotoStyle(cover)} data-cover-photo />
            ) : (
              <div className="f-rota__fallback">
                <span>{cover.monogram}</span>
              </div>
            )}
            </div>
          </div>
        </div>

        <div className="f-rota__identity" data-cover-identity>
          {cover.categoryLabel ? (
            <p className="f-rota__category">
              <span aria-hidden="true" />
              {cover.categoryLabel}
            </p>
          ) : null}
          <h1 className="f-rota__name tp-clamp-2">{cover.businessName}</h1>
          {cover.description ? <p className="f-rota__desc tp-desc">{cover.description}</p> : null}
        </div>

        <div className="f-rota__bottom" data-cover-bottom>
          {cover.actions.length > 0 || cover.catalogCta ? (
            <div className="f-rota__actions">
              {cover.actions.map((action, index) => (
                <a
                  key={action.key}
                  href={action.href}
                  className={`f-rota__action${index === 0 && !cover.catalogCta ? ' is-primary' : ''}`}
                >
                  <span className="f-rota__actionicon">
                    <ActionIcon type={action.type} />
                  </span>
                  <span className="f-rota__actionlabel tp-clamp-2">{action.label}</span>
                  <ArrowUpRight className="f-rota__actionarrow" aria-hidden="true" />
                </a>
              ))}
              {cover.catalogCta ? (
                <a href={cover.catalogCta.href} className="f-rota__action is-primary">
                  <span className="f-rota__actionicon">
                    <BookOpen />
                  </span>
                  <span className="f-rota__actionlabel tp-clamp-2">{cover.catalogCta.label}</span>
                  <ArrowUpRight className="f-rota__actionarrow" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}

          <CoverInfo cover={cover} className="f-rota__info" />

          <footer className="f-rota__foot">
            <span className="f-cover-foot-name">{cover.businessName}</span>
            <span>{pageLabel(page.pageNumber, page.totalPages)}</span>
          </footer>
        </div>
      </div>
    </PageFrame>
  );
}

function RotaIndex({ finishKey, page }: IndexPageProps) {
  return <IndexPageShell page={page} tokens={getFinish(finishKey)} />;
}

function RotaCatalog({ finishKey, page }: CatalogPageProps) {
  return <CatalogPageShell page={page} tokens={getFinish(finishKey)} />;
}

export const rotaFamily: FamilyDefinition = {
  key: 'rota',
  name: 'Rota',
  universe: 'services',
  tagline: 'Diagonal, energético e com tipografia de impacto.',
  description: 'Faixas inclinadas, letras condensadas e botões em formato de seta. Dá velocidade e personalidade ao seu serviço.',
  bestFor: 'Oficinas, entregas, manutenção, reformas, serviços rápidos',
  finishes: summarizeFinishes(FINISHES),
  Cover: RotaCover,
  IndexPage: RotaIndex,
  CatalogPage: RotaCatalog,
};

export { FINISHES as rotaFinishes };
