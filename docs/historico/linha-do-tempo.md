# Linha do tempo — Cartão do Bairro

Cronologia das rodadas de evolução, com os commits de referência, principais decisões e evidências. Detalhes de código e testes estão em [`../../RELATORIO.md`](../../RELATORIO.md) e [`../../planejamento.md`](../../planejamento.md); o ledger de tarefas está em [`progresso.md`](./progresso.md) e as decisões em [`decisoes.md`](./decisoes.md).

## 17–18/12/2026 — Base do produto e versão web

- **Especificação e plano iniciais:** `docs/superpowers/specs/2026-12-17-cartao-do-bairro-design.md` e `docs/superpowers/plans/2026-12-17-cartao-do-bairro.md`.
- **MVP:** editor com prévia ampliada/zoom, frase editável, enquadramento de capa, banco de imagens gratuitas, presets de texto, galeria em 12 famílias, WhatsApp como botão padrão (`a3219ca`, `ee69e19`).
- **Versão web pública:** página por snapshot com OG image, diálogo de publicar/compartilhar (`4b8355b`, `3cc21c0`, `2b3b967`), depois slides responsivos com sumário e catálogo em colunas (`ce6c91a`).
- **Ajustes de experiência (checkpoints A–E):** galeria com acabamentos em modal, abas reordenadas, editor ~50/50, prévia mobile em tela cheia, vários links livres, colunas no Apetite, mapa com iframe, catálogo com descrição à esquerda e preço/botão à direita, documentação e artefatos (`369b613`).

## 18/12/2026 — Polimento (checkpoints F–I) e legibilidade

- **F — editor compacto e contraste:** `HelpTip` acessível, pílula das abas, modais de logo/capa/item, banco ampliado para 26 fotos, catálogo com itens recolhidos/duplicáveis, CTA da web só "Pedir/Agendar", contraste corrigido (`.wc` com `:where`), paletas dos 48 acabamentos ajustadas (`1cf69c3`).
- **G — legibilidade do PDF no celular:** presets renomeados para **Amplo (padrão, 1×) / Maior (1,12×) / Máximo (1,25×)**; metas do Amplo (descrição 36px, informações 32px, botões 33px, item/preço 36/34px, rodapé 24px); catálogo com escala própria; heróis/logos recalibrados; `--accent-text` por acabamento; fixture de estresse máximo; matriz 48 modelos × 3 presets (`fb08fd1`).
- **H — página web por categoria + transições:** `web-model` desacoplado do PDF (Capa → Sumário → uma página por categoria), transição direcional 280ms, teclado/swipe, `prefers-reduced-motion` (`cfe1bde`).
- **I — fechamento:** docs, capturas, miniaturas e exemplos regenerados (`62c0c0a`).
- **Evidências:** `verify` 111; `test:db` 18; build ok; Playwright 22 + 1 pulado.

## 22/12/2026 — Rodada de feedback visual

- **Capas fluidas:** heróis flexíveis nas 12 famílias sem vão entre identidade/ações; fixture `short@Máximo`; teste de layout nos 48 modelos (`14bea11`).
- **Catálogo com altura real:** `.tp-item` com `height: auto`; estimador por item no planejador; `planCatalog` soma alturas reais; cartões curtos ≤220px (`a0469e6`).
- **Foto contida + ajuste inline; logo preenchendo o quadro; pills de categoria; caixa alta; foto 160×160 alinhada ao topo:** `a6ee473`, `86162cc`, `e524678`, `6938484`, `754bc34`, `4d1ca07`, `ecb6b47`, `6e8c454`.
- **Evidências do fechamento:** `verify` 118; `test:db` 18; build ok; Playwright 30 + 1 pulado.

## 22/12/2026 — Rodada P0: feedback visual, movimento e acessibilidade

- **Plano:** [`planos/2026-12-22-plano-mestre-evolucao.md`](./planos/2026-12-22-plano-mestre-evolucao.md) e [`planos/2026-12-22-p0-fixes-feedback-movimento.md`](./planos/2026-12-22-p0-fixes-feedback-movimento.md).
- **Entregue:** tokens/keyframes e diálogos/overlays animados; loading/error/progresso de rota + skeletons; `FaqAccordion` animada e reveals seguros; contadores/e-mail derivados de `config/site`; feedback em abas/prévia/autosave mobile/ajuste de foto; auditoria de contraste AA e rótulos ≥12px.
- **Commits:** `1bd7c65`, `31678b1`, `ff17d31`, `fa527ce`, `e9a504e`, `ce2834c`, `643285e`, `15baa4c`.
- **Evidências:** `verify` 121; `test:db` 18; build ok; Playwright foco P0 36 ok + 1 visual pulado.

## 22/12/2026 — Rodada P1: nova identidade "gráfica de bairro"

