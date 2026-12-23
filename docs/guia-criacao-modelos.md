# Guia de criação e alteração de modelos — Cartão do Bairro

> **Fonte de verdade da “receita” de modelos.**  
> Leia este guia antes de criar, alterar ou revisar qualquer família/modelo/acabamento/layout.
> A skill do projeto fica em `.opencode/skills/criar-modelo/SKILL.md`.

## 1. O que é um “modelo” aqui

- **Família** = um estilo visual com 4 acabamentos (ex.: Apetite: Brasa, Mostarda, Pesto, Vinho).
- **Acabamento/modelo** = a combinação `familyKey + finishKey` que gera capa, sumário e catálogo no PDF **e** a página web pública.
- Cada família declara `Cover`, `IndexPage` e `CatalogPage`; sumário e catálogo reutilizam os shells compartilhados. Não se reimplementa paginação.
- Estado atual: **18 famílias × 4 acabamentos = 72 modelos**. Adicionar uma família = +4 modelos.
- A receita cobre o **PDF 9:16**, o **editor/prévia** e a **página web publicada** (`/c/<slug>` e `/web-sample/...`).

## 2. Escopo obrigatório — o que um layout precisa ter

### 2.1 Estrutura e registro
- Pasta `src/templates/families/<chave>/index.tsx` exportando:
  - `FamilyDefinition`: `key`, `name`, `universe`, `tagline`, `description`, `bestFor`, `supportsNoMedia?`, `finishes`, `Cover`, `IndexPage`, `CatalogPage`;
  - **4 `TemplateFinish`** com `key`, `name`, `swatch`, `palette`, `fonts`, `headingWeight`, `bodyWeight`, `radius`, `catalogVariant` (`linen | cards | menu | bold`) e `decoration` **único**.
- Registrar em **`src/templates/registry.ts`** (`FAMILIES` e `FINISH_TOKENS`) **e** em **`src/templates/catalog-data.ts`** (um teste unitário exige sincronia).
- Motivos visuais (`decoration`) são únicos por família (hoje 18 motivos únicos): `arch`, `oval`, `blob`, `blocks`, `band`, `diagonal`, `hard-shadow`, `blueprint`, `fullbleed`, `street`, `polaroid`, `circle`, `pulse`, `collage`, `crest`, `garden`, `stamp`, `hazard`.
- Se a família usar um **segmento novo**, adicionar o valor ao schema/Zod/normalize/wizard/filtros **e** criar migração SQL para os `CHECK` de `segment` em `cards`/`card_publications`.

### 2.2 Tipografia, cor e acessibilidade
- Fontes OFL já embarcadas em `public/fonts` (ou adicionar a nova fonte corretamente via `npm run fonts:setup`/créditos); não depender de fontes externas em runtime.
- **Contraste WCAG AA obrigatório** (`tests/templates/contrast.test.ts`):
  - texto ≥ **4.5:1** nos pares principais (tinta sobre fundo, superfície, tinta suave, texto atenuado, botão primário `accent/accentInk`, `highlight/highlightInk`, inverso);
  - `accent-text` (textos grandes/ícones) ≥ **3:1** contra `bg`, `bgAlt`, `surface` e `accentSoft` — usar `accessibleAccentText` em `finish.ts` se necessário.
- **Presets de texto:** `Amplo` (1×, padrão/piso), `Maior` (1,12×) e `Máximo` (1,25×) — a capa usa `densityTextScale`/`coverCssVars`; o catálogo usa escala própria (`CATALOG_SCALE_FACTORS` 1 / 1,06 / 1,12).
- **Densidade automática em 3 níveis** (`normal`/`compact`/`packed`) via `cover-density.ts` e `data-density`; no denso a tipografia cai no máximo ~10% sobre o preset e **nunca abaixo de 1× do Amplo**; primeiro saem respiros/decoração, depois a mídia cede, depois botões ficam compactos.
- **Título da capa:** fonte `var(--font-heading)` e peso `var(--fw-heading)` do acabamento; não deixar regras de variante de catálogo (`cat-bold` etc.) vazarem para a capa. Só `Rota`, `Urbano` e `Rota Móvel` usam caixa alta por decisão de modelo.
- **Acessibilidade web:** foco visível, semântica/aria, navegação por teclado, `prefers-reduced-motion` respeitado; alvos de toque adequados (botões ≥ 48 px).

