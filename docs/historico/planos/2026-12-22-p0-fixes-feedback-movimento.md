# P0 — Pente fino, feedback visual e sistema de movimento

> **Para quem for executar:** REQUIRED SUB-SKILL: `executing-plans` + `test-driven-development` em cada task. Commits por task. Antes de começar: `git status` limpo em `main` (`754bc34` ou posterior), Supabase local e `npm run dev` no ar.

**Goal:** corrigir os itens do pente fino (diálogos sem animação, sem loading/erro/progresso de rota, contadores/e-mail hardcoded, texto/contraste, feedback inexistente no editor) e entregar um sistema de movimento leve e consistente que dê retorno visual a toda ação, sem quebrar nenhum fluxo atual.

**Architecture:** keyframes e tokens em `src/app/globals.css`; primitivos de UI (`dialog`, `help-tip`, `button`) passam a usar classes explícitas; router feedback com `loading.tsx`/`error.tsx` + `RouteProgress` client; FAQ vira componente cliente animado; editor usa classes de animação em abas/prévia/autosave. Nenhuma rota, schema ou lógica de negócio muda.

**Spec:** seção 2 do diagnóstico aprovado (itens 1–7) + pedido de feedback visual do usuário (22/12/2026).

## Global Constraints
- Ver `2026-12-22-plano-mestre-evolucao.md` (contratos E2E, reduced motion, sem regressão nos 48 modelos).
- `prefers-reduced-motion` já é forçado em `globals.css` (linhas 82–91); não remover.
- Não alterar os textos/aria-labels usados por testes existentes sem atualizar o teste no mesmo commit.

---

### Task 0.1 — Tokens de movimento, keyframes e animações de diálogo/overlay

**Files:**
- Modify: `src/app/globals.css`
- Modify: `src/components/ui/dialog.tsx`
- Create: `e2e/motion.spec.ts` (primeiro teste)
- Maybe modify: `src/components/ui/help-tip.tsx` (usar classes novas se o popover for Radix ou div absoluta)

**Interfaces:**
- Produces: CSS vars `--dur-fast: 120ms; --dur-base: 220ms; --dur-slow: 320ms; --ease-out: cubic-bezier(0.22, 1, 0.36, 1);` e keyframes `ui-fade-in`, `ui-fade-out`, `ui-pop-in`, `ui-pop-out`, `ui-slide-up`, `ui-stagger-up`, `ui-shimmer`, `ui-pulse-soft`.
- Classes: `.ui-overlay` / `.ui-dialog` (ou nomes equivalentes) aplicadas em `DialogContent`; `data-state=open|closed` controla animação (Radix já expõe `data-state`).
- Cuidado: Radix desmonta o conteúdo ao fechar; para animação de saída real usar `forceMount` + `data-state=closed` ou aceitar apenas animação de entrada + overlay fade (mais simples e sem regressão de foco). Decidir: **entrada animada** (overlay fade 180ms, conteúdo pop-in 220ms) e saída imediata do Radix; documentar no CSS. (Se quiser saída animada, usar `present` do `@radix-ui/react-presence` ou `forceMount` com `pointer-events:none`; não obrigatório.)

**Steps:**
- [ ] 1. Criar `e2e/motion.spec.ts` com teste “diálogo abre com animação e overlay com fade”:
  - cadastrar usuário via helper (`uniqueEmail`/UI como em `e2e/upload.spec.ts`), ir a `/cartoes/novo`, clicar em “Beleza e estética” e “Ver modelo Editorial”; imediatamente após abrir, avaliar:
    ```ts
    const info = await page.evaluate(() => {
      const dialog = document.querySelector('[role="dialog"]');
      const overlay = document.querySelector('[data-slot="dialog-overlay"], .ui-overlay') ?? dialog?.previousElementSibling;
      return {
        dialogAnim: dialog ? getComputedStyle(dialog).animationName : '',
        overlayAnim: overlay ? getComputedStyle(overlay as Element).animationName : '',
      };
    });
    expect(info.dialogAnim).not.toBe('none');
    expect(info.overlayAnim).not.toBe('none');
    ```
  - Segundo caso: `test.use({ reducedMotion: 'reduce' })` ou `page.emulateMedia({ reducedMotion: 'reduce' })` e afirmar que `getAnimations()` do diálogo tem duração ≤ 50ms ou `animationDuration` ~0.01s; abrir/fechar continua funcionando (botão “Fechar” / Esc).
