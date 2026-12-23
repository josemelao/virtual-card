# Progresso do projeto — ledger consolidado

Registro versionado do andamento das rodadas. A fonte operacional era `.superpowers/sdd/evolucao/progress.md` (ignorado pelo git) + os planos em `C:\Users\PICHAU\.opencode\plan`; este arquivo consolida tudo em um lugar versionado.

**Convenção:** executar inline em `main`, commits por task, custo de erro reversível por revert. Cada task só é marcada como concluída com os testes nomeados passando + `npm run verify` verde.

## Visão geral das fases

| Fase | Status | Evidências principais | Onde ver |
| --- | --- | --- | --- |
| Base + versão web | ✅ concluída | 22 + 1 pulado na época | `RELATORIO.md` §7–9, `planejamento.md` §2 |
| Ajustes de experiência (A–E) | ✅ concluída | `verify` 111; `test:db` 18 | `RELATORIO.md` §8, `planejamento.md` §2 |
| Polimento (F–I) | ✅ concluída | `verify` 111; 22 + 1 pulado | `RELATORIO.md` §10, `planejamento.md` §2 |
| Feedback visual (22/12) | ✅ concluída | `verify` 118; E2E 30 + 1 pulado | `RELATORIO.md` §12–14 |
| **P0** — fixes, movimento e acessibilidade | ✅ concluída | `verify` 121; `test:db` 18; build ok; P0 36 ok + 1 pulado | `RELATORIO.md` §15, `planos/2026-12-22-p0-...` |
| **P1** — nova identidade, landing, `/modelos` | ✅ concluída | `verify` 124; foco P1 ok | `RELATORIO.md` §16, `planos/2026-12-22-p1-...` |
| **P2** — 6 novas famílias (72 modelos) | ✅ concluída | `verify` 129; `test:db` 19; build ok; full 48 + 1 pulado | `RELATORIO.md` §17, `planos/2026-12-22-p2-...` |
| Pós-QA visual | ✅ concluída | `verify` 132/20; `test:db` 19; build ok; full 50 + 1 pulado | `RELATORIO.md` §18, commit `535fe31` |
| **P3** — Premium | 📝 somente registro | não implementar sem novo plano aprovado | `planos/2026-12-22-p3-premium-registro.md` |
| **P4** — colapso, grade de ações, heróis, paginação | ✅ concluída e enviada | `verify` 140/22; `test:db` 19; build ok; full 55 + 1 pulado | `RELATORIO.md` §19, `handoffs/2026-12-23-handoff-p4-ajustes-layout.md` |
| **Ajuste pós-P4** — mini-builder em celular + 2 colunas explícitas | ✅ concluída | `verify` 143/22; `action-grid` 4/4; `landing` 6/6 | `RELATORIO.md` §20, `handoffs/2026-12-23-handoff-mini-builder-colunas.md` |
| **Web novas identidades + fontes** | ✅ concluída | `verify` 143/22; `web-decoration` 2; `web-layout` 3; `web-card` 1 | `RELATORIO.md` §21, `handoffs/2026-12-23-handoff-web-novas-identidades-fontes.md` |

## Ledger detalhado

### P0 — fixes, feedback e movimento

- **Task 0.1:** complete — tokens/keyframes, dialog/overlay/help-tip animados; `motion.spec` 1/1 + `catalog-tweaks` ok. (`1bd7c65`)
- **Task 0.2:** complete — loading/error/progresso de rota + skeletons; `motion.spec` 2/2, unit app-feedback ok. (`31678b1`)
- **Task 0.3:** complete — `FaqAccordion` animado + Reveal seguro; `public.spec` 6/6. (`ff17d31`)
- **Task 0.4:** complete — `config/site.ts`, landing/auth derivam contadores e e-mail; unit site-content 2/2, `public.spec` 6/6. (`fa527ce`)
- **Task 0.5:** complete — abas/prévia/autosave mobile/ajuste foto/`aria-busy`; motion 3/3, editor/catalog/upload ok. (`e9a504e`)
- **Task 0.6:** complete — contraste landing 0 falhas, rótulos ≥12px; `a11y-contrast` 2/2, `public.spec` 6/6, `editor-tweaks` ok. (`ce2834c`)
- **Task 0.7:** complete — docs P0 commitadas (`15baa4c`); `verify` 121, `test:db` 18, build ok; Playwright P0 36 ok + 1 visual pulado (a matriz web sofreu HMR por edição concorrente na 1ª rodada; revalidada no fechamento P1).

### P1 — nova identidade "gráfica de bairro"

- **Resumo:** complete (1.1–1.6) — tokens/logo/button/fonts, primitivos, landing editorial + mini-builder + vitrine, `/modelos` + wizard prefill, auth/dashboard/editor restyle, docs/artefatos pendentes. `verify` 124; E2E foco P1 ok. (`e60cea5`)

### P2 — novos modelos e nichos

- **P1+P2:** complete — `verify` 129, `test:db` 19, build ok, Playwright full 48 passed + 1 visual pulado; docs/artefatos/gallery 72 atualizados. (`e86883e`)
- Entregas: segmentos `digital`/`independent`; 6 famílias × 4 acabamentos (Pulso, Estúdio, Assinatura, Cuidado, Ateliê, Rota Móvel); `modelTexts` tri-state; fixtures/estresse; matrizes passam a cobrir 72 modelos.

### Pós-QA visual (commit `535fe31`)

