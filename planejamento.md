# Planejamento e decisões — Cartão do Bairro

**Data:** 22/12/2026  
**Repositório:** https://github.com/josemelao/virtual-card (branch `main`)  
**Estado:** rodadas P0, P1, P2, pós-QA visual e **P4 concluídas e enviadas para `origin/main`** (último commit `90a7f86`; 72 modelos, 18 famílias; `verify` 140 testes/22 arquivos; `test:db` 19; Playwright 55 passando + 1 pulado; build ok). O histórico completo, handoffs, planos, decisões e comparativos aprovados estão versionados em [`docs/historico/`](./docs/historico/README.md); o resumo desta rodada está na seção 13 e em `RELATORIO.md` seção 19. **P3 (Premium)** segue apenas como registro, sem implementação.

Este documento registra o contexto, as decisões tomadas ao longo da conversa, o que já está implementado e o plano da próxima rodada, para continuidade em outro computador.

---

## 1. Visão geral do produto

Ferramenta web (Next.js 16 + React 19 + TypeScript + Tailwind v4 + Supabase) onde um lojista cria um cartão digital de bairro com **48 modelos** (12 famílias visuais × 4 acabamentos), personaliza identidade, botões, informações e catálogo, baixa um **PDF vertical 9:16 (810×1440 pt) com links e sumário clicáveis** e publica uma **página web pública `/c/<slug>`** por snapshot manual.

- **Aplicação:** http://localhost:3000
- **Imagens:** bucket privado `card-assets` no Supabase Storage (WebP, até 5 MB), URLs assinadas de curta duração.
- **PDF:** rota interna tokenizada `/render/[token]` aberta pelo Chromium (`playwright-core` local / `@sparticuz/chromium` em produção).
- **Página web:** componente cliente `WebCard` com páginas responsivas, sem depender de leitor de PDF.
- **Infraestrutura local:** Supabase local (Docker) com Auth, Postgres/RLS, Storage, Studio e Mailpit.

Instruções completas de instalação, banco local/hospedado, Auth, Storage, SMTP, testes e deploy estão no `README.md` (seção 3 e seguintes).

---

## 2. Histórico de rodadas e commits

### Base + versão web
- `3cc21c0`, `2b3b967`, `4b8355b`: base do produto, página web pública por snapshot, OG image, share dialog.
- `369b613`: documentação, créditos e capturas da rodada de ajustes de experiência.

### Rodada de ajustes de experiência (checkpoints A–E)
- `a3219ca` **A:** galeria com 12 famílias (acabamentos no modal em vez de 48 cartões), abas reordenadas (Informações antes de Botões), acabamentos em paleta, famílias em 2 colunas com descrição em até 3 linhas, tile “Criar outro cartão” 9:16, cartão novo nasce só com WhatsApp ligado, diálogo de pendências explica botão desligado.
- `ee69e19` **B:** editor ~50/50 com palco limitado, zoom (−/Ajustar/+), prévia mobile em tela cheia com botão “Prévia”, frase de assinatura editável/ocultável (Apetite/Delicado/Café), descrição 120 sem corte, logos maiores, foco/zoom da foto de capa no PDF e na web, banco de fotos gratuitas do Unsplash via `/api/uploads/stock`, presets de texto (na época Compacto/Padrão/Amplo).
- `57c17f3` **C:** vários links livres com ids próprios (contam no limite de 5 ativos), Apetite com 1/2 colunas e correção de ímpar, “Ver no mapa” com iframe do Google Maps + link externo, catálogo com descrição 160 à esquerda e preço/botão à direita.
- `ce6c91a` **D:** página web em slides derivada do PDF (na época), CTA do catálogo abre sumário, índice navegável, chips com âncoras, pager com Anterior/Próxima, pontos e swipe.
- `369b613` **E:** documentação, capturas, PDFs de exemplo, build e E2E contra produção.

### Rodada de polimento (checkpoints F–I, concluída)
- `1cf69c3` **F:**
  - Editor compacto; dicas dos campos viraram tooltips/popovers acessíveis (`HelpTip`, clique/teclado/Esc/clique fora).
  - Pílula verde das abas deslizando até a aba clicada (`data-tab-indicator`, `ResizeObserver`, `translateX`+`width`).
  - Seção de Logo/Foto de capa compacta em cartões, com modais (`CoverPhotoDialog` com abas Ajustar/Banco gratuito; `ItemPhotoDialog`).
  - Banco de fotos ampliado para **26 fotos livres** (Unsplash) em modal com grade, filtro por tema, nomes visíveis e sem scroll horizontal; créditos em `public/samples/CREDITS.md`.
  - Catálogo com itens **recolhidos por padrão**, colapso animado (grid rows 0fr/1fr, `inert`), item novo/duplicado/inicial expandido, botão **Duplicar** ao lado da lixeira em categoria e item, foto do item em modal.
  - CTA do item na web visível apenas **“Pedir”** ou **“Agendar”** (aria-label mantém “pelo WhatsApp”).
  - Contraste: causa raiz era especificidade de `.wc a`/`.wc button` sobrescrevendo botões; corrigido com `:where(.wc) a/button`; paletas dos 48 acabamentos ajustadas; teste `tests/templates/contrast.test.ts` cobre texto/botões em ≥4,5:1.