### 2.3 Capa (PDF/editor)
- **Botões/ações:** até **5 ativos** no total (+ CTA de catálogo se houver); novo cartão nasce só com WhatsApp ligado; botão desligado não bloqueia PDF; links seguros apenas `https`, `http`, `mailto:`, `tel:`, `wa.me` (`javascript:`/`data:` rejeitados).
- **Grade de ações** (somente 5 modelos de grade: `apetite`, `pulso`, `cuidado`, `atelie`, `rota-movel`):
  - regra única em `src/templates/shared/action-grid.ts`: rápidas em pares; ímpar → só a última rápida ocupa a linha inteira; catálogo sempre linha inteira; sem buracos;
  - **escolha explícita do usuário é autoritativa:** `actionColumns: 2` nunca vira 1 coluna (encolhe rótulo até 10% via `--action-label-scale`, piso 0,9, e depois permite até 2 linhas com `tp-clamp-2`); `1` força coluna única; `null` mantém o padrão automático do modelo; `packed` não sobrescreve escolha explícita.
  - Os demais 13 modelos são de coluna única e não mostram o seletor.
- **Identidade:** logo (ou monograma automático); em quadros fixos quadrados/redondos usar `width/height:100%`, `object-fit: cover`, sem padding interno; em área livre manter proporção. Nome, categoria, descrição (120 caracteres inteiros), frase de assinatura quando existir, textos do modelo quando existirem.
- **Microtextos do modelo (`modelTexts`):** tri-state em `src/templates/model-texts.ts` (`null` = padrão da família, `""` = oculto, texto = customizado) com defaults por família; nunca literais fixos de nicho nem registro profissional falso (“CRP 00/00000” não é padrão). Seção “Textos do modelo” na Identidade só para as famílias que têm configuração.
- **Frase de assinatura opcional:** `DEFAULT_SIGNATURES` em `src/templates/signatures.ts` apenas para famílias com espaço no layout (Apetite, Delicado, Café, Ateliê).
- **Herói/mídia:** flexível (`flex` + piso seguro para o conteúdo máximo + teto para conteúdo curto/mínimo), sem vão no meio; `overflow: hidden` no quadro da foto (inclusive com `transform: scale(zoom)`); foco/zoom da foto aplicados por `coverPhotoStyle`; fallback gráfico próprio quando não há foto/logo em famílias `supportsNoMedia`.
- **Informações:** horário, endereço (link + prévia Google Maps sob demanda, sem chave), observações; rodapé dentro da margem inferior.
- **Contratos:** preservar IDs, `aria-label`, `role`, textos de botões/headings e `data-*` usados pelos testes E2E.

### 2.4 Catálogo e paginação (PDF/editor)
- Usar os shells compartilhados (`IndexPageShell`/`CatalogPageShell`) e o planejador `planner.ts`/`layout-spec.ts`.
- Limites do schema: até **6 categorias** (nome 24) e **40 itens** (nome 48, descrição 160, preço máximo, foto opcional); título do catálogo 24; categoria/descrição do cartão etc. nos limites de `LIMITS`/schema.
- **Altura automática do item** (sem altura fixa por preset); foto do item 160×160 alinhada ao topo; preço + botão “Pedir/Agendar” à direita no PDF; descrição inteira sem corte (até 10 linhas conforme caso) e nome até 3 linhas (sem `line-clamp` escondendo texto permitido).
- Planejador mede texto com métricas reais (`font-metrics.ts`), soma altura por item e quebra por palavra; **sem cabeçalho órfão**, sem estourar área útil, sem quebrar item que ainda cabe, com folga de segurança de 1 px por item.
- Sumário apenas com **2+ categorias e mais de uma página**; links internos reais capa → sumário/catálogo e sumário → categoria.
- **Teto de 24 páginas** (`LIMITS.maxPdfPages`), incluindo a capa e o sumário.
- Página 1080×1920 px = **810×1440 pt (9:16)**; áreas compartilhadas em `layout-spec.ts` (`paddingX 72`, topo 72, base 56, cabeçalho de catálogo 160, rodapé 56, área útil 1536).
- Fontes incorporadas no PDF, imagens otimizadas e links reais/âncoras válidos.