- [ ] 2. Rodar `npx playwright test e2e/motion.spec.ts -g "diálogo"`. Esperado: **FAIL** (`animationName` é `none` porque `animate-in`/`fade-in-0` não existem).
- [ ] 3. Implementar em `globals.css`: tokens em `:root`, keyframes com `transform`/`opacity` apenas, classes `.ui-overlay[data-state="open"]`, `.ui-dialog[data-state="open"]`, e ajustar `dialog.tsx` removendo `data-[state=open]:animate-in data-[state=open]:fade-in-0` e aplicando `ui-overlay`/`ui-dialog`. Garantir `max-width`/posicionamento atuais intactos. Aplicar também transição suave em `help-tip` (popover com `data-state=open` ou classe `animate-pop`).
- [ ] 4. Rodar teste novamente: **PASS**. Rodar `npx playwright test e2e/catalog-tweaks.spec.ts e2e/upload.spec.ts e2e/editor-tweaks.spec.ts` para confirmar que os modais continuam funcionando.
- [ ] 5. Commit: `feat(ui): tokens de movimento e animacoes de dialogo`.

**Review Focus desta task:** diálogo não pode ficar preso invisível/`pointer-events`; foco/esc continuam funcionando; `reducedMotion` zera animação.

---

### Task 0.2 — Loading skeletons, error boundaries e barra de progresso de rota

**Files:**
- Create: `src/components/app/route-progress.tsx` (client)
- Create: `src/components/app/skeletons.tsx` (`DashboardSkeleton`, `EditorSkeleton`, `AuthFormSkeleton` ou similar)
- Create: `src/app/(app)/cartoes/loading.tsx`
- Create: `src/app/(app)/cartoes/novo/loading.tsx`
- Create: `src/app/(app)/cartoes/[id]/loading.tsx`
- Create: `src/app/(app)/conta/loading.tsx`
- Create: `src/app/(app)/error.tsx` (client; `useEffect` log + botão “Tentar de novo” com `reset()` + link “Voltar para meus cartões”)
- Create: `src/app/global-error.tsx` (client; fallback mínimo com `<html><body>`)
- Modify: `src/app/layout.tsx` (montar `<RouteProgress />` antes de `{children}`; manter Toaster)
- Modify: `src/app/globals.css` (barra `.route-progress`, shimmer `.skeleton`)
- Create/Extend: `e2e/motion.spec.ts` (testes de loading/progresso)

**Interfaces:**
- `RouteProgress`: componente sem props; fixo `top:0; z-index:70; height:2px; background:linear-gradient(90deg,var(--color-accent),var(--color-sun)); transform-origin:left; transition: transform 300ms var(--ease-out), opacity 200ms;` com `data-route-progress`, `data-state="idle|loading|done"`.
- Comportamento: listener de clique em `document` captura `a[href]` interno (ignora `target=_blank`, modifier keys, âncoras `#...`, mesma rota); seta loading (`width 70%` via transição); quando `usePathname()` muda, completa 100% e esconde após 250ms. Também inicia em `popstate`.
- Loading files renderizam skeletons com `aria-label="Carregando..."` e `role="status"` (não usar texto que quebre testes existentes).
- `error.tsx` recebe `{ error, reset }`.

**Steps:**
- [ ] 1. Escrever em `e2e/motion.spec.ts` teste “rota interna mostra barra de progresso e skeleton durante navegação lenta”:
  - login via UI, ir a `/cartoes`, interceptar `**/cartoes/novo**` com `page.route` que segura a resposta até um `release` (ou atraso de 800ms) e clicar em “Criar novo cartão”; esperar `[data-route-progress][data-state="loading"]` visível e/ou `[role="status"][aria-label="Carregando..."]`; liberar e aguardar a URL `/cartoes/novo` e a barra sumir.
  - Alternativa sem route (se o fetch do RSC não for interceptável de forma confiável): testar o componente via clique em link interno e checar que `data-route-progress` transita para `loading` no `mousedown`/click antes da navegação; documentar escolha.
- [ ] 2. Rodar: **FAIL** (elementos não existem).
- [ ] 3. Implementar `RouteProgress`, skeletons e arquivos `loading.tsx`/`error.tsx`/`global-error.tsx`; montar no layout. Skeletons: blocos `rounded-[18px]` com classe `skeleton` (keyframes shimmer, `prefers-reduced-motion` desliga).
- [ ] 4. Rodar teste: **PASS**. Checar `npx playwright test e2e/public.spec.ts e2e/journey.spec.ts` (navegação/login continuam).
- [ ] 5. Commit: `feat(ui): loading, error boundaries e progresso de rota com feedback visual`.

