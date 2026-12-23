# Handoff — Acabamento web das 6 identidades novas e correção de fontes

**Data:** 2026-12-23
**Branch:** `main`
**Status:** implementado e validado localmente.

## Diagnóstico

- A página web só tinha heróis CSS para as 12 identidades antigas. As 6 novas (`pulse`, `collage`, `crest`, `garden`, `stamp`, `hazard`) caíam no hero genérico (420px): a mídia ficava na proporção natural (~260px), com vão de ~160px, sem moldura/decoração, e os `modelTexts`/fallbacks não apareciam.
- `.wc--cat-bold .wc-name` sobrescrevia o título da capa com fonte do corpo, peso 800 e caixa alta (Pulso Neon/Chrom/Menta, Cristal, Rota, Técnico, Urbano, Rota Móvel).
- `--font-heading: Baloo 2` sem aspas é inválido e caía para Manrope em Apetite/Bairro (PDF e web).

## O que mudou

- `src/features/web-card/web-card.tsx`:
  - `quoteFontFamily` aplica aspas nas variáveis `--font-heading/body/accent` **apenas no WebCard** (corrige `Baloo 2` e `Plus Jakarta Sans` na web; PDF intacto).
  - Capa com top bar, mídia/fallback e identidade específicos das 6 novas identidades: badge/kicker/tag/credential/highlight/script, período de assinatura do Ateliê, fallback botânico do Cuidado, brasão da Assinatura, polaroid/fita do Ateliê, blocos do Estúdio e Rota Móvel, linha de pulso do Pulso.
- `src/templates/web/web-card.css`:
  - Removido `.wc--cat-bold .wc-name`; adicionada regra explícita `.wc--deco-diagonal .wc-name` (Rota).
  - Novos blocos `.wc-hero--pulse/collage/crest/garden/stamp/hazard` + classes de apoio (`.wc-modelBadge/Kicker/Tag/Credential/Script/Highlight`, `.wc-pulseLine`, `.wc-crest`, `.wc-tape`, `.wc-botanical`, `.wc-info` em caixas para Rota Móvel).
- `e2e/web-decoration.spec.ts`: novo — 2 testes (6 modelos novos com mídia preenchendo herói, moldura, microtextos, sem overflow; fonte/peso da capa nas 72 combinações).

## Verificação

- `npm run verify`: ✅ 22 arquivos, **143 testes** (lint + typecheck + Vitest).
- `npx playwright test e2e/web-decoration.spec.ts`: ✅ **2 passando**.
- `npx playwright test e2e/web-layout.spec.ts`: ✅ **3 passando**.
- `npx playwright test e2e/web-card.spec.ts`: ✅ **1 passando**.
- QA visual manual: 6 amostras em 390px e desktop sem overflow; página publicada `/c/mecanica-do-ze` (Apetite/Brasa) agora usa `"Baloo 2"` no título.

## Observação

O snapshot publicado em `/c/mecanica-do-ze` é Apetite/Brasa; o print do usuário mostrava o acabamento Pulso/Neon (antes da atualização do snapshot). Se o cartão voltar para Pulso/Neon, a página web agora renderiza o herói completo e a fonte Sora correta.
