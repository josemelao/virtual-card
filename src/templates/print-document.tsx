import type { CardRenderModel, FamilyDefinition, CoverPageModel } from './types';
import { textScaleCssVars } from './text-scale';
import './styles/document.css';
import { PdfReadySignal } from '@/app/render/pdf-ready-signal';

/** Documento completo (capa + sumário + catálogo) usado pela rota de impressão. */
export function PrintDocument({ family, model }: { family: FamilyDefinition; model: CardRenderModel }) {
  const Cover = family.Cover;
  const IndexPage = family.IndexPage;
  const CatalogPage = family.CatalogPage;
  const coverPage = model.pages[0] as CoverPageModel;

  return (
    <div
      className="pdf-document"
      style={textScaleCssVars(model.textScale)}
      data-text-scale={model.textScale}
      data-card-model={`${family.key}:${model.finishKey}`}
      data-page-count={model.totalPages}
    >
      <Cover finishKey={model.finishKey} cover={model.cover} page={coverPage} />
      {model.indexPage ? <IndexPage finishKey={model.finishKey} page={model.indexPage} /> : null}
      {model.catalogPages.map((page) => (
        <CatalogPage key={page.anchorId} finishKey={model.finishKey} page={page} />
      ))}
      <PdfReadySignal />
    </div>
  );
}