**Review Focus:** loading boundary não deve trocar a árvore de forma que quebre `waitForURL`/foco; barra não pode ficar presa se navegação falhar (timeout de 8s volta a idle).

---

### Task 0.3 — Landing: FAQ animado + reveal on scroll + reduced motion

**Files:**
- Create: `src/components/site/faq-accordion.tsx` (client; `items: { q: string; a: string }[]`; primeira aberta; cada item `data-faq-item`, botão com `aria-expanded`, `aria-controls`, região com `grid-template-rows: 0fr/1fr` + `transition: grid-template-rows 280ms var(--ease-out)`; conteúdo interno `overflow-hidden`; fecha com animação; teclado nativo de botão; `inert` na região fechada).
- Modify: `src/app/page.tsx` (usar `<FaqAccordion items={FAQ} />` no lugar de `<details>`).
- Create: `src/components/site/reveal.tsx` (client; `Reveal({ children, as?, delay? })` usa IntersectionObserver; adiciona `data-reveal` e classe `is-visible`; CSS em `globals.css`: `.reveal[data-reveal] { opacity:0; transform: translateY(16px); transition: opacity 520ms var(--ease-out), transform 520ms var(--ease-out); transition-delay: var(--reveal-delay, 0ms); } .reveal.is-visible { opacity:1; transform:none; }` e em `@media (prefers-reduced-motion: reduce) { .reveal[data-reveal] { opacity:1; transform:none; transition:none; } }`; garantir que se JS falhar/`IntersectionObserver` não existir, conteúdo fica visível).
- Modify: `src/app/globals.css` (keyframes/classes de reveal + transição do FAQ/chevron).
- Modify: `e2e/public.spec.ts` (locator do FAQ: `page.locator('#duvidas [data-faq-item]')` mantendo contagem 6 + teste de abrir/fechar animado e teclado).

**Steps:**
- [ ] 1. Atualizar `e2e/public.spec.ts` com teste “FAQ anima ao abrir/fechar e funciona por teclado”:
  - segundo item fechado `aria-expanded=false`; clicar no botão; aguardar `aria-expanded=true` e região visível (`scrollHeight > 0`); verificar `transitionProperty` inclui `grid-template-rows` e `getAnimations()` do painel > 0; pressionar Enter/Espaço no botão focado fecha; com `reducedMotion:'reduce'` o conteúdo abre imediatamente.
- [ ] 2. Rodar `npx playwright test e2e/public.spec.ts`: **FAIL** (details não tem `data-faq-item`/aria-expanded).
- [ ] 3. Implementar componente FAQ + CSS + trocar na landing; aplicar `Reveal` em 4–6 blocos-chave da landing SEM esconder conteúdo no primeiro paint (usar `opacity:0` só quando JS montar `data-reveal-ready`, ou aplicar `animation` CSS pura em vez de observer; escolher abordagem que não cause CLS e não deixe conteúdo invisível se JS desabilitado — preferir `@starting-style`/CSS scroll-driven com fallback ou `data-reveal` adicionado por JS após montar).
- [ ] 4. Rodar `npx playwright test e2e/public.spec.ts`: **PASS**; conferir que heading/landing continuam visíveis e sem overflow horizontal (`layout` não é afetado).
- [ ] 5. Commit: `feat(site): FAQ animado e reveals leves na landing`.

**Review Focus:** conteúdo nunca pode ficar invisível para usuário real/SEO/teste (SSR renderiza visível; JS adiciona classe de animação após hydration ou usa `@media (prefers-reduced-motion)` + fallback). `details` deixa de existir — atualizar todos os testes que o citam (`grep "details" e2e`).

---

### Task 0.4 — Centralizar contadores, copy e e-mail de suporte

**Files:**
- Modify: `src/config/brand.ts` (manter `supportEmail`; adicionar `getSiteUrl` já existe; opcional `tagline`).
- Create: `src/config/site.ts` (server-safe, sem React): export `MODEL_COUNT = TOTAL_MODELS`, `FAMILY_COUNT = CATALOG_FAMILIES.length`, `FINISHES_PER_FAMILY = 4`, helper `plural(n, singular, plural)` se útil.
- Modify: `src/app/page.tsx` (metadata description, hero “Ver os 48 modelos”, stats, FAQ “Quanto custa?”, showcase texts, passos “12 famílias”, rodapé “Estes são só 12 dos 48 modelos” → usar `MODEL_COUNT`/`FAMILY_COUNT`/constantes; os textos atuais “48”/“12” devem ser gerados como hoje para manter o teste até P1).
- Modify: `src/components/auth/auth-shell.tsx` (usar `brand.supportEmail` em vez do literal; bullets com `MODEL_COUNT` se fizer sentido).
- Create: `tests/site-content.test.ts` (unit): afirma `MODEL_COUNT === TOTAL_MODELS`, `FAMILY_COUNT === CATALOG_FAMILIES.length`, e que a landing/AuthShell não contêm literal `contato@cartaodobairro.com.br` hardcoded fora de `brand.ts` (via leitura simples de arquivos? melhor testar `AuthShell` renderizado com `renderToStaticMarkup` contendo `brand.supportEmail`).
- Modify: `e2e/public.spec.ts` se necessário (os textos atuais continuam iguais).