### 2.5 Página web pública (`/c/<slug>` e `/web-sample/...`)
- Mesma identidade visual do modelo: tokens de acabamento (`finishCssVars`), fontes, escala de texto e decoração própria.
- **Herói próprio obrigatório:** para cada `decoration` nova, criar bloco `.wc-hero--<decoration>` em `src/templates/web/web-card.css` (mídia preenchendo o herói, moldura/decoração/overlay, fallback sem foto). Sem isso o hero genérico deixa a imagem em proporção natural e cria vão (~160 px) — foi o bug corrigido nas 6 famílias novas.
- **`modelTexts` e fallbacks na web:** renderizar `badge`, `kicker`, `tag`, `credential`, `highlight` e fallbacks específicos no `WebCard` (`src/features/web-card/web-card.tsx`) com classes `.wc-model*`.
- **Fontes com espaço:** citar os nomes de fonte nas variáveis CSS da web (`quoteFontFamily` em `web-card.tsx`); corrige `"Baloo 2"` (Apetite/Bairro), `"Plus Jakarta Sans"`, `"Barlow Condensed"` etc. **Decisão atual: essa correção é só na web; o PDF mantém o comportamento antigo (Baloo 2 cai para Manrope em Apetite/Bairro).** Se um dia mudar no PDF, revalidar as matrizes de layout/PDF.
- **Responsividade:** mobile-first em ~390 px (sem rolagem horizontal) e desktop centralizado em coluna de até 600 px; botões/CTAs tocáveis; capa → sumário (2+ categorias) → **uma página por categoria** (paginação própria, desacoplada do PDF); navegação Anterior/Próxima, teclado ←/→, swipe, `prefers-reduced-motion`.
- Conteúdo publicado é **snapshot manual**: editar rascunho não altera o ar; “Atualizar página publicada” regrava. `/c/<slug>` inexistente/despublicado responde 404 (inclusive OG image).

### 2.6 Testes e evidências obrigatórias (definition of done)
- Criar/atualizar fixture de amostra em `src/templates/fixtures/sample-cards.ts`; `stress`, `short`, `minimal` e `caps` devem funcionar para a família nova.
- Rodar:
  - `npm run verify` (lint + typecheck + Vitest, inclui registro, contraste, planner, model texts, etc.);
  - `npm run test:db` se mexer em banco/segmento/RLS/Storage;
  - `npm run build`;
  - Playwright: `e2e/layout.spec.ts` (72 modelos × 3 presets + short/minimal/caps/crop/logo/pills/1 coluna; matriz automática via `catalog-data.ts`), `e2e/pdf-matrix.spec.ts` (PDFs reais), `e2e/catalog-fit.spec.ts` (paginação sem quebra evitável), `e2e/action-grid.spec.ts` (se modelo de grade), `e2e/web-layout.spec.ts` (72 combinações web + estresse + interação), `e2e/web-decoration.spec.ts` (acabamento/fonte web dos novos + 72 fontes), `e2e/web-card.spec.ts` (publicar/atualizar/despublicar), `e2e/new-models-dense.spec.ts` (se novo modelo denso), `e2e/editor-fixes.spec.ts`/outros conforme área tocada;
  - `npm run qa:visual` (lâminas em `docs/qa/`, revisão visual humana), `npm run gallery:generate` (miniaturas dos modelos), capturas em `docs/screenshots/`, PDFs de exemplo em `docs/examples/` quando o layout mudar;
  - atualizar `README.md`, `RELATORIO.md`, `planejamento.md` e `docs/historico/` (`progresso.md`, `linha-do-tempo.md`, `decisoes.md`, handoff em `handoffs/AAAA-MM-DD-<assunto>.md`).