- `fb08fd1` **G (legibilidade do PDF e conteúdo máximo):**
  - Presets renomeados/recalibrados: **Amplo (padrão/mínimo, 1×) / Maior (1,12×) / Máximo (1,25×)**; `compacto`/`padrao`/`amplo` antigos migram para `amplo` em `normalize.ts`.
  - Metas do Amplo: descrição da capa 36 px, informações 32 px, rótulos de botões 33 px, nome do item 36 px, descrição do item 32 px, preço 34 px, CTA 28 px, rodapé/sobretítulo 24 px; logo quadrado ~100–104 px / largo ~92 px.
  - Catálogo com escala própria (`--catalog-scale` 1 / 1,06 / 1,12), altura de item dinâmica (na época 360/430/460 px), descrição até 160 caracteres sem corte (até 7 linhas) e teto de 20 páginas (`LIMITS.maxPdfPages`).
  - Heróis/fotos de capa reduzidos (ex.: Confiança 560 → 330 px) e logos ampliados. Quatro acabamentos com fonte de corpo **Sora** (Editorial Oliva, Noir Bordeaux/Meia-noite, Confiança Ardósia) receberam `--body-text-adjust: 0.94` em descrição/informações para evitar quebras extras; decisão validada pelo teste de estresse máximo.
  - Contraste: `--accent-text` calculado por acabamento (`accessibleAccentText` em `finish.ts`) garante ≥3:1 para textos grandes/ícones contra fundo, fundo alternativo, superfície e `accent-soft`; 48 acabamentos cobertos no teste.
  - Fixture de estresse (`buildStressContent`) com todos os campos no limite do esquema: nome 40, categoria 28, descrição 120, assinatura 40, horário 80, endereço 120, observações 100, 5 botões de rótulo 24 + catálogo, título do catálogo 24, 6 categorias de nome 24, 40 itens com nome 48, descrição 160, preço máximo, foto em todos e logo.
  - Matriz de layout ampliada: 48 modelos × (amostra padrão + estresse em Amplo/Maior/Máximo), verificando estouro de página/área útil, texto cortado por `line-clamp` e rodapé invadindo margem inferior. Matriz de PDF mantida em 48/48.
  - Evidências: `npm run verify` 111 testes/15 arquivos, typecheck/lint; layout 48×3 ok (4,8 min); PDF matrix 48/48 (1,9 min).
- `cfe1bde` **H (página web por categoria + transições):**
  - `web-model` desacoplado do PDF: **Capa → Sumário (somente com 2+ categorias) → uma página por categoria** com todos os itens (sem continuações artificiais). CTA do catálogo abre sumário (ou direto a categoria quando só há 1).
  - `WebCard`: transição direcional slide+fade (280 ms), barra de progresso e pontos animados, teclado ←/→, swipe existente, rolagem ao topo e `prefers-reduced-motion` desligando animações/transições.
  - Testes atualizados: `web-model` (1 categoria sem sumário; estresse 6 categorias/40 itens → 8 slides), matriz web 48 combinações (5 páginas), estresse 12 famílias, `web-card.spec.ts` e `visual.spec.ts`.
  - Evidências: `web-card` + `web-layout` 4/4 (3,6 min).
- `62c0c0a` **I (fechamento):**
  - README/RELATORIO atualizados com pesquisa de legibilidade, presets, página web e checkpoints F–I.
  - Capturas `docs/screenshots/` regeneradas (25), miniaturas `public/gallery/` regeneradas (48), `docs/examples/` (PDFs de exemplo e `previa-whatsapp.png`) atualizados.
  - Verificação: `npm run verify` 111 testes; `npm run test:db` 18 testes; `npm run build` ok; Playwright contra `next start` 22 passando + 1 pulado (visual opcional) — na primeira passada completa, `limits.spec.ts` e `password-reset.spec.ts` falharam por um `fetch failed` transitório do Supabase local e passaram ao reexecutar; captura visual 25 telas ok.

### Rodada de feedback visual (22/12/2026 — concluída)
- `14bea11` **A — capas fluidas:** herói flexível nas 12 famílias (cresce absorvendo a sobra; identidade e ações descem juntas, sem vão; volta ao tamanho mínimo no estresse), formas escalando proporcionalmente até um teto, Apetite em fluxo (foto flexível, 1 e 2 colunas), Confiança com overlap preservado; fixture `?fixture=short&scale=maximo` + teste de layout nos 48 modelos (vão ≤64px, rodapé na margem).
- `a0469e6` **B — catálogo com altura real:** `.tp-item` com `height: auto` (cards/bold/menu/linen; padding enxuto; barras do bold acompanham o conteúdo; margem de 10px por cartão no cards); `estimateCatalogItemHeight` no planejador (texto, foto, preço, variante e preset, conservador); `planCatalog` pagina somando alturas reais; testes unitários e de layout (cartões curtos ≤220px; estresse 48×3 sem estouro, teto de 20 páginas).
- `a6ee473` **C — foto contida + ajuste inline:** `overflow: hidden` no herói do Técnico (auditados os 12 wrappers; teste de zoom contido em 48 modelos); modal de capa só seleciona/baixa foto e fecha ao escolher; ajuste inline na aba Identidade com preview ao vivo no desktop e preview compacto do cartão no celular; E2E `editor-tweaks`/`upload` atualizados.
- `86162cc` **D — logo preenchendo o quadro:** `object-fit: cover` + `width/height: 100%` + padding 0 nos quadros quadrados/redondos das 7 famílias, no medalhão do Editorial, no selo de sumário/catálogo, no thumbnail do editor e no topo da web; logo larga 600×200 no E2E de upload e teste nos 48 modelos (`?logo=1`).
- **Segunda rodada de feedback visual (22/12/2026):** pills de categoria em `<p>` (Apetite/Delicado/Bairro/Confiança) restaurados com especificidade maior que o reset `.pdf-page p`; título do Urbano com `margin-top: 24px`; gap preço→botão 12px (CSS + `CTA_GAP`); estimativa do catálogo por fonte/caixa (tabelas medidas), coluna lateral calculada pelo preço+CTA (até 260px), verbo no CTA, descrição até 8 linhas (`tp-clamp-8`), fixture `caps` com 24 itens × descrição 160 em caixa alta; piso do herói do Delicado 340→314px. Verificação: `npm run verify` 118 testes; `npm run test:db` 18; build ok; Playwright 29 passando + 1 pulado.
- **Ajuste de catálogo (22/12/2026):** foto do item no catálogo do PDF/prévia de 88×88 para 160×160 px (CSS + `PHOTO_SIZE` no planejador) e alinhamento ao topo de `.tp-item`, `.tp-item__main` e `.tp-item__left` (foto, texto e preço/botão na mesma linha superior). Verificação: `npm run verify` 118 testes; build ok; Playwright 30 passando + 1 pulado.
- **E — fechamento:** `npm run verify` 118 testes/15 arquivos; `npm run test:db` 18/18; `npm run build` ok; E2E completo 30 passando + 1 pulado (visual opcional), após a segunda rodada de feedback, ajuste de catálogo e correções da revisão final (Apetite 1 coluna, estimativa em caixa alta/caps, cantos do Técnico, trava de upload no modal de capa e teto de herói com fixture minimal); capturas, miniaturas e exemplos regenerados; README/RELATORIO/planejamento atualizados; commits enviados ao GitHub.