- **Plano:** [`planos/2026-12-22-p1-nova-identidade-landing-builder.md`](./planos/2026-12-22-p1-nova-identidade-landing-builder.md).
- **Entregue:** tokens/logo/botão/fontes, primitivos visuais, landing editorial com mini-builder ao vivo e vitrine, `/modelos` com filtros/busca/wizard pré-preenchido, restyle de auth/painel/editor.
- **Commit:** `e60cea5`.
- **Evidências:** `verify` 124; testes de foco P1 ok.

## 22/12/2026 — Rodada P2: 6 novas famílias (72 modelos) e nichos digitais/autônomos

- **Plano e mockups aprovados:** [`planos/2026-12-22-p2-novos-modelos-nichos.md`](./planos/2026-12-22-p2-novos-modelos-nichos.md) e [`mockups/2026-12-22-p2-novos-modelos/`](./mockups/2026-12-22-p2-novos-modelos/).
- **Entregue:** segmentos `digital` e `independent` (migração SQL + Zod + wizard/filtros); famílias **Pulso, Estúdio, Assinatura, Cuidado, Ateliê e Rota Móvel** (4 acabamentos cada = 24 novos modelos; total 72); microtextos `modelTexts` tri-state; fallback sem foto/logo; regras de conteúdo máximo nos 3 presets.
- **Commit:** `e86883e`.
- **Evidências:** `verify` 129; `test:db` 19; build ok; Playwright completo 48 + 1 pulado; galeria/documentos atualizados.

## 22/12/2026 — Correções pós-QA visual (botões, validação, densidade, tipografia)

- **Registro:** `RELATORIO.md` seção 18 / `planejamento.md` seção 12; commit **`535fe31`**.
- **Entregue:**
  - Placeholders com `Ex.:` claramente exemplos; botão vazio foca o campo e mostra erro inline; faixa de status; aviso "N botão(ões) sem dados" na prévia; aviso do catálogo diferencia WhatsApp vazio × inválido; diálogo de pendências nomeia o botão.
  - `Collapsible` com Radix Accordion (`forceMount`), animação de altura, mini-builder com miniaturas reais.
  - Densidade automática em 3 níveis (`normal/compact/packed`) via `data-density` e `coverCssVars` (piso 1×); tipografia dos 6 novos no padrão dos antigos; `.tp-desc` até 5 linhas; botões compactos/linha única no `packed`; ajustes de heróis/mídias; QA visual (`docs/qa`, 36 lâminas).
- **Evidências:** `verify` 132/20; `test:db` 19; build ok; Playwright completo 50 + 1 pulado; 2 expectativas ajustadas e revalidadas.

## 22–23/12/2026 — Rodada P4: colapso do catálogo, grade de ações, heróis/respiro e paginação

- **Plano:** [`planos/2026-12-22-p4-ajustes-pos-qa-layout-botoes-catalogo.md`](./planos/2026-12-22-p4-ajustes-pos-qa-layout-botoes-catalogo.md).
- **Comparativo aprovado antes de codar:** [`comparativos/2026-12-22-p4/`](./comparativos/2026-12-22-p4/).
- **Handoff:** [`handoffs/2026-12-23-handoff-p4-ajustes-layout.md`](./handoffs/2026-12-23-handoff-p4-ajustes-layout.md).
- **Bugs/entregas:**
  1. **Colapso do catálogo:** item salvo montava "expandido" e `inert` (Radix desliga animação no mount); fechado agora tem `height:0/opacity:0/pointer-events:none` como base e aberto volta a `height:auto`; E2E de reload/novo grupo (`7a62877`).
  2. **2 colunas sem buracos:** regra única em `action-grid.ts` (pares, última rápida ímpar inteira, catálogo inteiro, fallback por largura/`packed`), 5 modelos de grade, seletor só neles (`7e30409`).
  3. **Heróis/respiro:** Apetite imagem ~40% + rodapé ancorado; Confiança faixa 700/foto 518 (packed 330); Cuidado herói 640/arco 480 em 100%; Pulso sem quebra no rótulo primário; Rota Móvel/Ateliê sem buraco (`3e6bcf0`).
  4. **Paginação do catálogo:** `font-metrics.ts` com larguras reais e kerning de pares; quebra greedy por palavra; CTA chrome 68; `SAFETY=1`; quirk `Baloo 2` → fonte do corpo; auditoria 72 × (padrão + estresse 3 escalas) sem estouro e sem quebra evitável (`0cf2925`).
  5. **Fechamento:** QA visual regenerado/revisado, 24 miniaturas atualizadas + 48 restauradas, 26 screenshots, PDFs de exemplo, docs e handoff (`90a7f86`).
