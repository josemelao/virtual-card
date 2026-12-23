# Plano mestre — Evolução Cartão do Bairro (Fixes/Movimento + Nova Identidade + Novos Modelos)

> **Para quem for executar:** REQUIRED SUB-SKILL: use `executing-plans` (execução inline, um checkpoint commitado por task, TDD) e `verification-before-completion` antes de declarar qualquer task concluída. Este plano é dividido em 4 documentos; execute na ordem P0 → P1 → P2. P3 é somente registro de ideias.

**Goal:** eliminar os atritos de feedback visual e bugs de UI (P0), renovar a identidade visual da landing/builder para sair da estética “template de IA” com um sistema de movimento perceptível mas leve (P1), e adicionar 6 novas famílias × 4 acabamentos (24 modelos) para nichos digitais/autônomos/sem local fixo mantendo os 48 modelos atuais intactos (P2). Registrar ideias de plano premium sem implementar (P3).

**Architecture:** P0 introduz tokens de movimento/keyframes em CSS e feedback de navegação (loading/error/progresso) sem mudar rotas ou contratos de dados. P1 troca a camada visual (tokens, tipografia, marca, componentes de site, landing e chrome do app) mantendo todos os IDs/rótulos/aria-labels que os testes E2E usam como contrato. P2 estende a taxonomia de segmentos (migração SQL + Zod) e adiciona famílias de template isoladas em CSS próprio, reutilizando o pipeline existente (`registry.ts`, `catalog-data.ts`, `CatalogPageShell`, `IndexPageShell`, `render-model.ts`) — as matrizes E2E já iteram `CATALOG_FAMILIES` e passam a cobrir 72 modelos automaticamente.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript strict, Tailwind CSS v4, CSS puro para animações/keyframes, Supabase local (Postgres/RLS), Playwright (E2E), Vitest + Testing Library, `sharp` (mockups/thumbnails).

**Spec/Referências:**
- Diagnóstico e direção aprovados: mensagem do usuário de 22/12/2026 (itens 2–5) + seção “Análise profunda” da conversa.
- Mockups dos novos modelos: `C:/Users/PICHAU/.opencode/plan/mockups-novos-modelos/` (ver `README.md`).
- Regras atuais do produto: `planejamento.md` (seções 4–8), `README.md` (seções 3, 5, 6, 9) e `RELATORIO.md` (seções 12–14).

## Documentos de execução
1. `2026-12-22-p0-fixes-feedback-movimento.md` — fixes do pente fino + sistema de movimento + feedback de navegação/edição.
2. `2026-12-22-p1-nova-identidade-landing-builder.md` — nova identidade “gráfica de bairro”, landing, `/modelos`, auth, painel e editor.
3. `2026-12-22-p2-novos-modelos-nichos.md` — taxonomia `digital`/`independent`, 6 novas famílias (24 modelos) e integração completa.
4. `2026-12-22-p3-premium-registro.md` — registro de ideias premium (não implementar agora).

## Global Constraints (valem para todas as tasks)
- **Os 48 modelos atuais não podem mudar de aparência nem de comportamento.** Não editar `src/templates/families/{editorial,noir,delicado,cristal,confianca,rota,bairro,tecnico,apetite,urbano,cafe,forno}/**` nem as regras existentes em `families.css`/`editorial.module.css`/`document.css`/`web-card.css` para alterar layout deles. Exceção permitida: pequenos acréscimos no fim de CSS para utilidades que não mudem seletores existentes, e mudanças já cobertas por testes.
- **Contratos E2E são invioláveis:** manter `aria-label`, `role`, textos de botões/headings testados, IDs de campos (`identity-name`, `identity-description`, `identity-signature`, `action-*-value`, `info-address`, `info-hours`, `info-notes`, `catalog-enabled`, `cover-zoom`), `data-cover-hero`, `data-cover-identity`, `data-cover-bottom`, `data-cover-photo`, `data-compact-preview`, `data-logo`, `data-logo-frame`, `data-tab`, `data-tab-indicator`, `data-page-kind`, `data-faq-item` (novo), etc. Se um texto visível mudar de propósito (P1), atualizar o teste correspondente no mesmo task.
- **Limites/regras do cartão intocados:** `LIMITS` atuais (`maxActions 5`, `maxCategories 6`, `maxItems 40`, `maxPdfPages 24`, `itemName 48`, `itemDescription 160`, etc.), Schema Zod, normalização, RLS e migrations existentes. P2 só adiciona valores ao `CHECK` de `segment` via nova migração e novos tokens/famílias.
- **Novos modelos obedecem às mesmas regras:** conteúdo máximo (fixtures `stress`, `caps` com 160 chars caixa alta, `short`, `minimal`) precisa caber sem estouro, sem corte por `line-clamp`, sem paginação fora do catálogo, com herói flexível, ações preenchendo a sobra, rodapé dentro da margem, e funcionando com fontes nos 3 presets (`amplo`/`maior`/`maximo`).
- **Sem novas dependências pesadas.** Animações em CSS (keyframes/transitions/IntersectionObserver/View Transitions opcional). Nada de `framer-motion`/bibliotecas de animação. Tailwind v4 sem plugin extra; keyframes escritos em `globals.css`.
- **Acessibilidade:** todo movimento respeita `prefers-reduced-motion` (o bloco global de `globals.css` já zera durações; animações novas não devem depender de JS para funcionar sem movimento). Manter foco visível, navegação por teclado e semântica.
- **Idioma:** todo texto de UI em pt-BR.
- **Documentação/artefatos:** ao final de cada plano, atualizar `README.md`, `RELATORIO.md`, `planejamento.md`, regenerar `docs/screenshots/`, `docs/examples/` e `public/gallery/`, rodar suíte completa e push (`origin main`) conforme convenção do projeto.
- **Nunca comitar `.env.local`.** `.superpowers/` e `test-results/` são ignorados.