---

## 3. Pesquisa e decisões de legibilidade do PDF

- **WCAG 2.2:** contraste 4,5:1 (texto normal) e 3:1 (texto grande/UI); texto redimensionável sem perda de conteúdo; sem rolagem horizontal.
- **Apple HIG:** corpo ~17 pt, mínimo ~11 pt para textos auxiliares.
- **Material 3:** `bodyLarge` 16 sp, `bodyMedium` 14 sp, `bodySmall` 12 sp.
- **Canva (cardápios):** 10–12 pt (~13–16 px).
- No celular, a página de 1080 px aparece com fator ≈0,361 em ~390 CSS px. O Amplo foi elevado para ~13 px equivalentes na descrição, ~11,6 px nas informações e ~11,9 px nos rótulos; Máximo chega a ~15–16 px nos textos essenciais.
- **Decisão:** o menor preset é o padrão e precisa ser legível; reduzir itens por página é aceitável; nenhum texto permitido pelo esquema pode ser cortado no teste de estresse máximo; fontes mais largas recebem ajuste fino por acabamento.

Tabela detalhada de tamanhos e fontes está no `README.md` (seção “Legibilidade no celular (pesquisa e metas)”).

---

## 4. Decisões de produto e UX já implementadas

- **Identidade:** descrição 120 caracteres inteira; frase de assinatura editável/ocultável só nos modelos que têm o espaço; foco/zoom da foto de capa refletido no PDF e na web; banco gratuito de 26 fotos (Unsplash) para capa e itens (não para logo), copiado para o bucket do cartão; logo maior; monograma automático.
- **Botões:** até 5 ativos no total (7 tipos + links livres com id próprio); Apetite 1/2 colunas (ímpar ocupa linha inteira); novo cartão nasce só com WhatsApp ligado; botão desligado não bloqueia PDF; validação amigável.
- **Informações:** horário, endereço com link e prévia embutida do Google Maps sob demanda (sem chave), observações; aba antes de Botões.
- **Catálogo:** até 6 categorias/40 itens; preço em reais (centavos, inputs naturais); descrição 160 sem corte; foto opcional; preço e botão à direita no PDF; chips por categoria na web; colapso/duplicação; `Pedir`/`Agendar` conforme verbo.
- **Contraste:** AA nos 48 acabamentos; botões primários accent/accentInk ≥4,5:1; `--accent-text` ≥3:1.
- **Página web:** snapshot manual; editar rascunho não altera o ar; atualizar/despublicar; uma página por categoria; transições e acessibilidade de teclado/movimento reduzido; URLs `/c/<slug>`.
- **PDF:** links reais (`wa.me`, `tel:`, `mailto:`, https, mapas, âncoras internas), 9:16, fontes incorporadas; sumário quando 2+ categorias e >1 página; sem cabeçalho órfão; teto 20 páginas.
- **Limites conhecidos/fora de escopo:** troca de família de fonte (cada modelo tem tipografia curada); seletor de mapa com geocodificação; QR Code; analytics; domínio próprio; rate limiting de PDF; backups automáticos (ver README/RELATORIO).

---

## 5. Arquitetura resumida

- `src/templates/layout-spec.ts`: dimensões da página (1080×1920), grade do catálogo, `catalogGridFor(scale)`.
- `src/templates/planner.ts`: plano puro de páginas do catálogo (cabeçalhos, continuação, teto de páginas).
- `src/templates/render-model.ts`: `CardRecord + URLs` → modelo de capa, sumário e catálogo com links resolvidos.
- `src/templates/families/*`: 12 famílias (tokens dos 4 acabamentos + capa + shells compartilhados); `families.css` + `editorial.module.css`.
- `src/templates/styles/document.css`: página, clamps, sumário/catálogo (variantes `linen`, `cards`, `menu`, `bold`).
- `src/templates/text-scale.ts`: fatores dos presets e variáveis CSS (`--text-scale`, `--catalog-scale`, `--catalog-item-height`).
- `src/templates/finish.ts`: tokens de acabamento + `accessibleAccentText`.
- `src/templates/fixtures/sample-cards.ts`: amostras por ramo + `buildStressContent`/`buildStressRecord`.
- `src/features/cards/*`: schema Zod/limites, defaults, normalize, links, formatação, assets (upload/stock), stock.ts (26 fotos), server/data.
- `src/features/editor/*`: EditorApp, autosave, PreviewStage, painéis (Modelo/Identidade/Informações/Botões/Catálogo), photo-dialog, cover-photo-adjuster, fields/HelpTip.
- `src/features/web-card/*`: `web-model.ts` (slides próprios da web) e `web-card.tsx`; CSS em `src/templates/web/web-card.css`.
- `src/features/publications/*`: slug, schema/snapshot, sync, data, server.
- `src/features/account/*`: exclusão de conta e limpeza de imagens.
- `src/lib/*`: Supabase client/server/admin, auth, PDF token/browser/render, clipboard.
- `supabase/migrations/`: `20261217000001_init.sql` (profiles, cards, limite 20 cartões, bucket privado `card-assets`, RLS Storage) e `20261218000001_card_publications.sql` (snapshots, slug único, RLS).
- `scripts/`: `pdf-smoke.ts`, `generate-gallery.ts`, `copy-fonts.mjs`, inspeção de PDF.
- `tests/` (Vitest) e `e2e/` (Playwright).