- **Evidências finais:** `verify` 140/22; `test:db` 19; build ok; `layout.spec` + `catalog-fit` 11/11; `action-grid` 2/2; suíte completa **55 passando + 1 pulado** (o único ajuste pós-rodada foi a expectativa de vão do Cuidado em `new-models-dense`, atualizada para `heroCapped` e revalidada 2/2).

## 23/12/2026 — Ajuste pós-P4: mini-builder em celular e 2 colunas explícitas

- **Mini-builder da landing:** `src/components/site/hero-live-builder.tsx` passou a renderizar **um único cartão dentro de um mockup de smartphone** (moldura CSS, tela 9:16, `data-phone-mockup`/`data-phone-screen`). Removidas as capas de trás inclinadas/rotacionadas que vazavam e cortavam o conteúdo; sem overflow em desktop e celular.
- **Seletor de colunas:** `src/templates/shared/action-grid.ts` agora devolve `forcedTwo`, `labelScale` (piso 0,9) e `wrapQuickIndexes`. `actionColumns: 2` explícito **nunca** vira 1 coluna: encolhe o rótulo em até 10% e, se preciso, permite 2 linhas; `null` mantém o padrão automático do modelo; `1` força coluna única. `packed` não sobrescreve a escolha explícita (`:not([data-action-two="true"])`). Clicar “2 colunas” com valor `null` agora grava `2` de fato.
- **Arquivos:** `hero-live-builder.tsx`, `action-grid.ts`, `actions-panel.tsx`, templates `apetite`/`pulso`/`cuidado`/`atelie`/`rota-movel` (+ CSS `families.css`, `new-families.css`, `density.css`), testes `tests/templates/action-grid.test.ts`, `e2e/action-grid.spec.ts`, `e2e/landing.spec.ts`.
- **Evidências:** `npm run verify` 143 testes/22 arquivos; `action-grid` 4/4; `landing` 6/6; auditoria DOM extra de `columns=2` em 10 modelos × 4 fixtures sem estouro/corte.
- **Handoff:** [`handoffs/2026-12-23-handoff-mini-builder-colunas.md`](./handoffs/2026-12-23-handoff-mini-builder-colunas.md).

## 23/12/2026 — Acabamento web das 6 identidades novas e correção de fontes

- **Heróis das 6 identidades novas na web:** `src/features/web-card/web-card.tsx` e `src/templates/web/web-card.css` ganharam heróis/molduras/decorações/fallbacks e `modelTexts` para `pulse`, `collage`, `crest`, `garden`, `stamp` e `hazard` (antes caíam no hero genérico com imagem em proporção natural, vão de ~160px e sem detalhes). As 12 identidades antigas foram preservadas.
- **Fontes da capa:** removido `.wc--cat-bold .wc-name` (forçava fonte do corpo, peso 800 e caixa alta em famílias com catálogo `bold`); `quoteFontFamily` cita fontes com espaço **só nas variáveis da página web** (Apetite/Bairro passam a usar `Baloo 2`; o PDF mantém o comportamento anterior).
- **Testes:** `e2e/web-decoration.spec.ts` (novo, 2 casos: 6 modelos novos + fonte/peso nas 72 combinações), `web-layout` 3/3, `web-card` 1/1 e `verify` 143/22.
- **Handoff:** [`handoffs/2026-12-23-handoff-web-novas-identidades-fontes.md`](./handoffs/2026-12-23-handoff-web-novas-identidades-fontes.md).

## 23/12/2026 — Estratégia de preço, posicionamento e roteiro de validação

- **Documentos:** [`planos/2026-12-23-estrategia-preco-posicionamento.md`](./planos/2026-12-23-estrategia-preco-posicionamento.md) (inventário, análises Claude/Muse, comparativo, síntese Free × Pro × Founder, pesquisa web) e [`planos/2026-12-23-roteiro-validacao-pre-venda.md`](./planos/2026-12-23-roteiro-validacao-pre-venda.md) (roteiro concierge de 20 negócios, oferta Fundador R$ 197/ano via Pix, objeções e critérios de decisão).
- **Decisões de produto registradas:** foco em catálogo sempre atualizado; botão rápido de atualizar à esquerda do “Link” mantendo o fluxo manual; “Destacar” movendo o item para seção “Destaques” no topo; backlog de promoção “De/Por”, combo, “Esgotado hoje” e pedido montado no WhatsApp. Sem billing/entitlements antes de validar pagamento.

## Em aberto / próximos passos

- **P3 Premium:** apenas registro em [`planos/2026-12-22-p3-premium-registro.md`](./planos/2026-12-22-p3-premium-registro.md) — não implementar sem novo plano aprovado.
- Demais itens de produção (hospedagem definitiva, SMTP, monitoramento etc.) estão em `README.md` seção 7 e `RELATORIO.md` seção 6.
