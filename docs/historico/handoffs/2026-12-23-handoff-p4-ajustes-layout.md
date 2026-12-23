# Handoff — P4: colapso do catálogo, grade de ações, heróis e paginação do catálogo

**Data:** 2026-12-23
**Branch:** `main`
**Base anterior:** `535fe31` (rodada pós-QA anterior)
**Status:** implementado, validado e enviado para `origin/main` em `90a7f86`. Commits da rodada: `7a62877` (colapso do catálogo), `7e30409` (grade de ações/seletor), `3e6bcf0` (heróis/respiro), `0cf2925` (paginação do catálogo/métricas de fonte), `90a7f86` (expectativa do Cuidado com herói no teto + docs/artefatos/handoff).

## Resumo executivo

Atende os 8 prints do usuário e os mockups aprovados em `C:/Users/PICHAU/.opencode/plan/comparativo-rodada-ajustes/` (`comparativo-geral.png` e por caso). Decisões registradas no plano `2026-12-22-p4-ajustes-pos-qa-layout-botoes-catalogo.md`.

| Pedido | Resultado |
| --- | --- |
| 1. Bug ao inserir item / novo grupo (expandido, sem clique) | Corrigido: `Collapsible` com estado fechado `height:0/opacity:0/pointer-events:none` independente da animação; aberto anima com `backwards` e volta a `height:auto`; E2E de reload/add grupo. |
| 2. Apetite imagem >50% | Teto 40% (`max-height:768px`; 700 compact), rodapé ancorado (bug de `margin-top:10px !important` corrigido), respiro maior. |
| 3. Catálogo quebrando com espaço sobrando | Reconferido em 4 variantes × 3 presets × fontes dos acabamentos: 0 quebras evitáveis (>12px) nos 72 modelos no padrão e pior excesso 5–8px no estresse@Máximo; 0 estouros em 72 × (padrão + estresse Amplo/Maior/Máximo). |
| 4. Confiança faixa grande p/ foto pequena | Faixa 700px (era 1000), foto 74%/máx. 520 (era 420); packed 56%/330. |
| 5. Pulso 2 colunas quebrando | Chrome enxuto de 2 colunas (sem seta; padding 10; ícone 32) + fallback automático para 1 coluna; “Falar no WhatsApp” em 1 linha. |
| 6. Cuidado topo vazio/base apertada | Herói 640px, arco 480px preenchendo 100% da altura; packed 300px/100%; texto sobe. |
| 7. Rota Móvel buraco / primário | Primário não ocupa mais linha inteira; pares, ímpar → última rápida inteira, catálogo inteiro; vale para os 5 modelos de grade; sem buracos em nenhuma contagem. |
| 8. 2 colunas para todos? Seletor | Só os 5 modelos de grade (Apetite, Pulso, Cuidado, Ateliê, Rota Móvel); seletor aparece nesses 5 e some nos 13 de coluna única. |

## Decisões / achados técnicos

- **Regra única de grade:** `src/templates/shared/action-grid.ts` (`planActionGrid`, `supportsActionColumns`, `halfCellLabelWidth`). Em `packed`, 1 coluna ou rótulo que não cabe em meia-célula no tamanho de fonte efetivo → 1 coluna. Chrome de 2 colunas no `density.css` (medidas espelhadas em `FAMILY_LAYOUT`).
- **Estimador do catálogo:** `src/templates/font-metrics.ts` com larguras ASCII (1/10000 em) das 11 fontes e kerning de pares em base64 varint para as 4 fontes de corpo (Manrope, Sora, Plus Jakarta Sans, Lora — ~53KB). `layout-spec.ts`: mede preço/CTA reais (CTA chrome real 68px), quebra greedy por palavra com kerning real, letter-spacing do nome, `SAFETY=1`, sem clamps fixos de linhas; `render-model.ts` passa `headingWeight`/`bodyWeight`.
- **Quirk do CSS:** `--font-heading` recebe `Baloo 2` sem aspas; `font-family: Baloo 2, serif` é inválido (o `2` não é identificador) → Apetite/Bairro herdam a fonte do corpo (Manrope) no catálogo. O estimador replica isso (`effectiveCatalogFont`) sem alterar o CSS (preserva os modelos antigos).
- **Tolerância de 1px removida:** permitia 1 linha extra em caixa alta e causava estouro nos 26 modelos `bold` do fixture caps; o chrome do CTA (68px) resolveu o caso editorial que motivou a tolerância.
- **Teste de herói no teto:** `inspectCoverGap` retorna `heroCapped`; curto@Máximo e Apetite 1 coluna aceitam até 480px de respiro abaixo da identidade só quando o herói está no teto (demais continuam ≤64px).
- **Seletor de colunas:** mostra só nos 5 modelos (`supportsActionColumns`); texto de ajuda explica pares/ímpar/catálogo/fallback.
- **48 modelos antigos:** única mudança visual intencional em antigos: Apetite e Confiança (mockups aprovados) e comportamento de grade do Apetite. Demais mantidos.