---

## 6. Como rodar e verificar (resumo; detalhes no README)

```powershell
npm install
npx supabase start
npx supabase db reset
Copy-Item .env.example .env.local
# preencher chaves do `npx supabase status -o env` e gerar PDF_RENDER_SECRET
npm run dev
```

- URL: http://localhost:3000
- Amostras: `/render-sample/<familia>/<acabamento>?fixture=stress&scale=amplo|maior|maximo` e `/web-sample/<familia>/<acabamento>`
- Testes: `npm run verify`; `npm run test:db`; `npx playwright test` (Edge/Chrome + Supabase local); `CAPTURE_UI=1 npx playwright test e2e/visual.spec.ts`; `npm run build`.

Última verificação registrada (22/12/2026): 118 testes unitários (15 arquivos), 18 de banco (3 arquivos), build ok, Playwright 30 passando + 1 pulado (visual opcional) contra o servidor local.

---

## 7. Rodada de feedback visual do usuário (CONCLUÍDA EM 22/12/2026)

> **Status:** os 5 problemas abaixo foram implementados e validados na rodada registrada na seção 2 (commits `14bea11`, `a0469e6`, `a6ee473`, `86162cc`). O texto original do plano fica registrado abaixo como referência das decisões aprovadas.

O usuário testou o PDF/página no app com o cartão “Lanchonete do Gordão” em vários modelos (Apetite, Urbano, Café, Técnico etc.), no preset **Máximo**, e reportou 5 problemas com capturas:

1. **Vão em branco nas capas:** o conteúdo (imagem + título + descrição) fica em cima, os botões/informações/rodapé ficam embaixo e sobra um vazio grande no meio (Apetite, Urbano, Café e outros). O Apetite piora porque a foto é `position:absolute` (760 px) e o corpo usa `padding-top: 600px` + `margin-top:auto` na identidade, desacoplando imagem e conteúdo. Mesmo com tudo em Máximo ainda sobra espaço; o espaço deve ser preenchido “descendo o resto do conteúdo”/“a parte de cima pode abaixar um pouco”.
2. **Cards do catálogo altos demais:** altura fixa de item por preset (360/430/460 px) aplicada a todos os cards, mesmo com 2–3 linhas de texto; sobra padding/vazio interno enorme (variantes `cards` e `bold`, ex.: Apetite e Técnico). “Os cards devem ocupar o espaço de conteúdo dentro deles, e não expandir além da conta.”
3. **Foto saindo do quadro no preview:** ao aumentar o zoom/ajustar a imagem no Técnico, ela escapa do espaço dedicado no preview; alguns wrappers de hero não têm `overflow: hidden` para o `transform: scale(zoom)`.
4. **Ajuste sem preview ao vivo:** no modal de ajuste só se vê o recorte da foto, não o cartão atualizando junto; o usuário precisa ver o preview simultaneamente durante o arrasto/zoom.
5. **Logo não quadrado com espaço interno:** logos largos dentro de quadros quadrados fixos com padding + `object-fit: contain` ficam pequenos e com área vazia ao redor (no thumbnail do editor e nos modelos). O logo deve preencher o quadro sem distorcer.

### Decisões aprovadas pelo usuário (respostas ao questionário)

- **Capa sem vão:** **Herói flexível** — a área da imagem/herói cresce até um teto para ocupar a sobra; título, descrição e botões descem juntos, sem vão no meio. No conteúdo máximo (teste de estresse) o herói encolhe até o tamanho mínimo atual.
- **Logo não quadrado:** **Cortar para preencher** — usar `object-fit: cover` com `width/height: 100%` nos quadros do logo (editor e 12 modelos), sem padding interno; sem distorção (pode recortar bordas do logo, escolha consciente do usuário). Monograma continua quando não há logo.

### Plano de execução detalhado

#### A. Capas fluidas nas 12 famílias (PDF + preview usam o mesmo CSS)
- Trocar alturas fixas de herói por área flexível: `flex: 1 1 auto`, `min-height` = tamanho atual (seguro para o estresse máximo), `max-height`/teto por família (absorve a sobra). Remover o `margin-top:auto` do bloco `.bottom` como único distribuidor (manter apenas como fallback); identidade e ações descem junto com o herói, sem vão central.
- **Apetite:** sair de foto absoluta + `padding-top: 600px` + `margin-top:auto` da identidade para layout em fluxo (flex/grade): palco da foto flexível (min ~420 px, max ~920 px), fade encontrando o conteúdo, identidade e bottom logo abaixo; vale para 1 e 2 colunas.
- **Formas fixas** (Noir oval, Delicado orgânico, Cristal recorte, Confiança faixa, Bairro círculo, Editorial arco, Forno círculo, Café polaroid): crescer o palco e escalar a forma proporcionalmente até um teto, mantendo composição e sem estourar no conteúdo máximo.
- **Testes:** manter a matriz de estresse 48 modelos × 3 presets; criar fixture de **conteúdo curto no preset Máximo** (ex.: 5 botões + catálogo, descrição curta, como o cartão do usuário) e verificar em todas as famílias que não há vão excessivo entre identidade e ações, que o rodapé respeita a margem e que o layout continua sem estouro. QA visual das 12 capas.

