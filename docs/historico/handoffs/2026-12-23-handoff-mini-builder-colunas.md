# Handoff — Ajuste pós-P4: mini-builder em celular e 2 colunas explícitas

**Data:** 2026-12-23
**Branch:** `main`
**Status:** implementado e validado localmente (alterações ainda não commitadas ao gerar este handoff).

## O que mudou

1. **Mini-builder da landing (`src/components/site/hero-live-builder.tsx`)**
   - Removidas as `BackCard` e as camadas inclinadas/rotacionadas que cortavam e sobrepunham conteúdo.
   - Preview único dentro de um **mockup de smartphone** em CSS (`data-phone-mockup`, `data-phone-screen`): moldura escura, câmera/speaker, botões laterais, tela `aspect-[9/16]` com `overflow-hidden`.
   - Contratos mantidos: `data-hero-card="main"`, `data-family`, abas `data-niche`, input e CTA.
2. **Seletor “Colunas dos botões”**
   - `src/templates/shared/action-grid.ts`: `ActionGridPlan` ganhou `forcedTwo`, `labelScale`, `wrapQuickIndexes`. `columns: 2` nunca vira 1 coluna; encolhe em até 10% (`MIN_ACTION_LABEL_SCALE = 0.9`) e depois permite 2 linhas. `columns: null` mantém o automático; `columns: 1` força 1 coluna.
   - Templates das 5 famílias (`apetite`, `pulso`, `cuidado`, `atelie`, `rota-movel`) aplicam `--action-label-scale`, `data-action-two` e `data-action-wrap`.
   - CSS: `families.css`/`new-families.css` multiplicam labels pela variável; `density.css` não empilha quando `data-action-two="true"` e libera altura no Apetite quando há 2 linhas.
   - `actions-panel.tsx`: clicar “2 colunas” quando o valor é `null` grava `2` (antes era no-op); texto de ajuda atualizado.
3. **Banco local:** aplicada a migração pendente `20261223000001_segments_expand.sql` via `npx supabase migration up` (sem reset).

## Verificação

- `npm run verify`: ✅ 22 arquivos, **143 testes** (lint + typecheck + Vitest).
- `npx playwright test e2e/action-grid.spec.ts e2e/landing.spec.ts`: ✅ **10 passando** (4 + 6).
- Auditoria DOM extra (script local): 10 modelos de grade × 4 fixtures com `columns=2` — 2 colunas, rótulos em até 2 linhas, sem corte/overflow.

## Para retomar

- Próximos itens continuam sendo P3 Premium (somente registro) e itens de produção do `README.md` §7.
- Se for commitar, seguir a convenção de atualizar `README.md`/`RELATORIO.md`/`planejamento.md` já atualizados nesta rodada e regerar capturas de tela se desejado.