**Steps:**
- [ ] 1. Escrever teste em `tests/site-content.test.ts`: importar `MODEL_COUNT`/`FAMILY_COUNT` de `@/config/site` e afirmar igualdade com `catalog-data`; `expect(AuthShell({children:null}))` (via `react-dom/server`) contém `brand.supportEmail`. Rodar `npx vitest run tests/site-content.test.ts` → **FAIL** (módulo não existe / AuthShell literal).
- [ ] 2. Criar `src/config/site.ts` e atualizar landing + AuthShell. Nada de mudar textos visíveis nesta task (só fonte dinâmica), para `public.spec` continuar passando sem alteração.
- [ ] 3. `npx vitest run tests/site-content.test.ts` **PASS**; `npx playwright test e2e/public.spec.ts` **PASS**.
- [ ] 4. Commit: `fix: centraliza contagens de modelos e e-mail de suporte`.

**Review Focus:** `catalog-data.ts` é puro e importável em server component; não importar `registry.ts` (que puxa componentes de família) dentro de `site.ts` se isso inchar o bundle da landing — usar `catalog-data.ts`.

---

### Task 0.5 — Feedback visual no editor e na prévia (abas, prévia, autosave, ajuste de foto)

**Files:**
- Modify: `src/features/editor/editor-app.tsx`
- Modify: `src/features/editor/preview-stage.tsx`
- Modify: `src/features/editor/panels/identity-panel.tsx` (reveal do bloco de ajuste inline)
- Modify: `src/features/editor/fields.tsx` / `src/components/ui/help-tip.tsx` (animação popover)
- Modify: `src/app/globals.css` (classes `.editor-panel-enter`, `.preview-page-enter-next/prev`, `.save-pulse`, etc.)
- Extend: `e2e/motion.spec.ts` e/ou `e2e/editor-tweaks.spec.ts` (manter asserts existentes)

**Interfaces / detalhes:**
- **Abas:** no `editor-app.tsx`, envolver o conteúdo do `role="tabpanel"` em `<div key={tab} className="editor-panel-enter">` com `animation: ui-tab-in 180ms var(--ease-out)` (fade + translateY(4px)); não remover `id="editor-panel"`/`aria-labelledby`; `prefers-reduced-motion` já zera.
- **Prévia:** em `PreviewStage`, ao mudar `pageIndex`, determinar direção (`next`/`prev`) e aplicar `data-preview-direction` + classe `preview-page-enter-next/prev` no wrapper interno (crossfade + slide 8px, 180ms) sem quebrar `ScaledPage` zoom; `aria-live` atual continua. Não animar em resize de zoom.
- **Autosave:** mostrar status de salvamento também no mobile: no header, adicionar indicador compacto `aria-live="polite"` visível abaixo de `md` (ícone CheckCircle2/Spinner/TriangleAlert com texto sr-only ou chip); quando status muda para `saved`, aplicar `save-pulse` (escala/opacidade ~300ms) no ícone; manter os textos atuais “Salvo às …”, “Tudo salvo”, “Salvando…”, “Erro ao salvar · Tentar de novo” (testes usam regex `/Salvo às|Tudo salvo/`).
- **Ajuste de foto:** o bloco condicional `coverUrl ? (...)` em `identity-panel.tsx` ganha animação de entrada (`grid-template-rows`/fade 220ms, sem mudar `data-cover-adjust`, `#cover-zoom`, `data-compact-preview`).
- **HelpTip/popovers:** animação de entrada (fade+scale 140ms) na classe do conteúdo; continua fechando com Esc/clique fora.
- **Botões de ação durante operações:** manter spinners existentes; adicionar `aria-busy` aos botões “Baixar PDF/Publicar” quando `downloading`/salvando (se ainda não houver) e micro-feedback `active:scale-[0.98]` em `buttonVariants`.