#### B. Catálogo com altura real do conteúdo
- CSS: remover `height` fixa de `.tp-item` e o `calc(var(--catalog-item-height) - 10px)` do variant `cards`; padding vertical enxuto; altura automática com mínimo suficiente para foto (88 px) / preço + CTA; barras laterais do variant `bold` acompanhando o conteúdo; margem dos cards sem compensação de altura fixa.
- **Planejador:** estimativa de altura **por item** (linhas de nome/descrição conforme largura disponível, variante, preset e fonte conservadora — incluindo Sora), paginando pela soma real; fallback seguro para não estourar. Atualizar `layout-spec.ts`/`planner.ts`/`render-model.ts` e testes de contagem de páginas.
- **Testes:** cartões com poucas linhas não podem ter sobra interna grande (verificação de altura do card vs. altura do conteúdo); conteúdo máximo de 160 caracteres continua sem corte/estouro em 48 modelos × 3 presets; atualizar `planner.test.ts`, `render-model.test.ts`, `layout.spec.ts`, `pdf-matrix.spec.ts`.

#### C. Ajuste de foto com preview ao vivo e imagem contida
- Auditar os 12 wrappers de foto de capa e garantir `overflow: hidden` + contenção do `transform: scale(zoom)` dentro do espaço dedicado (corrige o vazamento no Técnico e evita regressão nos demais).
- **Desktop:** ajuste inline na aba Identidade (arrastar/setas + zoom abaixo de Imagens), sem modal cobrindo o palco; o preview à direita atualiza ao vivo. Escolher do banco/upload continua em modal; ao confirmar, fecha e abre o ajuste inline.
- **Celular:** onde o preview não fica ao lado, abrir o ajuste com um preview compacto do cartão acima dos controles, sincronizado ao vivo.
- Atualizar `editor-tweaks.spec.ts` e `upload.spec.ts` para o novo fluxo; manter teclado/Esc/remoção.

#### D. Logo ocupando o quadro (recorte central)
- Remover padding interno dos quadros de logo nas 12 famílias e no thumbnail do editor; usar `object-fit: cover` com `width/height: 100%` (sem distorção; recorte central). Para logos muito largos, o recorte corta laterais conforme decisão do usuário; `overflow: hidden` no wrapper.
- **Teste:** enviar logo largo real e conferir no editor e nos modelos que a imagem preenche o quadro (sem faixa interna) e mantém a proporção sem distorção; monograma continua quando não há logo.

#### E. Validação e fechamento da próxima rodada
- `npm run verify`, `npm run test:db`, `npm run build`.
- Matriz de layout: estresse máximo 48 × 3 + fixture curto em Máximo (todas as famílias/finishes); matriz de PDF 48/48.
- E2E de editor/upload/jornada e suíte completa contra `next start`.
- Regenerar capturas `docs/screenshots/`, miniaturas `public/gallery/`, exemplos `docs/examples/` e atualizar `README.md`/`RELATORIO.md`; commit e push.

### Arquivos que devem ser tocados na próxima rodada
- `src/templates/families/families.css` e `src/templates/families/*/index.tsx` (capas fluidas, heróis, logos cover, overflow de imagens), `editorial.module.css`.
- `src/templates/styles/document.css` (itens do catálogo auto-height, variants cards/bold/menu/linen).
- `src/templates/layout-spec.ts`, `src/templates/planner.ts`, `src/templates/render-model.ts` (estimativa/paginação variável), `src/templates/text-scale.ts` (se remover `--catalog-item-height`).
- `src/templates/fixtures/sample-cards.ts` (fixture de conteúdo curto em Máximo).
- `src/features/editor/panels/identity-panel.tsx`, `photo-dialog.tsx`, `cover-photo-adjuster.tsx`, possivelmente `preview-stage.tsx`/`editor-app.tsx` (ajuste inline e preview).
- `tests/` e `e2e/` correspondentes; `README.md`, `RELATORIO.md`, `planejamento.md`; `docs/screenshots`, `public/gallery`, `docs/examples`.

---

## 8. Decisões operacionais e cuidados para continuar em outro computador

- **Segredos:** `.env.local`, `.superpowers/`, logs, `.next/`, `test-results/`, `node_modules/` não são versionados. No novo computador, copiar `.env.example` para `.env.local` e preencher as chaves do Supabase local/hospedado + `PDF_RENDER_SECRET` (ver README seção 3).
- **Banco:** as migrações SQL em `supabase/migrations/` criam tabelas, RLS, triggers, bucket privado `card-assets` e políticas; no local rodar `npx supabase db reset`; no hospedado `npx supabase link` + `npx supabase db push`.
- **Supabase local instável:** se `fetch failed` em testes de Auth/DB, conferir Docker/`npx supabase start` e reexecutar; é transitório (aconteceu uma vez na suíte completa, passou na reexecução).
- **Playwright:** configurado para canal `msedge`, com `webServer` `npm run dev` e `reuseExistingServer: true`; para testar produção, subir `next start` na porta 3000 com `ENABLE_SAMPLE_RENDER=1` (amostras) e rodar `npx playwright test`.
- **Trabalho direto em `main`:** decisão mantida; commits por checkpoint; usuário pediu push para `https://github.com/josemelao/virtual-card`.
- **Histórico reescrito antes do primeiro push:** o arquivo local `supabase/.temp/start-secrets/.../docker.env` (segredo gerado pelo Supabase local) tinha ficado em um commit antigo e bloqueou o push pelo secret scanning do GitHub. O histórico foi filtrado para remover `supabase/.temp/` de todos os commits; por isso os hashes atuais diferem dos exibidos em conversas anteriores e já estão atualizados neste documento e no `RELATORIO.md`.
- **Histórico detalhado de commits/testes:** ver `RELATORIO.md` (seções 8-10) e `README.md`.

