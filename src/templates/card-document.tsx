import type { CardPageModel, CardRenderModel, FamilyDefinition } from './types';
import { textScaleCssVars } from './text-scale';

/** Renderiza uma única página do cartão (capa, sumário ou catálogo) com a família escolhida. */
export function RenderPage({ family, model, page }: { family: FamilyDefinition; model: CardRenderModel; page: CardPageModel }) {
  if (page.kind === 'cover') {
    const Cover = family.Cover;
    return <Cover finishKey={model.finishKey} cover={model.cover} page={page} />;
  }
  if (page.kind === 'index') {
    const IndexPage = family.IndexPage;
    return <IndexPage finishKey={model.finishKey} page={page} />;
  }
  const CatalogPage = family.CatalogPage;
  return <CatalogPage finishKey={model.finishKey} page={page} />;
}

/** Documento completo para pré-visualização (sem o sinal de pronto do PDF). */
export function CardDocument({ family, model }: { family: FamilyDefinition; model: CardRenderModel }) {
  return (
    <div className="pdf-document" style={textScaleCssVars(model.textScale)} data-text-scale={model.textScale}>
      {model.pages.map((page) => (
        <RenderPage key={`${page.kind}-${page.anchorId}`} family={family} model={model} page={page} />
      ))}
    </div>
  );
}
