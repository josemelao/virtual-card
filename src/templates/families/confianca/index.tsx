import { ArrowRight, ArrowUpRight, BookOpen, ShieldCheck } from 'lucide-react';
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
    key: 'marinheiro',
    name: 'Marinheiro',
    swatch: ['#F4F7FB', '#173B6E', '#F2B84B'],
    palette: {
      bg: '#F4F7FB',
      bgAlt: '#E6EEF8',
      surface: '#FFFFFF',
      ink: '#14233A',
      inkSoft: '#3A4D69',
      muted: '#5F7086',
      accent: '#173B6E',
      accentInk: '#F7FAFF',
      accentSoft: '#DCE7F5',
      line: '#D1DDEB',
      highlight: '#F2B84B',
      highlightInk: '#2A1D05',
    },
    fonts: { heading: 'Manrope', body: 'Manrope' },
    headingWeight: 800,
    bodyWeight: 500,
    radius: 20,
    catalogVariant: 'bold',
    decoration: 'band',
  },
  {
    key: 'ardosia',
    name: 'Ardósia',
    swatch: ['#F2F5F5', '#1F5F6B', '#F2A65A'],
    palette: {
      bg: '#F2F5F5',
      bgAlt: '#E2EAEA',
      surface: '#FFFFFF',
      ink: '#17282C',
      inkSoft: '#384F54',
      muted: '#5C7175',
      accent: '#1F5F6B',
      accentInk: '#F4FCFD',
      accentSoft: '#D3E3E5',
      line: '#CBDADB',
      highlight: '#F2A65A',
      highlightInk: '#2A1806',
    },
    fonts: { heading: 'Manrope', body: 'Sora' },
    headingWeight: 800,
    bodyWeight: 400,
    style: { '--body-text-adjust': 0.94 },
    radius: 16,
    catalogVariant: 'bold',
    decoration: 'band',
  },
  {
    key: 'verde',
    name: 'Verde',
    swatch: ['#F3F7F1', '#236448', '#F2B84B'],
    palette: {
      bg: '#F3F7F1',
      bgAlt: '#E5EFE2',
      surface: '#FFFFFF',
      ink: '#16291F',
      inkSoft: '#365245',
      muted: '#5B7467',
      accent: '#236448',
      accentInk: '#F5FFF9',
      accentSoft: '#D4E6DB',
      line: '#C9DCCE',
      highlight: '#F2B84B',
      highlightInk: '#2A1D05',
    },
    fonts: { heading: 'Manrope', body: 'Manrope' },
    headingWeight: 800,
    bodyWeight: 500,
    radius: 20,
    catalogVariant: 'bold',
    decoration: 'band',
  },
  {
    key: 'tijolo',
    name: 'Tijolo',
    swatch: ['#FBF5F0', '#A63D2E', '#E8A23C'],
    palette: {
      bg: '#FBF5F0',
      bgAlt: '#F3E7DD',
      surface: '#FFFFFF',
      ink: '#2E1C17',
      inkSoft: '#563B33',
      muted: '#85695F',
      accent: '#A63D2E',
      accentInk: '#FFF8F4',
      accentSoft: '#F2DAD2',
      line: '#E8D3C8',
      highlight: '#E8A23C',
      highlightInk: '#2A1806',
    },
    fonts: { heading: 'Manrope', body: 'Manrope' },
    headingWeight: 800,
    bodyWeight: 500,
    radius: 16,
    catalogVariant: 'bold',
    decoration: 'band',
  },
];

function getFinish(key: string): TemplateFinish {
  return findFinish(FINISHES, key);
}