---

## 9. Rodada P0 — feedback visual, movimento e acessibilidade (22/12/2026)

- **Status:** concluída e commitada em `1bd7c65` (tokens/diálogo), `31678b1` (loading/erro/progresso), `ff17d31` (FAQ/reveal), `fa527ce` (contadores/e-mail centralizados), `e9a504e` (feedback no editor) e commit de contraste/lint.
- **Movimento:** tokens e keyframes próprios em `globals.css`; diálogo/help-tip/abas/prévia/autosave/FAQ/reveal com animação real; `prefers-reduced-motion` respeitado; nenhum conteúdo escondido no SSR.
- **Roteamento:** `RouteProgress` + skeletons de carregamento nas rotas logadas + error boundaries.
- **Conteúdo:** contadores de modelos/famílias e e-mail de suporte derivados de `config/site.ts` + `config/brand.ts`.
- **Acessibilidade:** auditoria automática de contraste AA na landing (`a11y-contrast.spec.ts`), textos essenciais ≥12 px, foco/teclado preservados.
- **Evidências:** `npm run verify` 121 testes; `npm run test:db` 18; build ok; Playwright 36 passando + 1 pulado.
- **Próximo passo aprovado:** P1 (nova identidade “gráfica de bairro”, landing/builder e galeria `/modelos`), depois P2 (6 famílias novas/72 modelos) e P3 (registro de ideias premium, sem implementar).

---

## 10. Rodada P1 — nova identidade “gráfica de bairro”, landing e /modelos (22/12/2026)

- **Status:** implementada e validada (commit `feat(brand,site,ui): nova identidade grafica de bairro, landing com mini-builder e galeria de modelos`).
- **Identidade:** tokens em `src/config/theme.ts` espelhados em `globals.css` (papel/tinta/verde tinta + vermelhão `#AD3414` ajustado para contraste ≥4,5:1 inclusive sobre papel forte), Manrope como corpo e Fraunces como display, marca-carimbo (`BrandMark`/`icon.svg`), botões táteis com sombra offset, novos primitivos visuais (dialog/input/switch/badge/help-tip).
- **Landing:** header com menu mobile acessível, hero editorial com **mini-builder ao vivo** (nome + nicho, 3 capas renderizadas com templates reais), passos numerados sem cards, vitrine por nichos com capas reais e abas (Beleza, Serviços, Alimentação, Digital, Autônomos, Outros), encarte de recursos com imagens reais, ticker de públicos (pausa no hover, estático em reduced motion), FAQ editorial animado, CTA em bloco-carimbo e rodapé.
- **Galeria pública `/modelos`:** 72 modelos, fichas de filtro por nicho, busca, contagem dinâmica, preview em diálogo com troca de acabamentos por paleta, CTA que leva visitante a `/criar-conta?modelo=...` e logado a `/cartoes/novo?modelo=...`; wizard abre com o modelo pré-selecionado; sitemap inclui `/modelos`.
- **Auth/painel/editor:** AuthShell em split editorial sem blobs/Sparkles; AppHeader e CardsGrid com tinta, bordas e sombras de impressão; editor com palco “bancada de gráfica”, abas e prévia com o movimento do P0; contratos de teste preservados.
- **Decisões:** `Cuidado` usa `decoration: 'garden'` (o nome `arch` já pertence à Editorial, e o teste exige 18 motivos únicos); `Rota Móvel` usa a chave `rota-movel` e nome “Rota Móvel” para não colidir com a família `rota` já existente.

---

## 11. Rodada P2 — 6 famílias novas, 72 modelos e textos do modelo (22/12/2026)

- **Status:** implementada e validada; 48 modelos antigos intocados.
- **Novos segmentos:** `digital` (“Serviços digitais & criadores”) e `independent` (“Autônomos & a domicílio”) em `SEGMENTS`/`SEGMENT_LABELS`, wizard, filtros, rótulos de universo; migração `20261223000001_segments_expand.sql` amplia os CHECKs de `cards` e `card_publications` (teste de banco cobre inserção nos novos segmentos).
- **Famílias novas (4 acabamentos cada):** Pulso (Neon, Chrom, Sunset, Menta — catálogo `bold`), Estúdio (Galeria, Carvão, Sálvia, Areia — `linen`), Assinatura (Marinho, Borgonha, Pedra, Esmeralda — `menu`), Cuidado (Sereno, Lavanda, Areia, Noite — `cards`), Ateliê (Kraft, Barro, Linho, Tinta — `cards`), Rota Móvel (Laranja, Grafite, Azul, Verde — `bold`). Paletas ajustadas onde o contraste WCAG exigiu (ex.: vermelhão/acentos e tons de texto do Ateliê Barro).
- **Layouts e regras:** cada capa tem herói fluido com teto 1150px, identidade e bloco inferior com `margin-top: auto`, ações que esticam/encolhem, `data-density` (denso com 5+ botões/CTA ou textos longos), `data-name-size` (xl/lg/md), foto de capa opcional com foco/zoom (contida em quadro `overflow: hidden`), logo opcional em quadro fixo `cover` sem padding e fallback gráfico próprio (inclusive sem foto/logo). Catálogo e sumário reutilizam os shells existentes.
- **Textos do modelo (`modelTexts`):** campos `badge`, `kicker`, `tag`, `credential` e `highlight` no conteúdo (default seguro para cartões antigos via Zod/normalize, sem migração de banco); resolução tri-state por família; seção “Textos do modelo” na aba Identidade com dica, contador, ocultar ao apagar e “Restaurar padrão”; “CRP 00/00000” nunca é padrão (registro profissional nasce vazio); textos persistem ao trocar de família e vão para prévia, PDF e página web. Seção “Textos do modelo” não aparece nas 12 famílias antigas.
- **Web card:** novas decorações `wc--deco-pulse`, `wc--deco-collage`, `wc--deco-crest`, `wc--deco-garden`, `wc--deco-stamp` e `wc--deco-hazard` no fim de `web-card.css`, sem alterar as classes antigas.
- **Fixtures e artefatos:** amostras próprias para os 6 novos modelos (com fotos stock locais já existentes), `gallery:generate` gerou 72 miniaturas, fixtures curto/estresse/mínimo/caps funcionam nos novos universos.
- **Testes novos:** `tests/templates/model-texts.test.ts`, `tests/brand-tokens.test.ts`, `tests/site-content.test.tsx`, `tests/app-feedback.test.tsx`; E2E `landing.spec.ts`, `models-gallery.spec.ts`, `model-texts.spec.ts`, `new-models-dense.spec.ts` (24 novos em estresse@Máximo e short@Máximo com foto+logo+5 botões+catálogo) e matrizes existentes passando a iterar 72 modelos.
- **Observação:** o teste `new-models-dense` cobre exatamente o cenário pedido pelo usuário (imagens + máximo de botões + preset Máximo); as lâminas de QA dos 24 modelos em `stress@Máximo` foram geradas e revisadas visualmente antes do fechamento.