- **QA visual humano é obrigatório**: testes garantem ausência de estouro/corte/regressão estrutural, não “boniteza”. Revisar as lâminas `normal` e `stress@Máximo` (e a web em 390 px/desktop).

## 3. Não escopo / o que um layout não pode ter

- **Não pode quebrar os modelos existentes** (aparência/comportamento dos 72 atuais) nem contratos E2E (IDs, `aria-label`, `role`, textos, `data-*`). Mudanças em CSS global/estilos antigos exigem revisão e atualização consciente de testes/documentação.
- **Não pode truncar conteúdo permitido pelo schema** com `line-clamp`, altura fixa de item, fonte reduzida abaixo do piso (1× do Amplo) ou esconder botões/descrições para “caber”.
- **Não pode estourar** a página, a área útil do catálogo ou a margem inferior; não pode ter cabeçalho órfão, item quebrado que ainda caberia, rolagem horizontal na web ou vão central no herói.
- **Não pode desrespeitar escolha explícita do usuário** (`actionColumns: 2` explícito não volta a 1 coluna; `1` não vira grade; `packed` não sobrescreve 2 colunas explícitas).
- **Não pode usar bibliotecas pesadas de animação** (ex.: `framer-motion`) nem animação que dependa de JS; CSS/keyframes + `prefers-reduced-motion`.
- **Não pode depender de fontes/imagens/APIs externas arbitrárias em runtime**; sem chave paga no mapa (link + iframe público sem chave), fotos do banco local/Unsplash, fontes OFL locais.
- **Não pode ter literais fixos de nicho/registro profissional falso** nas famílias com `modelTexts`; usar o tri-state (`null`/`""`/texto).
- **Não pode funcionar só no PDF ou só na web**: precisa funcionar no editor/prévia, no PDF Chromium e na página web publicada (mesma identidade, com paginação própria da web).
- **Não pode alterar limites/schema/RLS/Storage/uploads/regras de segurança sem plano/decisão próprio** (`LIMITS` atuais: 20 cartões, 5 botões, 6 categorias, 40 itens, 24 páginas, tamanhos de campos; `zod`, normalize, RLS, políticas de Storage). Novo segmento exige migração SQL.
- **Fora do produto/escopo desta receita:** QR Code, analytics, domínio próprio, pagamentos/premium, carrinho, formatos A4/impressão, editor livre estilo Canva, seletor de mapa/geocodificação, troca de família de fonte por cartão, animações com biblioteca JS.
- **O que a receita não garante:** qualidade estética (exige QA visual), paridade pixel a pixel web × PDF (a web é mais compacta e tem paginação própria), funcionamento do Chromium na Vercel (smoke test de PDF após deploy), SMTP/hospedagem/backups/rate limiting (dependem de contas/credenciais externas).

## 4. Receita passo a passo

