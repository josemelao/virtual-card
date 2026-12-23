# P1 — Nova identidade visual (anti-“cara de IA”), landing, /modelos e builder

> **Para quem for executar:** REQUIRED SUB-SKILL: `executing-plans` + `test-driven-development`. Depende do P0 concluído (tokens de movimento, dialogs, loading/erro/progresso, FAQ/reveal, contadores dinâmicos). Commits por task.

**Goal:** trocar a estética “template de IA” (bege + verde + pills + blobs + cards flutuantes) por uma identidade própria **“gráfica de bairro”** (papel/tinta/vermelhão, carimbo/selo, tipografia editorial, assimetria, sombras de impressão), redesenhando landing, auth, painel e editor com movimento perceptível, mantendo 100% dos fluxos, IDs, aria-labels e os 48 modelos atuais intactos.

**Architecture:** tokens novos em `globals.css` + `src/config/brand.ts`; novos primitivos e seções da landing em `src/components/site/*`; página pública `/modelos` server + client gallery; componentes de UI (`button`, `dialog`, `input`, etc.) e páginas logadas re-estilizados por classes Tailwind/utilitários sem alterar contratos de teste; prévia do editor usa o mesmo `RenderPage`/`ScaledPage` com dados de exemplo para um mini-builder ao vivo no herói. Sem dependências novas.

**Spec:** item 3 do diagnóstico aprovado (direção de arte “gráfica de bairro” + sistema de movimento) + pedido de “cara nova no site” e feedback visual do usuário (22/12/2026).

## Global Constraints
- Todos os contratos E2E atuais valem (ver plano mestre). Nunca renomear labels/IDs/aria-labels sem atualizar o teste correspondente no mesmo commit.
- Nada de tocar nos 12 templates existentes (`src/templates/families/**`, `document.css`, `web-card.css`, `render-model.ts`). A vitrine da landing usa os thumbnails reais `/gallery/*.webp`; o mini-builder do herói renderiza os templates existentes sem alterá-los.
- **Lista de proibições anti-IA** (não usar no código novo): badge com `Sparkles`; blobs `blur-3xl` decorativos; grade de pontos em seção inteira; trio de cards rotacionados com sombra + barra de estatísticas; 3 cards de passos com ícone Lucide em quadradinho; lista de features com ícones em tiles; card CTA com gradiente verde; excesso de `rounded-full` em tudo; eyebrows em maiúsculas em todas as seções. Substituir por composições editoriais assimétricas, bordas de tinta, sombras offset de impressão e selos/carimbos próprios.
- Movimento: usar tokens do P0; nenhuma animação pode esconder conteúdo no SSR; respeito a `prefers-reduced-motion`.
- Atualizar testes de landing (`e2e/public.spec.ts`) de forma consciente e adicionar testes para o mini-builder, abas de nicho, `/modelos` e pré-seleção no wizard.

---

### Task 1.1 — Marca, paleta e tipografia (“gráfica de bairro”)

**Files:**
- Modify: `src/app/globals.css` (`@theme inline` e `:root`: novos tokens)
- Modify: `src/app/fonts.css` (manter `Manrope` e `Fraunces`; remover `Inter` se não usado após trocar `--font-sans` e Toaster)
- Modify: `src/app/layout.tsx` (Toaster `fontFamily: 'Manrope, sans-serif'`)
- Modify: `src/components/brand/logo.tsx` (novo `BrandMark` + `Logo`; props `href/tone/compact/className` mantidas)
- Modify: `public/icon.svg`
- Modify: `src/components/ui/button.tsx` (variantes com nova identidade; nomes das variantes e tamanhos preservados: `primary`, `secondary`, `outline`, `ghost`, `danger`, `soft`, `sun`; tamanhos `sm/md/lg/icon`)
- Create: `src/components/site/stamp.tsx` (selo visual reutilizável; opcional `label`, `tone`, `className`)
- Create: `src/components/site/print-divider.tsx` (linha dupla/ponteado/ticket) — opcional
- Create: `tests/brand-tokens.test.ts` (unit: contraste dos novos tokens de texto/fundo ≥4.5; `brand.name` inalterado etc.)