## Arquivos tocados

- `src/app/globals.css`, `src/components/ui/collapsible.tsx` (colapso)
- `src/templates/shared/action-grid.ts` (novo), `src/templates/families/{apetite,pulso,cuidado,atelie,rota-movel}/index.tsx`
- `src/templates/families/{families.css,new-families.css,density.css}`
- `src/features/editor/panels/actions-panel.tsx`
- `src/templates/layout-spec.ts`, `src/templates/font-metrics.ts` (novo), `src/templates/render-model.ts`
- Testes: `tests/templates/action-grid.test.ts` (novo), `tests/templates/catalog-fit.test.ts` (novo), `tests/templates/planner.test.ts`, `tests/templates/render-model.test.ts`, `e2e/editor-fixes.spec.ts`, `e2e/action-grid.spec.ts` (novo), `e2e/catalog-fit.spec.ts` (novo), `e2e/layout.spec.ts`
- Artefatos: `docs/qa/*.webp` (36 lâminas regeneradas), `public/gallery/*.webp` (24 atualizadas: Apetite, Confiança, Pulso, Cuidado, Ateliê, Rota Móvel; 48 restauradas de HEAD), `docs/screenshots/*.png`, `docs/examples/*.pdf`
- Docs: `README.md`, `RELATORIO.md` (seção 19), `planejamento.md` (seção 13)

## Verificação

- `npm run verify`: ✅ 22 arquivos, **140 testes** (lint + typecheck + unitários).
- `npm run test:db`: ✅ **19 testes**.
- `npx playwright test e2e/layout.spec.ts e2e/catalog-fit.spec.ts`: ✅ 11 passando.
- `npx playwright test e2e/action-grid.spec.ts`: ✅ 2 passando.
- Suíte Playwright completa: **55 passando + 1 pulado** (visual opcional). Na rodada completa, 54 passaram + 1 pulado + 1 falha só de expectativa antiga em `new-models-dense` (Cuidado com herói no teto e respiro intencional de 397px no curto@Máximo); teste atualizado para `heroCapped` e revalidado **2/2**.
- `npm run build`: ✅ compilado sem erros. `npm run test:db`: ✅ 19 testes.
- QA visual: `npm run qa:visual` (36 lâminas) revisado (Apetite, Confiança, Cuidado, Pulso, Rota Móvel); `docs/screenshots` recapturadas (26 PNGs); PDFs de exemplo atualizados em `docs/examples` (sem duplicar `og-studio-aurora.png`).
- Auditoria DOM própria: 72 modelos × (padrão + estresse Amplo/Maior/Máximo) sem estouro de catálogo; 72 padrão sem quebra evitável (>12px).

## Como regenerar métricas de fonte (se as fontes mudarem)

Script de medição via Playwright/canvas (256px, widths em 1/10000 em + kerning de pares ≥0,001em) e compactação varint/base64. O gerador não ficou versionado; recriar a partir de `public/fonts` com os mesmos 11 nomes/pesos (500/700/800) e as 4 fontes de corpo com kerning (Manrope, Sora, Plus Jakarta Sans, Lora). O cabeçalho de `font-metrics.ts` documenta o formato.

## Próximos passos (P3)

- P3 (Premium) continua apenas registrado em `C:\Users\PICHAU\.opencode\plan\2026-12-22-p3-premium-registro.md`, sem implementação.