1. **Ler** este guia, `docs/historico/decisoes.md` e, se houver, o plano/handoff da rodada.
2. **Escolher o universo/segmento** (`beauty`, `services`, `food`, `digital`, `independent`; novo segmento exige migração SQL + schema).
3. **Criar a família** em `src/templates/families/<chave>/index.tsx` com 4 acabamentos, paleta/fontes/pesos/raio/`catalogVariant`/`decoration` único; usar `PageFrame`, `IndexPageShell`, `CatalogPageShell`, `CoverInfo`, `ActionIcon`, `planActionGrid` (se grade) e `coverCssVars`.
4. **Criar CSS do modelo** (preferir bloco isolado por prefixo `.f-<chave>`; para as 6 novas, `new-families.css`/`families.css`/`density.css`; não alterar regras existentes sem necessidade).
5. **Registrar** em `registry.ts` e `catalog-data.ts`.
6. **Adicionar fixture** em `sample-cards.ts` (amostra com foto/logo; conferir `stress`/`short`/`minimal`/`caps`).
7. **Configurar textos do modelo** em `model-texts.ts` (se houver) e assinatura padrão em `signatures.ts` (se houver).
8. **Implementar a página web**: `.wc-hero--<decoration>` + classes de decoração/fallback em `web-card.css`; markup de `modelTexts`/fallback em `web-card.tsx`; conferir fonte/peso da capa (`--font-heading`/`--fw-heading`) e citação de fontes com espaço.
9. **Adicionar/estender testes** (unitários de registro/contraste/planner/textos; E2E de acabamento web/fonte, matrizes automáticas).
10. **Rodar a matriz completa** (seção 2.6), corrigir, revisar QA visual e regenerar artefatos.
11. **Documentar e commitar** (docs + código no mesmo fluxo; push em `origin main`).

## 5. Armadilhas conhecidas (aprendidas em rodadas anteriores)

- **Hero web não é automático:** `web-layout.spec.ts` verifica navegação/overflow/clipping, mas não garante herói/decor/`modelTexts` bonitos. Sem `.wc-hero--<decoration>` e markup dedicado, a imagem fica em proporção natural e cria vão. Use `e2e/web-decoration.spec.ts` como contrato mínimo.
- **`cat-*` vazando para a capa:** `.wc--cat-bold .wc-name` já causou fonte/peso/caixa alta errados em várias famílias; regras de variante de catálogo devem ficar no catálogo/sumário e não no `.wc-name`.
- **Fontes com espaço:** `--font-heading: Baloo 2` sem aspas é CSS inválido e herda a fonte do corpo; na web citar via `quoteFontFamily` (`"Baloo 2"`, `"Plus Jakarta Sans"`). No PDF o quirk do Baloo 2 é mantido de propósito (documentado em `decisoes.md`).
- **2 colunas explícitas:** não reintroduzir fallback silencioso que faça `actionColumns: 2` virar 1 coluna; o teste `action-grid.spec.ts` cobre editor e amostras `stress@Máximo`. O clique em “2 colunas” quando `actionColumns` é `null` precisa gravar `2` (não pode ser no-op).
- **Clique/seleção de variante:** “Colunas dos botões” aparece só nos 5 modelos de grade (`supportsActionColumns`); não mostrar nos 13 de coluna única.
- **Contraste:** ajustar paleta por `accessibleAccentText` e rodar `contrast.test.ts`; não “resolver” contraste mudando tamanho de fonte.
- **Catálogo:** não voltar a altura fixa de item nem estimativa por média de caractere; usar `font-metrics.ts`/largura real do texto e `SAFETY=1`; não usar `line-clamp` para esconder descrição permitida.
- **Vitest/E2E podem usar Supabase local:** antes de `test:db`/E2E, confirmar `npx supabase status` (Docker Desktop aberto). Migração pendente aplicar com `npx supabase migration up` (não resetar sem necessidade).
- **Ambiente de artefatos:** `qa:visual` e `gallery:generate` precisam do servidor dev em `http://localhost:3000`; `docs/screenshots/` e `docs/examples/` são versionados.

## 6. Convenção de evolução das regras

- **Sempre que for criar modelo, alterar modelos ou após aprovação de um modelo**, este guia e `docs/historico/decisoes.md` devem ser consultados, atualizados e ampliados com as regras definidas nas interações futuras — antes de encerrar a tarefa.
- Toda regra nova deve virar, sempre que possível, um teste automatizado (unitário ou E2E) para não depender de memória.
- A skill `.opencode/skills/criar-modelo/SKILL.md` é o gatilho para agentes; o conteúdo canônico fica neste documento (evitar duplicar regras divergentes).
