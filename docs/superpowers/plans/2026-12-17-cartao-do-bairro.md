# Cartão do Bairro Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (inline) or superpowers:subagent-driven-development. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Site próprio onde lojistas criam conta, montam cartões digitais com 48 modelos e baixam PDFs verticais com links clicáveis.

**Architecture:** Next.js 16 + Supabase (Auth, Postgres/RLS, Storage) + PDF via Chromium sobre rota de impressão tokenizada usando os mesmos componentes React da prévia. Conteúdo do cartão em JSON validado por zod; paginação por planejador puro com orçamento de layout compartilhado.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, Supabase, zod, sharp, playwright-core, @sparticuz/chromium, Vitest, Playwright, pdfjs-dist.

**Spec:** `docs/superpowers/specs/2026-12-17-cartao-do-bairro-design.md`

## Global Constraints
- PDF 9:16: página 1080×1920 px, MediaBox 810×1440 pt; capa + catálogo; até 10 páginas.
- Limites: 20 cartões/conta; 5 botões rápidos + CTA do catálogo; 6 categorias; 40 itens; upload 5 MB (JPEG/PNG/WebP; SVG recusado).
- Preços em centavos, exibidos em BRL; telefones brasileiros normalizados com DDI 55.
- Links só com esquemas seguros: https, mailto, tel, wa.me.
- Textos de interface e conteúdo do PDF em pt-BR.
- Bucket privado; RLS em todas as tabelas; verificação de dono em ações e rotas.
- Nome provisório “Cartão do Bairro” centralizado em `src/config/brand.ts`.

## Review Focus
- Nome de negócio muito longo, 5 botões + catálogo e textos cheios: nada pode estourar ou sobrepor na capa em nenhum dos 48 modelos.
- Item com descrição/foto no fim da página: não pode ser cortado; cabeçalho de categoria não pode ficar órfão.
- URL digitada sem esquema, com `javascript:`, espaços ou acentos: deve ser normalizada ou recusada, nunca virar link ativo inseguro.
- Imagem gigante, SVG renomeado como PNG ou arquivo corrompido: upload deve recusar com mensagem clara e sem consumir memória excessiva.
- Acesso a cartão, imagem ou PDF de outro usuário (inclusive via token adulterado): deve falhar sem vazar dados nem arquivo.

---

## Tasks
### Task 1: Projeto, casca visual e qualidade
Files: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `vitest.config.ts`, `playwright.config.ts`, `src/app/*`, `src/config/brand.ts`, `src/app/fonts.css`.
- [ ] Configurar Next/TS/Tailwind, fontes próprias, marca provisória, Vitest/Testing Library/Playwright e CI; teste de fumaça da marca passando.

### Task 2: Banco, RLS e Storage
Files: `supabase/migrations/*.sql`, `src/lib/supabase/{client,server,admin}.ts`, `tests/db/*`.
- [ ] Migração `profiles`, `cards`, gatilho `updated_at`, bucket `card-assets` privado e políticas; testes RLS entre dois usuários.

### Task 3: Contas e sessão
Files: `src/app/(auth)/**`, `src/app/auth/**`, `src/app/(app)/layout.tsx`, `src/app/(app)/conta/page.tsx`, `src/actions/auth.ts`, `src/lib/auth/*`, `src/proxy.ts`.
- [ ] Cadastro/login/logout, confirmação, recuperação de senha, Google (quando configurado), rota protegida, conta e exclusão com limpeza de imagens.

### Task 4: Núcleo do cartão (domínio puro)
Files: `src/features/cards/{schema,defaults,links,validate,format}.ts`, `tests/cards/*`.
- [ ] Esquema zod, padrões por ramo, construtores de links/mensagens, preço e validação de exportação, com testes.

### Task 5: Persistência de cartões
Files: `src/features/cards/data.ts`, `src/actions/cards.ts`, `tests/cards/data.test.ts`.
- [ ] Criar/listar/carregar/salvar rascunho/duplicar/excluir com verificação de dono e limites.

### Task 6: Imagens
Files: `src/app/api/uploads/route.ts`, `src/features/cards/assets.ts`, `tests/cards/assets.test.ts`.
- [ ] Upload autenticado, validação real, reencodagem/redimensionamento, URL assinada e limpeza.

### Task 7: Motor de modelos
Files: `src/templates/{layout-spec,types,planner,render-model,registry}.ts`, `src/templates/shared/*`, `src/templates/styles/document.css`, `tests/templates/*`.
- [ ] Orçamento de layout, planejador com sumário/âncoras, modelo de renderização e primitivas compartilhadas; testes de paginação e links.

### Task 8: Primeiro PDF real + família Editorial
Files: `src/app/render/[token]/page.tsx`, `src/app/api/cards/[id]/pdf/route.ts`, `src/lib/pdf/*`, `src/templates/families/editorial/*`, `src/templates/fixtures/*`, `tests/pdf/*`.
- [ ] Rota de impressão tokenizada, Chromium, rota de PDF e Editorial (4 acabamentos); testes pdfjs de páginas, MediaBox, links, âncoras, fontes e autorização.

### Task 9: Famílias Noir, Delicado, Cristal, Confiança
- [ ] Quatro famílias com 4 acabamentos e fallbacks; fixture de estresse sem estouro; capturas revisadas.

### Task 10: Famílias Rota, Bairro, Técnico, Apetite
- [ ] Quatro famílias com 4 acabamentos e fallbacks; fixture de estresse sem estouro.

### Task 11: Famílias Urbano, Café, Forno + galeria
- [ ] Registro completo 12×4, script de miniaturas, teste de matriz das 48 páginas e PDFs completos por ramo.

### Task 12: Editor — casca, prévia, autosave, Modelo e Identidade
Files: `src/app/(app)/cartoes/[id]/page.tsx`, `src/features/editor/*`.
- [ ] Estado, autosave, prévia paginada responsiva, troca de modelo/acabamento, Identidade com uploads; testes de persistência e troca de modelo.

### Task 13: Editor — Botões, Informações e Catálogo
- [ ] Botões (máx. 5, reordenar), endereço → mapa, catálogo (categorias/itens, preço, foto, ação); testes de interface.

### Task 14: Baixar PDF
- [ ] Validação com pendências navegáveis, espera do autosave, download/erro/toast; E2E de download e bloqueio.

### Task 15: Meus cartões e conta
Files: `src/app/(app)/cartoes/page.tsx`, `src/features/dashboard/*`.
- [ ] Miniaturas, editar/baixar/duplicar/excluir, estados vazios/erro, menu do usuário.

### Task 16: Novo cartão
Files: `src/app/(app)/cartoes/novo/page.tsx`, `src/features/gallery/*`.
- [ ] Ramo → galeria com sugestões e filtro → prévia → “Usar este modelo”; E2E do fluxo.

### Task 17: Landing, legais e acabamento
Files: `src/app/(marketing)/page.tsx`, `src/app/(legal)/**`, `src/app/sitemap.ts`, `src/app/robots.ts`.
- [ ] Landing com exemplos/SEO/OG, privacidade/termos, acessibilidade e responsividade.

### Task 18: Revisão de segurança e LGPD
- [ ] Matriz de acesso, limites, URLs assinadas, noindex/cabeçalhos, textos legais; testes.

### Task 19: Deploy, documentação e aceite
- [ ] README com operação/custos, `.env.example`, build de produção local com PDF, checklist manual de dispositivos, relatório final.