**Steps:**
- [ ] 1. Escrever/estender `e2e/motion.spec.ts` (ou `editor-tweaks.spec.ts`) com asserts: (a) ao trocar para aba “Catálogo”, o painel tem `getAnimations().length > 0` ou `animationName !== 'none'`; (b) ao clicar em “Próxima página” na prévia, o wrapper de página tem `data-preview-direction="next"` e animação ativa; (c) em viewport 390×844, após edição e salvamento, existe indicador de status visível/`aria-live` com “Salvo” (não apenas oculto `hidden`); (d) bloco de ajuste de foto tem animação de entrada ao escolher foto (usar fluxo de `editor-tweaks`).
- [ ] 2. Rodar os testes novos: **FAIL**.
- [ ] 3. Implementar mudanças com CSS/keyframes em `globals.css` (nada de libraria). Testar `prefers-reduced-motion` não quebra.
- [ ] 4. Rodar `npx playwright test e2e/editor-tweaks.spec.ts e2e/catalog-tweaks.spec.ts e2e/upload.spec.ts e2e/motion.spec.ts`: **PASS**.
- [ ] 5. Commit: `feat(ui): feedback visual em abas, previa, autosave e ajuste de foto`.

**Review Focus:** `key={tab}` remonta os painéis? Hoje o painel já é condicional `{tab === '...' && <Panel/>}`; se usar `key` no wrapper, inputs perdem foco? Como o painel troca inteiro, é aceitável; não usar `key` em `EditorApp` que remonte estado. `preview` animação não pode alterar a medição de `ScaledPage`/testes de zoom.

---

### Task 0.6 — Auditoria de contraste, tipografia mínima e micro-feedback

**Files:**
- Modify: `src/app/globals.css` (ajustar variáveis de contraste se necessário; classes utilitárias `.text-muted` etc.)
- Modify: `src/app/page.tsx` (substituir `text-paper/55`, `text-white/55`, `text-muted/70` em textos pequenos por valores com contraste ≥4.5:1 sobre o fundo real)
- Modify: `src/features/editor/editor-app.tsx`, `src/features/editor/fields.tsx` e painéis (subir textos de 10,5–11 px para ≥12 px onde são rótulos essenciais; manter densidade)
- Create: `e2e/a11y-contrast.spec.ts` (ou teste dentro de `motion.spec.ts`) que abre `/` e avalia `getComputedStyle` de uma lista de seletores-chave (`[data-contrast-check]` ou classes) calculando contraste WCAG em JS (função de luminância) e exige ≥4.5 para texto normal / ≥3 para textos grandes (≥24px ou 18.66px bold). Adicionar `data-contrast-check` apenas se necessário.
- Testes unitários existentes `tests/templates/contrast.test.ts` do cartão continuam iguais.

**Steps:**
- [ ] 1. Escrever o teste de contraste da landing (lista: eyebrow, parágrafo muted sobre paper, texto do rodapé, FAQ answer, botão secundário, chips de audiência, texto `text-paper/…` na seção escura, CTA final). Rodar: **FAIL** nos casos abaixo do mínimo.
- [ ] 2. Ajustar cores/frações (ex.: `text-paper/70` em vez de `/55`, `text-muted` já ok; tokens para texto em superfícies escuras) e tamanhos mínimos no editor; rodar teste: **PASS**.
- [ ] 3. Rodar `npx playwright test e2e/public.spec.ts e2e/editor-tweaks.spec.ts` para garantir que nenhum texto/label testado mudou.
- [ ] 4. Commit: `fix(a11y): contraste e tamanhos minimos de texto na landing e editor`.

**Review Focus:** contraste calculado sobre o fundo efetivo (blur/gradiente: usar cor sólida de fallback ou considerar o pior caso); não clarear tanto a ponto de descaracterizar a paleta; manter textos de botões/CTAs.

---

### Task 0.7 — Fechamento P0

- [ ] Rodar `npm run verify`, `npm run test:db`, `npm run build`.
- [ ] Rodar `npx playwright test` completo (esperado 30+ passando + 1 visual skipped; novos testes em `motion.spec.ts`/`public.spec.ts`/`editor-tweaks` podem aumentar a contagem; atualizar documentação com número real).
- [ ] Regenerar `docs/screenshots/`, `docs/examples/`, `public/gallery/` apenas se o visual mudou o suficiente (animações estáticas não mudam screenshots; o FAQ/landing pode mudar levemente — regenerar ao final do P1 é obrigatório; no P0 opcional, documentar).
- [ ] Atualizar `README.md`/`RELATORIO.md`/`planejamento.md` com as melhorias de P0 (seções de decisões/rodada) e evidências; commit `docs: ...`.
- [ ] `git push origin main`.