**Decisão de tokens (valores iniciais a validar por contraste):**
- `--color-paper: #F3EBDD` (papel levemente mais quente); `--color-paper-strong: #E7DBC7`; `--color-surface: #FFFDF7`; `--color-ink: #1B1713`; `--color-ink-soft: #3D352C`; `--color-muted: #5E5549`; `--color-line: #D7CBB7`;
- `--color-accent: #1F5B4B` (verde tinta, identidade preservada); `--color-accent-strong: #153F34`; `--color-accent-soft: #D7E7DF`;
- `--color-vermilion: #D9512F` (novo acento de marca, substitui `coral` em destaques e ações pontuais); `--color-vermilion-soft: #F7DDD2`;
- `--color-sun: #E9B33F`; `--color-sage: #A9B7A0`; `--color-danger`/`danger-soft` atuais;
- Sombras: `--shadow-card: 0 1px 0 rgba(27,23,19,.08), 0 14px 28px -20px rgba(27,23,19,.35)`; `--shadow-print: 4px 4px 0 var(--color-ink)`; `--shadow-float` mais seco.
- Tipografia: `--font-sans: "Manrope", ...`; `--font-display: "Fraunces", ...` (manter); novos utilitários `.font-display` existentes continuam. Ajustar `body` para `font-optical-sizing:auto`.
- **BrandMark novo:** selo/carimbo — quadrado arredondado (rx 14) com contorno grosso de tinta, cartão interno com faixa de papel e um "carimbo" circular (iniciais/estrela de 4 pontas em vermelhão) no canto; variante `tone=light`. Atualizar `public/icon.svg` com a mesma geometria. Não usar o antigo retângulo com 3 linhas estilo “cartão de crédito genérico”.
- **Button:** `primary` = fundo `ink` (ou `accent-strong`) com texto paper e sombra offset 2px que “afunda” no `active` (`active:translate-x-[2px] active:translate-y-[2px] active:shadow-none`), ou accent verde conforme contraste; `secondary` = `surface` com borda `ink/15` e sombra sutil; `sun` = `sun` com texto ink; `ghost` igual; raio `rounded-xl` (12px) no lugar de `rounded-full` — exceto onde o layout específico pedir pill (atualizar overrides `rounded-full` nas páginas afetadas). Aparência tátil de “botão de gráfica”.

**Steps:**
- [ ] 1. Criar `tests/brand-tokens.test.ts` com função de contraste (copiar helper de `contrast.test.ts`) afirmando: `ink/paper ≥ 7`, `ink/surface ≥ 7`, `muted/paper ≥ 4.5`, `muted/surface ≥ 4.5`, `paper/accent ≥ 4.5`, `accent-ink?` (definir par usado em botões), `paper/vermilion ≥ 4.5`, `ink/sun ≥ 7`. Rodar → **FAIL** (tokens ainda não existem/`import` falha). Exportar os tokens também como objeto TS em `src/config/theme.ts` (single source of truth para testes) e espelhar em `@theme inline` no CSS (com comentário “manter em sincronia”).
- [ ] 2. Implementar tokens/theme, `Logo`/`BrandMark`, `icon.svg`, `Button`, `fonts.css`/`layout.tsx`; rodar teste: **PASS**.
- [ ] 3. Rodar `npx playwright test e2e/public.spec.ts e2e/public.spec.ts` (landing ainda não redesenhada, mas tokens/fonte já mudam) e `e2e/auth`/public; corrigir qualquer quebra visual/contraste. Atualizar `tests/brand.test.ts` se importar algo alterado.
- [ ] 4. Commit: `feat(brand): tokens, marca-carimbo e tipografia da nova identidade`.

**Review Focus:** contraste dos tokens em todos os usos (texto paper sobre accent/vermilion, sun com ink); `Button` não pode perder `disabled`/focus; `Logo` com `compact`/`tone` continua usado no AppHeader/AuthShell.

---

### Task 1.2 — Primitivos visuais do app (dialog, inputs, switch, help-tip, badge)