---

## 12. Correções pós-QA visual — botões, animação, densidade e tipografia (22/12/2026)

- **Status:** implementada e validada; corrige os problemas encontrados nos prints do usuário (botões “sumindo”, catálogo/validação, animação quebrada, mini-builder com card vazio, textos menores nos modelos novos e estouro no conteúdo máximo).
- **Botões/validação:** placeholder agora é claramente exemplo (`Ex.: ...`, mais claro e regular) e não se confunde com valor; ligar botão vazio foca o campo e mostra erro inline; faixa de status mostra quantos ativos estão prontos vs sem preenchimento; prévia exibe aviso “N botão(ões) sem dados”; aviso do catálogo diz se o WhatsApp está vazio ou inválido e o botão “Ir para Botões” foca o campo; diálogo de pendências nomeia o botão (WhatsApp, Ligar, Instagram, Site…). Publicação/PDF continuam validando, mas agora o motivo e o campo ficam explícitos.
- **Catálogo animado:** categorias e itens passam a usar um `Collapsible` próprio com Radix Accordion Content (`forceMount`) e animação por altura medida (`ui-collapse-open/close`), eliminando o “pulo” do grid aninhado.
- **Mini-builder:** as capas de trás agora são miniaturas reais do catálogo (sem card branco vazio); a capa da frente continua ao vivo.
- **Densidade automática em 3 níveis:** `computeCoverDensity` (normal/compact/packed) calcula pelo conteúdo real (botões+catalog, tamanho de nome/descrição/informações, preset) e `coverCssVars` aplica `--text-scale` efetivo. No máximo, a redução é de ~10% sobre o preset e **nunca abaixo do padrão Amplo** (1×).
- **Tipografia dos 6 novos:** alinhada ao padrão dos antigos (descrição 36px, botões 33px, informações 32px, categorias/selos 24px, rodapé 24px no Amplo, multiplicados pelo preset).
- **Adaptação dos 72:** `.tp-desc` sobe para até 5 linhas (sem “…” dentro dos 120 caracteres); ações ficam compactas (`min-height` 72/64) e, no `packed`, viram linhas únicas minimalistas; regra única para 2 colunas (catálogo sempre inteiro, último botão rápido inteiro quando ímpar); heróis reduzem o piso no denso e crescem para absorver sobra; rodapé aceita nome de 40 caracteres em até 2 linhas; informações mantêm o piso. Ajustes específicos para Estúdio (colagem ocupa o herói), Cuidado (arco maior), Ateliê e Assinatura (uma única composição foto + brasão sobreposto).
- **QA e testes:** `scripts/visual-qa.ts` (`npm run qa:visual`) gera lâminas normais e `stress@Máximo` das 18 famílias; `layout.spec.ts` agora detecta truncamento real por `line-clamp` (clone sem clamp), exige os 6 botões válidos e pisos de fonte no conteúdo máximo; novos unitários `density.test.ts` e E2E `editor-fixes.spec.ts` (placeholder, foco/erro inline, catálogo, diálogo nomeado e animação de colapso). Fixture de estresse atualizada com o texto largo/repetido do caso real.

---

## 13. Rodada P4 — colapso do catálogo, 2 colunas sem buracos, heróis/respiro e paginação do catálogo (23/12/2026)