- complete — placeholders/validação/foco, colapso Radix, mini-builder thumbs, densidade 3 níveis (72), tipografia padrão nos 6 novos, regra 2 colunas, QA visual `docs/qa` (36 lâminas). `verify` 132/20, `test:db` 19, build ok; Playwright full 50 + 1 pulado (2 asserts ajustados e revalidados).

### P4 — colapso do catálogo, grade de ações, heróis/respiro e paginação do catálogo

- **T1:** complete — fix colapso catálogo (fechado `height:0` independente da animação; open fill `backwards`; `aria-hidden`); E2E reload/item salvo/novo grupo ok. Commit **`7a62877`**.
- **T2:** complete — `action-grid.ts` (pares/último ímpar/catálogo inteiro/fallback por largura/`packed`), 5 famílias, chrome 2 colunas, seletor nos 5 modelos; `action-grid.test` 6 e E2E `action-grid` 2 ok. Commit **`7e30409`**.
- **T3:** complete — Apetite herói 40% (768/700 compact) + rodapé ancorado; Confiança faixa 700/foto 518 (packed 330); Cuidado herói 640/arco 480 100% (packed 300); layout curto@max aceita respiro quando herói no teto; short layout ok. Commit **`3e6bcf0`**.
- **T4:** complete — `font-metrics.ts` com kerning real (4 fontes de corpo), Baloo 2 efetivo → fonte do corpo, `SAFETY=1`, sem clamps fixos, CTA chrome 68; auditoria DOM 72 × (padrão + estresse 3 escalas) 0 overflow; auditoria paginação 72 padrão 0 quebra evitável; `catalog-fit` 2/2, `action-grid` 2/2; `layout.spec` + `catalog-fit` 11/11. Commit **`0cf2925`**.
- **T5:** complete — `qa:visual` 36 lâminas revisadas; galeria 24 webp atualizadas (Apetite, Confiança, Pulso, Cuidado, Ateliê, Rota Móvel) + 48 restauradas de HEAD; screenshots 26 recapturadas; examples PDFs atualizados; suíte completa 54 passaram + 1 pulado + 1 expectativa do Cuidado corrigida (`heroCapped`) e `new-models-dense` revalidado 2/2 (total **55 + 1 pulado**); `verify` 140/22, `test:db` 19, build ok; docs/artefatos/handoff no commit **`90a7f86`** e push `origin/main`.

### Ajuste pós-P4 — mini-builder em celular + 2 colunas explícitas

- **complete** — mini-builder da landing (`hero-live-builder.tsx`) trocou o leque de 3 capas inclinadas (que cortava/sobrepunha conteúdo) por um **mockup de smartphone** com um único preview ao vivo contido (tela 9:16, `data-phone-mockup`/`data-phone-screen`); sem overflow no desktop e no celular.
- **complete** — seletor “Colunas dos botões”: escolha explícita `actionColumns: 2` virou autoritativa (nunca cai para 1 coluna; encolhe o rótulo em até 10% e depois permite 2 linhas com `tp-clamp-2`), inclusive no modo `packed`; clique em “2 colunas” com valor `null` deixou de ser no-op e o texto de ajuda foi atualizado. `null` mantém o comportamento automático do modelo.
- **Evidências:** `npm run verify` ✅ 22 arquivos/143 testes; `e2e/action-grid.spec.ts` 4/4 (inclui editor com rótulo longo no Máximo e amostras dos 5 modelos com `columns=2` em padrão e `stress@Máximo` sem corte/overflow); `e2e/landing.spec.ts` 6/6; migração `20261223000001_segments_expand.sql` aplicada no Supabase local (`npx supabase migration up`).

### Web novas identidades + fontes

- **complete** — heróis/molduras/fallbacks e `modelTexts` das 6 identidades novas (`pulse`, `collage`, `crest`, `garden`, `stamp`, `hazard`) implementados em `web-card.tsx` + `web-card.css`; removido `.wc--cat-bold .wc-name` e corrigida a citação de fontes com espaço apenas na web (`Baloo 2` em Apetite/Bairro, `Plus Jakarta Sans` em Pulso Sunset); PDF intocado.
- **Evidências:** `npm run verify` ✅ 22 arquivos/143 testes; `e2e/web-decoration.spec.ts` 2/2; `e2e/web-layout.spec.ts` 3/3; `e2e/web-card.spec.ts` 1/1; QA visual das 6 amostras em 390 px e desktop sem overflow.

## Verificação consolidada (estado atual)

| Verificação | Resultado |
| --- | --- |
| `npm run verify` (lint + typecheck + Vitest) | ✅ 22 arquivos, 143 testes |
| `npm run test:db` | ✅ 3 arquivos, 19 testes |
| `npm run build` | ✅ sem erros |
| `npx playwright test` | ✅ 55 passando + 1 pulado (visual opcional) |
| `npm run qa:visual` | ✅ 36 lâminas em `docs/qa/` |
| `npm run gallery:generate` | ✅ 72 miniaturas (24 atualizadas nesta rodada; 48 antigas preservadas) |

## Pendências / backlog

- **P3 Premium:** ver [`planos/2026-12-22-p3-premium-registro.md`](./planos/2026-12-22-p3-premium-registro.md). Critérios para sair do backlog: P0/P1/P2 estáveis; definição comercial (preço, pagamento, o que é grátis × premium); novo plano detalhado aprovado pelo usuário.
- Itens de lançamento (domínio/hospedagem, SMTP de produção, monitoramento, backup) em `README.md` §7 e `RELATORIO.md` §6.