**Files:**
- Modify: `src/components/ui/dialog.tsx` (visual: borda `ink/15`, sombra offset/float, cantos 20px, overlay `ink/50`; manter animações P0)
- Modify: `src/components/ui/input.tsx`, `textarea.tsx`, `label.tsx`, `switch.tsx`, `badge.tsx`, `help-tip.tsx`, `spinner.tsx`
- Modify: `src/components/ui/button.tsx` se necessário
- Modify: `e2e/motion.spec.ts` / `editor-tweaks.spec.ts` apenas se seletores visuais mudarem (não devem)
- Create: `tests/ui-primitives.test.tsx` (opcional: render `Button`/`Badge` com classes esperadas; se jsdom de Radix for custoso, cobrir por E2E)

**Detalhes:** inputs com `bg-surface`, `border-ink/15`, `focus-visible:border-accent`, `rounded-xl`, altura atual; switch com cor `accent` e thumb animado; help-tip popover com papel `surface`, borda tinta, sombra offset, seta; badge com variantes `tone` mantidas (`accent`, `outline`, etc. — conferir usos). Não mudar `id`, `aria-label`, `name` ou estrutura de foco.

**Steps:**
- [ ] 1. Snapshot/grep de contratos: `grep -R "<Input\|<Textarea\|<Switch\|<Badge\|<HelpTip" src` para mapear usos; rodar E2E de fumaça (`editor-tweaks`, `public`, `upload`) como baseline.
- [ ] 2. Aplicar novos estilos; rodar `npm run verify` + E2E de fumaça: **PASS** sem atualizar testes (se algum falhar por seletor, ajustar mantendo comportamento).
- [ ] 3. Commit: `feat(ui): primitivos visuais da nova identidade (dialog, inputs, badges, help tip)`.

---

### Task 1.3 — Nova landing (anti-IA) com mini-builder ao vivo, abas de nicho e revelações

**Files (criar em `src/components/site/`):**
- `landing-header.tsx` (client: header sticky com logo-carimbo, nav, CTA; menu mobile em sheet/dropdown acessível com animação)
- `hero-live-builder.tsx` (client: input “Nome do seu negócio”, chips de nicho, 3 capas renderizadas ao vivo — ver abaixo)
- `hero.tsx` (composição editorial assimétrica)
- `niche-rail.tsx` (client: abas de nicho Beleza / Serviços / Alimentação / Outros, que trocam a fileira horizontal de modelos da vitrine; indicador deslizante; setas/scroll com snap)
- `steps-band.tsx` (faixa editorial numerada, sem cards)
- `features-spread.tsx` (bento/encarte impresso com imagens reais: PDF no celular, página web, botões; sem tiles de ícones)
- `audience-strip.tsx` (marquee/ticker CSS com pausa em hover e `prefers-reduced-motion: reduce` → estático; nomes de nichos incluindo os novos quando P2 chegar)
- `faq-accordion.tsx` (reutilizar P0; estilizar como lista editorial com divisórias)
- `final-cta.tsx` (bloco tipo “ingresso/selo impresso”, sem card gradiente)
- `site-footer.tsx`
- Modify: `src/app/page.tsx` (compor as seções; exportar metadata novo com contadores dinâmicos `MODEL_COUNT`/`FAMILY_COUNT`; OG image nova se desejado `/og/landing.png` gerada por script)
- Modify: `src/app/globals.css` (utilitários `.paper-grain`, `.print-shadow`, `.ticket-edge`? manter leves)
- Modify: `e2e/public.spec.ts` (novos textos/estruturas + novos testes)

