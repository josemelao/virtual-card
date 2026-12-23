---
name: Criar ou alterar modelo
description: Use ao criar, alterar ou revisar família, modelo, acabamento ou layout do Cartão do Bairro (PDF, editor e página web). Consulta e mantém o guia canônico e as regras de modelos definidas nas interações.
---

# Criar ou alterar modelo — Cartão do Bairro

Antes de qualquer alteração, **leia**:

- `docs/guia-criacao-modelos.md` — fonte de verdade (escopo, não escopo, receita passo a passo, definition of done e armadilhas);
- `docs/historico/decisoes.md` — decisões/quirk já fechados;
- o handoff/plano da rodada atual, se existir (`docs/historico/handoffs/`).

## Regra obrigatória de manutenção

**Sempre que for criar modelo, alterar modelos ou quando houver aprovação de um modelo, consulte, atualize e crie regras conforme definirmos em futuras interações.**  
Isso significa: antes de encerrar, revise este guia e `docs/historico/decisoes.md` e registre neles toda nova regra/decisão de layout, tipografia, cor, catálogo, ação, página web ou teste acordada na conversa. Quando possível, transforme a regra em teste automatizado.

## Fluxo de trabalho

1. Leia o guia e as decisões; identifique o `universe/segment` e se há plano aprovado (novo segmento exige migração SQL).
2. Crie/edite a família em `src/templates/families/<chave>/index.tsx` com 4 acabamentos (`TemplateFinish`), `catalogVariant` válido e `decoration` único; reutilize `PageFrame`, `IndexPageShell`, `CatalogPageShell`, `CoverInfo`, `ActionIcon`, `planActionGrid` (se grade) e `coverCssVars`.
3. Registre em `src/templates/registry.ts` **e** `src/templates/catalog-data.ts`.
4. Garanta contraste AA (`accessibleAccentText`), 3 presets (Amplo/Maior/Máximo), densidade (`normal/compact/packed`), herói flexível, fallback sem foto/logo, catálogo pelo planejador (`font-metrics.ts`, altura automática, teto de 24 páginas) e contratos E2E (IDs, `aria-label`, `role`, textos, `data-*`).
5. Se houver textos do modelo: `src/templates/model-texts.ts` (tri-state `null`/`""`/texto) e, se houver frase, `src/templates/signatures.ts`. Nunca literais fixos de nicho/registro falso.
6. Para a página web: crie `.wc-hero--<decoration>` em `src/templates/web/web-card.css` (mídia preenchendo o herói, moldura/decoração/fallback) e renderize `modelTexts`/fallbacks em `src/features/web-card/web-card.tsx`; fonte/peso da capa devem seguir o acabamento (`--font-heading`/`--fw-heading`) e nomes com espaço devem ser citados na web (`quoteFontFamily`). Não deixe regra de variante de catálogo (`cat-bold` etc.) vazar para `.wc-name`.
7. Crie/atualize fixture em `src/templates/fixtures/sample-cards.ts` e testes. Rode no mínimo: `npm run verify`, `npm run build`, e os Playwright aplicáveis (`layout.spec`, `pdf-matrix.spec`, `catalog-fit.spec`, `action-grid.spec` se grade, `web-layout.spec`, `web-decoration.spec`, `web-card.spec`); `npm run test:db` se tocar banco/segmento.
8. Rode `npm run qa:visual` e faça revisão visual humana (testes não garantem estética); regenere `public/gallery/`, `docs/screenshots/` e `docs/examples/` quando o layout mudar.
9. Atualize `README.md`, `RELATORIO.md`, `planejamento.md` e `docs/historico/` (`progresso.md`, `linha-do-tempo.md`, `decisoes.md` e handoff) e commite/push conforme a convenção do projeto.

## Proibições rápidas

Não quebre os modelos existentes/contratos E2E; não trunque texto permitido (`line-clamp`/altura fixa/fonte abaixo do piso); não estoure página/margem/área útil nem crie rolagem horizontal; não desrespeite `actionColumns` explícito; não use bibliotecas pesadas de animação; não use fontes/imagens/APIs externas arbitrárias em runtime; não altere `LIMITS`/schema/RLS/Storage sem decisão e migração; não entregue só PDF ou só web sem a outra ponta.