- **Status:** implementada e validada; parte dos 8 prints do usuário + mockups aprovados em `C:/Users/PICHAU/.opencode/plan/comparativo-rodada-ajustes/`. Decisões: **não** abrir 2 colunas para todos — só os 5 modelos de grade (Apetite, Pulso, Cuidado, Ateliê, Rota Móvel) têm seletor e regra de pares/ímpar; os 13 de coluna única ficam como estão.
- **Bug 1 (colapso do catálogo):** item salvo montava `data-state=closed` com altura cheia (visualmente aberto) e `inert`, bloqueando cliques até fechar/abrir. Corrigido no CSS do `Collapsible`: fechado tem `height:0/opacity:0/pointer-events:none` como base (independente da animação desligada pelo Radix no mount); aberto anima com `backwards` e volta para `height:auto`; `aria-hidden` no fechado. E2E cobre reload, expandir/clicar e novo grupo.
- **Regra única de 2 colunas (`src/templates/shared/action-grid.ts`):** pares na ordem; ímpar → só a última rápida ocupa a linha inteira; catálogo sempre inteiro; primário deixa de ser forçado a linha inteira; `packed`, 1 coluna escolhida ou rótulo que não cabe em meia-célula (medido por fonte/peso/escala contra o chrome de 2 colunas) → cartão inteiro em 1 coluna, sem fonte menor e sem quebra. Aplicada nas 5 famílias; `.is-primary` deixou de forçar `grid-column` em Apetite/Ateliê/Rota Móvel. Chrome de 2 colunas no `density.css`. Seletor “Colunas dos botões” aparece nos 5 modelos via `supportsActionColumns` e some nos demais. Testes: `action-grid.test.ts` (6) e `e2e/action-grid.spec.ts` (2; 5 modelos × 3 presets × fixtures, linha 100% preenchida, rótulo em 1 linha, seletor por família).
- **Heróis/respiro (mockups aprovados):** Apetite imagem com teto 40% (`max-height: 768px`; 700 compact) e rodapé ancorado (corrigido `margin-top:10px !important` do denso que deixava 464px em branco no curto@Máximo); Confiança faixa 700px e foto 74%/máx. 520px (packed 56%/330px); Cuidado herói 640px e arco 480px em 100% da altura (packed 300px/100%); Pulso sem quebra no botão primário (2 colunas em 1 linha); Rota Móvel/Ateliê sem buraco. `layout.spec.ts` aceita respiro de até 480px abaixo da identidade somente quando o herói está no teto (`heroCapped`) e mantém ≤64px nos demais.
- **Paginação do catálogo:** `font-metrics.ts` novo (larguras reais ASCII a 1/10000 em das 11 fontes + kerning de pares em base64 varint para as 4 fontes de corpo); `CatalogEstimateContext` com `headingWeight`/`bodyWeight`; estimador mede preço/CTA reais (CTA chrome 68px), simula quebra por palavra (greedy) com letter-spacing do nome, sem clamps fixos de linhas e `SAFETY=1`; fonte efetiva trata `Baloo 2` → fonte do corpo (variável CSS sem aspas é inválida e herdava Manrope em Apetite/Bairro). Auditoria DOM: 72 padrão sem quebra evitável; estresse@Máximo pior excesso 5–8px (só folga); 0 estouros em 72 × (padrão + estresse 3 presets); caps@Máximo nos 28 `bold` sem estouro. Novos: `tests/templates/catalog-fit.test.ts`, `e2e/catalog-fit.spec.ts`; ajustados `planner.test.ts`, `render-model.test.ts` e o teto de herói no `layout.spec.ts`.
- **Evidências:** `npm run verify` 140/22; `npm run test:db` 19/3; `npm run build` ok; `layout.spec` + `catalog-fit` 11/11; `action-grid` 2/2; suíte Playwright completa **55 passando + 1 pulado** (o único ajuste pós-rodada foi a expectativa de vão do Cuidado em `new-models-dense`, atualizada para `heroCapped` e revalidada 2/2); `qa:visual` regenerado e revisado; 24 miniaturas atualizadas (6 famílias alteradas) e 48 restauradas de HEAD; screenshots recapturadas; PDFs de exemplo atualizados. Handoff: `2026-12-23-handoff-p4-ajustes-layout.md`.

---

## 14. Ajuste pós-P4 — mini-builder em celular e 2 colunas explícitas (23/12/2026)

- **Status:** implementado e validado localmente.
- **Mini-builder da landing:** `HeroLiveBuilder` trocou o leque de 3 capas inclinadas por um **mockup de smartphone** (CSS) com um único preview ao vivo em tela 9:16 contida (`data-phone-mockup`/`data-phone-screen`); sem cortes nem overflow em desktop/celular. Input de nome, abas de nicho, selo “Prévia ao vivo”, CTA e contratos de teste preservados.
- **Colunas dos botões:** `actionColumns: 2` explícito agora é autoritativo em `action-grid.ts`: nunca vira 1 coluna; reduz o rótulo em até 10% (`--action-label-scale`, piso 0,9) e depois permite 2 linhas (`tp-clamp-2`); `1` força coluna única; `null` mantém o padrão automático do modelo. `packed` não sobrescreve a escolha explícita (`data-action-two`). Clique em “2 colunas” com valor `null` passou a gravar `2`.
- **Testes:** `tests/templates/action-grid.test.ts` (novos casos de 2 colunas explícitas, escala e quebra), `e2e/action-grid.spec.ts` (editor clicando 2 colunas com rótulo longo no Máximo + amostras `columns=2` em padrão e `stress@Máximo`) e `e2e/landing.spec.ts` (mockup de celular contido).
- **Evidências:** `npm run verify` 143 testes/22 arquivos; `action-grid` 4/4; `landing` 6/6; migração `20261223000001_segments_expand.sql` aplicada no Supabase local. Handoff: `docs/historico/handoffs/2026-12-23-handoff-mini-builder-colunas.md`.

---

## 15. Acabamento das novas identidades na página web e fontes (23/12/2026)

- **Status:** implementado e validado localmente.
- **Heróis das 6 novas identidades:** `web-card.tsx` ganhou marca/emblema, selo, kicker, registro, etiqueta, frase, destaque e fallbacks; `web-card.css` ganhou `.wc-hero--pulse/collage/crest/garden/stamp/hazard` (mídia preenchendo o herói, molduras/decorações e sem os vãos de ~160px). As 12 identidades antigas foram preservadas.
- **Fontes da capa:** removida a regra `.wc--cat-bold .wc-name` (que forçava fonte do corpo, peso 800 e caixa alta em Pulso/Cristal/Rota/Técnico/Urbano/Rota Móvel); adicionada forma explícita para Rota. `Baloo 2`/`Plus Jakarta Sans` são citados com aspas **apenas nas variáveis da página web**, corrigindo Apetite/Bairro sem mexer no PDF.
- **Testes:** novo `e2e/web-decoration.spec.ts` (2 casos) + `verify` 143, `web-layout` 3/3 e `web-card` 1/1. Handoff: `docs/historico/handoffs/2026-12-23-handoff-web-novas-identidades-fontes.md`.