**Mini-builder ao vivo (`hero-live-builder.tsx`) — especificação técnica:**
- Client component; estado `name` (default “Studio Íris”), `niche` (`beauty|services|food|other`) e `category` correspondente.
- Usa os dados de exemplo existentes: `buildSampleRecord(universe, familyKey, finishKey)` e `SAMPLE_ASSET_URLS` de `@/templates/fixtures/sample-cards` (arquivo é puro TS, seguro no client; importar só o necessário) + `buildCardRenderModel` + `RenderPage` + `ScaledPage`.
- 3 cartões empilhados/rotacionados: principal (escolhido pelo nicho: beauty `editorial/marfim`, services `confianca/marinheiro`, food `apetite/brasa`, other `bairro/amarelo`), atrás `bairro/amarelo` e `noir/onyx` (ou conjunto por nicho). Ao digitar, substituir `content.businessName` (limite `LIMITS.businessName`) e `categoryLabel`; renderizar capa ao vivo. `useMemo` para não reconstruir a cada tecla? (reconstrução é barata; memoizar por `name`/`niche`).
- Performance: `ScaledPage` com `fit="contain"` em container de altura fixa (ex.: palco 560px desktop, 420px mobile); carregar apenas no client (não causa hydration mismatch: estado inicial determinístico; `ScaledPage` só mede após mount).
- Acessibilidade: input com `<label>` visível “Qual o nome do seu negócio?”; `aria-live="polite"`? não para cada tecla (evitar barulho); os cartões de preview têm `aria-hidden="true"` via `ScaledPage`.
- No submit/CTA: link para `/criar-conta?nome=<encoded>` (opcional pré-preencher? apenas CTA “Criar meu cartão grátis”). Não bloquear.
- **Teste E2E (em `public.spec.ts` ou `e2e/landing.spec.ts`):** preencher input com “Ateliê da Praça” e afirmar que `.pdf-preview-scaler` no herói contém “Ateliê da Praça”; trocar aba de nicho e afirmar que a capa principal muda (ex.: `data-family`/texto esperado); verificar que o link CTA leva a `/criar-conta`; em viewport mobile o input e a prévia continuam visíveis sem overflow horizontal.

**Estrutura da página (substitui a atual):**
1. Header (logo-carimbo, nav: Como funciona · Modelos · Recursos · Dúvidas, CTA “Criar cartão grátis”).
2. Hero editorial assimétrico: coluna esquerda com eyebrow curto, H1 “Seu negócio na tela de quem importa.” (manter frase para SEO/identidade, mas sem `Sparkles`/pílula), parágrafo direto, CTA primário + link “Ver os N modelos” (para `/modelos`, não âncora; o teste atual de âncora deve ser atualizado), mini-builder na coluna direita com selo “prévia ao vivo”. Remover barra de estatísticas; no lugar, uma linha de “3 nichos · 18 estilos · 72 modelos” discreta (dinâmica) ou nada.
3. “Como funciona” — faixa com 3 passos numerados grandes, linha pontilhada de gráfica, sem cards.
4. Vitrine “Modelos” — abas de nicho + trilho horizontal (scroll-snap) com capas reais `/gallery/*.webp` (4–6 por nicho), setas, link “Ver todos os modelos” → `/modelos`. Sem seção escura gigante; pode usar fundo `ink` com recorte de papel (1 bloco escuro no máximo).
5. Recursos — composição editorial em 2 colunas com imagens reais (capa de exemplo + mini mock de página web/PDF), tipografia forte, sem tiles de ícones.
6. Para quem é — ticker/marquee de nichos (incluindo frases “atende em domicílio”, “serviços digitais”) ou lista em duas colunas com selos; sem chips arredondados iguais.
7. Dúvidas — `FaqAccordion` estilizado, 6 perguntas atuais (atualizar resposta de preço quando P2/pricing mudar? manter “nesta fase é gratuito”).
8. CTA final — bloco “ticket/carimbo” escuro com borda pontilhada, tipografia grande, sem gradiente/blob; botão sun/vermilion e “Já tenho conta”.
9. Footer — logo-carimbo, links atuais (Produto/Legal) e frase atual do rodapé (“Feito para negócios do bairro” — teste `public.spec` usa; manter ou atualizar teste).

**Testes a atualizar/criar em `e2e/public.spec.ts` (e `e2e/landing.spec.ts`):**
- H1 visível (manter texto “Seu negócio na tela de quem importa”); CTA “Criar meu cartão grátis” visível.
- `#como-funciona`, `#modelos`, `#recursos`, `#duvidas` presentes; contagem de imagens da vitrine ≥ 12 (ou número definido no trilho; usar `data-showcase-card` para escopo).
- Mini-builder ao vivo (teste novo acima).
- Abas de nicho mudam cartões (teste novo).
- FAQ `[data-faq-item]` = 6, abre/fecha/teclado (P0).
- Link “Ver os N modelos” aponta para `/modelos` (atualizar teste que esperava `#modelos`); manter link interno “Modelos” no header apontando `#modelos` para âncora.
- Sem overflow horizontal em 390px (`document.documentElement.scrollWidth <= innerWidth + 1`).
- `e2e/visual.spec.ts`: capturas 01/02/12 etc. podem precisar de ajustes de seletores se textos mudarem (manter fluxos; revisar screenshots).