function ConfiancaCover({ cover, finishKey, page }: CoverProps) {
  const finish = getFinish(finishKey);
  const hasPhoto = Boolean(cover.coverPhotoSrc);
  return (
    <PageFrame id="capa" className={`f-page f-confianca tp-cat-${finish.catalogVariant}`} style={coverCssVars(finish, cover)} data-density={cover.density} data-page-kind="cover">
      <div className="f-confianca__hero" data-cover-hero>
        <div className="f-confianca__stripes" aria-hidden="true" />
        <header className="f-confianca__top">
          <div className="f-confianca__brand">
            {cover.logoSrc ? (
              <span className="f-confianca__logoWrap" data-logo-frame>
                <img src={cover.logoSrc} alt="" data-logo />
              </span>
            ) : (
              <span className="f-confianca__topmono">{cover.monogram}</span>
            )}
            <span className="f-confianca__toplabel">Cartão digital</span>
          </div>
          <span className="f-confianca__seal" aria-hidden="true">
            <ShieldCheck />
          </span>
        </header>

        {hasPhoto ? (
          <div className="f-confianca__photo">
            <img src={cover.coverPhotoSrc!} alt="" style={coverPhotoStyle(cover)} data-cover-photo />
          </div>
        ) : (
          <div className="f-confianca__heroMono" aria-hidden="true">
            <span>{cover.monogram}</span>
            <ShieldCheck />
          </div>
        )}
      </div>

      <div className={`f-confianca__body${hasPhoto ? '' : ' is-nophoto'}`}>
        <div className="f-confianca__identity" data-cover-identity>
          {cover.categoryLabel ? (
            <p className="f-confianca__chip">
              <ShieldCheck aria-hidden="true" />
              {cover.categoryLabel}
            </p>
          ) : null}
          <h1 className="f-confianca__name tp-clamp-2">{cover.businessName}</h1>
          {cover.description ? <p className="f-confianca__desc tp-desc">{cover.description}</p> : null}
        </div>

        <div className="f-confianca__bottom" data-cover-bottom>
          {cover.actions.length > 0 || cover.catalogCta ? (
            <div className="f-confianca__actions">
              {cover.actions.map((action, index) => (
                <a
                  key={action.key}
                  href={action.href}
                  className={`f-confianca__action${index === 0 && !cover.catalogCta ? ' is-primary' : ''}`}
                >
                  <span className="f-confianca__actionicon">
                    <ActionIcon type={action.type} />
                  </span>
                  <span className="f-confianca__actionlabel tp-clamp-2">{action.label}</span>
                  <ArrowUpRight className="f-confianca__actionarrow" aria-hidden="true" />
                </a>
              ))}
              {cover.catalogCta ? (
                <a href={cover.catalogCta.href} className="f-confianca__action is-primary">
                  <span className="f-confianca__actionicon">
                    <BookOpen />
                  </span>
                  <span className="f-confianca__actionlabel tp-clamp-2">{cover.catalogCta.label}</span>
                  <ArrowRight className="f-confianca__actionarrow" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          ) : null}

          <CoverInfo cover={cover} className="f-confianca__info" />

          <footer className="f-confianca__foot">
            <span className="f-cover-foot-name">{cover.businessName}</span>
            <span>{pageLabel(page.pageNumber, page.totalPages)}</span>
          </footer>
        </div>
      </div>
    </PageFrame>
  );
}

function ConfiancaIndex({ finishKey, page }: IndexPageProps) {
  return <IndexPageShell page={page} tokens={getFinish(finishKey)} />;
}

function ConfiancaCatalog({ finishKey, page }: CatalogPageProps) {
  return <CatalogPageShell page={page} tokens={getFinish(finishKey)} />;
}

export const confiancaFamily: FamilyDefinition = {
  key: 'confianca',
  name: 'Confiança',
  universe: 'services',
  tagline: 'Firme, azul e direto ao ponto.',
  description: 'Faixa colorida, foto em destaque e botões bem visíveis. Passa segurança para quem vive de resolver o problema dos outros.',
  bestFor: 'Oficinas, eletricistas, encanadores, assistência técnica',
  finishes: summarizeFinishes(FINISHES),
  Cover: ConfiancaCover,
  IndexPage: ConfiancaIndex,
  CatalogPage: ConfiancaCatalog,
};

export { FINISHES as confiancaFinishes };