## Review Focus (riscos que os testes precisam pinar)
1. **Regressão visual/funcional nos 48 modelos atuais** ao mexer em CSS global (`globals.css`, `document.css`, `web-card.css`) — validar com matrizes de layout/PDF/web + comparação de screenshots.
2. **Seletores/aria-labels quebrados no P1** ao redesenhar painéis/botões — a suíte Playwright existente (30 passando + 1 visual) é o contrato; qualquer renomeação exige atualização consciente de teste e teste novo de comportamento.
3. **Movimento causando conteúdo invisível ou layout shift** (ex.: reveal preso em `opacity:0` sem JS, animação bloqueando `prefers-reduced-motion`, skeleton quebrando altura) — testar em HTML sem JS/navegação direta e com `reducedMotion: 'reduce'`.
4. **Novos modelos com conteúdo máximo/estresse/caixa alta** (título 40, categoria 28, descrição 120, 5 botões rótulo 24, 6 categorias × 40 itens, 160 chars, preço máximo, foto/logo) — as matrizes `layout.spec.ts` e `pdf-matrix.spec.ts` passam a rodar automaticamente nos 72 modelos; não relaxar asserts.
5. **Novos modelos sem foto/logo e sem endereço** (nicho digital/autônomo) — fallback gráfico precisa ser intencional e elegante, sem espaços vazios, sem overflow e mantendo `data-logo`/`data-cover-photo` quando presentes.
6. **Preenchimento de lacunas em ações**: famílias com menos de 5 botões ou sem catálogo/CTA precisam distribuir o espaço vertical sem vão central (mesmo padrão do teste `?fixture=short&fixture=minimal`), e com 5 botões + catálogo precisam caber sem estourar.
7. **Cenário máximo dos novos modelos** (foto + logo + 5 botões + catálogo + preset Máximo + conteúdo máximo): tipografia do nome/descrição adapta por densidade sem corte, ações reduzem para caber, rodapé/informações dentro da margem — coberto por `layout.spec.ts` (stress/short/caps) e `new-models-dense.spec.ts`.
8. **Microtextos customizáveis**: todo selo/kicker/tag/registro/destaque dos modelos novos usa `modelTexts` (tri-state padrão/oculto/custom), sem literais fixos de nicho nem registro profissional falso; testado em `model-texts.spec.ts` e unitários.

## Ordem e checkpoints de commit
| Ordem | Plano | Commits previstos |
| --- | --- | --- |
| 1 | P0 — fixes, feedback e movimento | `feat(ui): tokens de movimento e animações de diálogo`, `feat(ui): loading/erro/progresso de rota e skeletons`, `feat(ui): feedback de abas/prévia/autosave e FAQ animado`, `fix: centraliza contagens/e-mail e auditoria de contraste`, `docs: ...` |
| 2 | P1 — nova identidade | `feat(brand): novos tokens, marca e primitivos visuais`, `feat(site): nova landing com mini-builder ao vivo`, `feat(site): galeria pública /modelos e pré-seleção no wizard`, `feat(ui): restyle de auth, painel e editor`, `docs: ...` |
| 3 | P2 — novos modelos/nichos | `feat(db): segmentos digital e independent`, `feat(templates): Pulso`, `feat(templates): Estúdio`, `feat(templates): Assinatura`, `feat(templates): Cuidado`, `feat(templates): Ateliê`, `feat(templates): Rota`, `feat(site): filtros/nichos e contadores dinâmicos`, `docs: ...` |
| 4 | P3 — premium | apenas arquivo de registro; sem código |

Cada task termina com os testes nomeados passando, `npm run verify` verde e commit próprio. Ao final de cada plano rodar também `npm run test:db`, `npm run build` e `npx playwright test`.