**Steps:**
- [ ] 1. Escrever/atualizar os testes acima antes da implementação (rodar → FAIL).
- [ ] 2. Implementar componentes/site e montar `page.tsx`; ajustar metadata/OG; rodar `npx playwright test e2e/public.spec.ts e2e/landing.spec.ts` → PASS.
- [ ] 3. Rodar `npx playwright test e2e/motion.spec.ts` (reduced motion) e `npm run verify`.
- [ ] 4. Commit: `feat(site): nova landing editorial com mini-builder ao vivo e vitrine por nicho`.

**Review Focus:** performance/hydration do mini-builder (sem mismatch; `ScaledPage` só renderiza após medir); acessibilidade do input/abas (`role=tablist`/`aria-selected`/teclado ←→); nenhum conteúdo invisível sem JS; imagens da vitrine com `loading=lazy`, width/height; atualizar `e2e/public.spec.ts` sem mascarar regressões.

---

### Task 1.4 — Galeria pública `/modelos` + pré-seleção no wizard

**Files:**
- Create: `src/app/modelos/page.tsx` (server; metadata title/description/canonical/OG; busca dados de `listGalleryModels` + `FAMILIES`/`FINISH_TOKENS`; renderiza `<ModelsGallery />`)
- Create: `src/components/site/models-gallery.tsx` (client)
- Create: `src/components/site/model-preview-dialog.tsx` (client; modal com capa grande, nome, descrição, `Combina com`, 4 acabamentos clicáveis com swatch, CTA “Usar este modelo” → `/criar-conta?modelo=<family>:<finish>`)
- Modify: `src/app/sitemap.ts` (incluir `/modelos`)
- Modify: `src/app/(app)/cartoes/novo/page.tsx` (ler `searchParams` e passar `initialModel` ao wizard)
- Modify: `src/features/gallery/new-card-wizard.tsx` (props opcional `initialModel?: { familyKey: string; finishKey: string; segment: Segment }`; na montagem, se válido, define segment/family/finish e abre o modal de confirmação; se usuário logado, CTA “Usar este modelo” do modal cria o cartão direto como hoje)
- Create: `e2e/models-gallery.spec.ts`

**Detalhes de UI:** grade editorial de capas 9:16 (2 col mobile, 3–4 desktop, 6 em telas grandes), filtros em “fichas” de gráfica (não pills): nicho (Todos, Beleza, Serviços, Alimentação, Outros; em P2 adicionar Digital/Autônomos), busca por nome, ordenação sutil; contagem dinâmica; estado vazio; animação de entrada em stagger leve (CSS). Cada card é um `<button>`/link com `aria-label="Ver modelo X Y"` (o mesmo usado no wizard, mas escopar no teste `main`). No modal, `DialogTitle`, foco, Esc, setas para trocar acabamento (opcional). O CTA leva à criação de conta com query `modelo=family:finish`; na página de cadastro, opcionalmente exibir badge “Modelo selecionado: X” (simples: ler searchParams na página `/criar-conta` e mostrar texto; não pré-preencher campos obrigatórios).

**Testes (`e2e/models-gallery.spec.ts`):**
- Visitante abre `/modelos`; vê pelo menos `TOTAL_MODELS` capas? (72 no P2) — filtrar por “Beleza e estética” reduz para 16; busca “Noir” mostra famílias correspondentes; abrir “Ver modelo Editorial Marfim”; alternar acabamento; CTA “Usar este modelo” navega para `/criar-conta?modelo=editorial:marfim` (ou `/cartoes/novo?modelo=...` se logado; definir: público sempre `/criar-conta?modelo=`; logado `/cartoes/novo?modelo=`? Simples: CTA detecta sessão? page server pode checar `getUser`; passar `isLoggedIn` e montar href adequado).
- Logado: `/cartoes/novo?modelo=bairro:amarelo` abre wizard com segmento correto e modal “Usar este modelo” já aberto com Bairro Amarelo; clicar “Usar este modelo” cria o cartão e vai ao editor com família `bairro`/`amarelo` (verificar na prévia `data-family` ou rota).
- Mobile 390px sem overflow horizontal; modal acessível por teclado.

**Steps:**
- [ ] 1. Escrever `e2e/models-gallery.spec.ts` → FAIL.
- [ ] 2. Implementar `/modelos`, galeria, modal, sitemap, prefill do wizard/cadastro; rodar teste → PASS; rodar `e2e/journey.spec.ts` (fluxo de galeria existente intacto).
- [ ] 3. Commit: `feat(site): galeria publica de modelos com filtros, preview e pre-selecao no wizard`.

---

### Task 1.5 — Auth, painel e conta com a nova identidade

**Files:**
- Modify: `src/components/auth/auth-shell.tsx`, `form-parts.tsx`, `login-form.tsx`, `signup-form.tsx`, `password-forms.tsx`, `password-input.tsx`
- Modify: `src/components/app/app-header.tsx`
- Modify: `src/app/(auth)/*/page.tsx` (títulos/links se necessário, sem mudar labels de campos/botões testados)
- Modify: `src/app/(app)/cartoes/page.tsx` (estado vazio), `src/features/dashboard/cards-grid.tsx`, `src/app/(app)/conta/page.tsx`, `src/features/account/account-forms.tsx`
- Modify: `e2e/visual.spec.ts` apenas se necessário; manter todos os seletores de `journey`, `upload`, `limits`, `password-reset`.

**Detalhes anti-IA:**
- `AuthShell`: substituir blobs/dots/curvas por split editorial: painel esquerdo em papel/tinta com selo-carimbo grande, grade tipográfica, 2–3 capas reais inclinadas com sombra impressa (sem blur), lista de bullets com números/linhas; `SampleCard` pode ser removido ou repensado como “ficha de gráfica”; usar `brand.supportEmail` (já corrigido no P0).
- Header do app: logo-carimbo, nav com indicador ativo em tinta (sem pílulas acinzentadas), avatar quadrado arredondado, botão sair com feedback hover; manter `aria-label="Sair da conta"`, links “Meus cartões”/“Conta”/“Cartões”.
- Painel (`cards-grid`): preservar `aria-label` de ações (`Editar`, `Baixar PDF de`, `Duplicar`, `Excluir`), estrutura de botões e toasts; mudar só classes visuais (cards de capa com sombra offset, ações em linha tipo “etiqueta”), hover com leve elevação e foco visível.
- Conta: formulários com cartões de papel/linha, sem mudar labels/ids/confirmações (`EXCLUIR`).

**Testes:** `npx playwright test e2e/journey.spec.ts e2e/upload.spec.ts e2e/limits.spec.ts e2e/password-reset.spec.ts e2e/visual.spec.ts` (visual só com CAPTURE_UI). Nenhum teste existente deve precisar de mudança (a não ser visual spec).

**Steps:**
- [ ] 1. Rodar os E2E acima como baseline (passando).
- [ ] 2. Aplicar restyle por arquivo; rodar `npm run verify` + E2E citados → PASS.
- [ ] 3. Commit: `feat(ui): nova identidade em auth, painel e conta`.

---

### Task 1.6 — Builder/editor: chrome “bancada de gráfica” + movimento (sem quebrar fluxos)

**Files:**
- Modify: `src/features/editor/editor-app.tsx` (header, tabs, moldura do painel, aside de prévia)
- Modify: `src/features/editor/preview-stage.tsx` (palco com papel/tinta, controle de zoom, transições P0)
- Modify: `src/features/editor/panels/{model,identity,info,actions,catalog}-panel.tsx` (apenas classes visuais; manter IDs/aria/labels/textos)
- Modify: `src/features/editor/{fields,help-tip,photo-dialog,cover-photo-adjuster,share-card-dialog,issues-dialog}.tsx` (visual conforme nova identidade)
- Create: `src/components/ui/segment-tabs.tsx`? opcional; manter estrutura atual de tabs (testes usam `role=tab`, `data-tab`, `data-tab-indicator`).
- Modify: `e2e/visual.spec.ts` (novas capturas), `e2e/editor-tweaks.spec.ts` só se algum seletor visual mudar (idealmente nenhum).

**Direção de UI/UX do builder:**
- Tabs: manter pílula deslizante (já testada), reposicionar cores para `ink`/`accent` com indicador em vermelhão ou verde; contraste AA; manter altura/área de toque ≥44px e textos ≥11.5px (12px ideal).
- Painel: fundo `surface` com borda de tinta 1px e sombra offset discreta; cabeçalhos `PanelIntro` com numeração de seção (“01 · Identidade”) ou etiqueta de gráfica; reduzir raios gigantes (`rounded-[28px]` → `rounded-[18px]`).
- Inputs/cards internos: `bg-paper/50` → `bg-paper/40` com borda `line`; estados de foco visíveis; switches/acordeões com animação existente/ nova.
- Header do editor: hierarquia clara (voltar, nome do cartão, status salvo, Publicar/Link, Prévia mobile, Baixar PDF); manter textos/aria atuais.
- **Feedback extra desejado:** ao clicar “Baixar PDF”/“Publicar”, estado de carregamento visível (spinner já existe; adicionar texto “Gerando PDF…” já existe; garantir que o botão mostre progresso e não trave); ao alternar modelo/acabamento, a prévia re-renderiza com transição rápida (P0); ao abrir a prévia mobile, sheet com slide-up (P0) e botão fechar com área de toque 44px.
- **Opcional (se couber na task, sem risco):** botão de alternância “PDF / Página web” na prévia usando `WebCard` + `buildWebCardModel` (verificar assinatura em `src/features/web-card/web-model.ts`); se o custo/risco for alto, deixar para plano futuro e registrar como minor. Não obrigatório para aceite do P1.
- **Contratos:** não mudar `data-*` do editor, textos de botões testados (“Baixar PDF”, “Publicar”, “Link”, “Prévia”, “Tudo salvo/Salvo às”, “Gerando PDF…”), labels de campos (`Nome do negócio`, `Categoria ou especialidade`, `Descrição curta`, `Frase de assinatura`, `Tamanho dos textos`, `Enviar logo`, `Escolher foto`, `Ajustar / Trocar`, `Remover`, etc.), roles.

**Testes:** `npx playwright test e2e/editor-tweaks.spec.ts e2e/catalog-tweaks.spec.ts e2e/upload.spec.ts e2e/journey.spec.ts e2e/limits.spec.ts e2e/motion.spec.ts` — todos devem passar sem alterações de seletor. `e2e/visual.spec.ts` atualizado/regenerado.

**Steps:**
- [ ] 1. Baseline dos E2E do editor passando.
- [ ] 2. Restyle + pequenos ajustes de motion/UX; rodar E2E acima → PASS.
- [ ] 3. Commit: `feat(ui): builder com estetica de bancada e feedback visual consistente`.

---

### Task 1.7 — Fechamento P1 (validação, artefatos, docs)

- [ ] `npm run verify` (lint/typecheck/unit), `npm run test:db`, `npm run build`.
- [ ] `npx playwright test` completo (todos os 48 modelos, PDF 48/48, web 48/48, novos testes de landing/modelos/motion/a11y).
- [ ] `CAPTURE_UI=1 npx playwright test e2e/visual.spec.ts` e copiar `test-results/screens/*.png` para `docs/screenshots/` (revisar cada captura; atualizar `visual.spec.ts` se necessário).
- [ ] `npx playwright test e2e/journey.spec.ts e2e/web-card.spec.ts` → copiar artefatos para `docs/examples/`; `npm run gallery:generate` (capa dos 48 modelos existentes não deve mudar visualmente; conferir diff).
- [ ] Atualizar `README.md` (nova identidade, movimento, `/modelos`, contadores dinâmicos, screenshots/testes), `RELATORIO.md` (nova seção da rodada P1), `planejamento.md` (estado/commits).
- [ ] Commit final `docs: ...` e `git push origin main`.

## Critérios de aceite P1
- Nenhum teste E2E pré-existente falha sem justificativa consciente; nenhum dos 48 modelos muda visualmente (`git diff` não toca `src/templates/families/**`; `document.css` e `web-card.css` sem alterações de layout).
- Landing nova sem os padrões “cara de IA” listados, com mini-builder ao vivo funcional, abas de nicho, FAQ animado, reveal respeitando reduced motion.
- `/modelos` pública funcional com filtros, preview, acabamentos e pré-seleção no wizard.
- Builder com feedback visual em toda ação relevante (tabs, prévia, autosave, upload, PDF, diálogos) e nenhuma regressão de usabilidade/acessibilidade.
- Documentação e artefatos atualizados; push feito.
