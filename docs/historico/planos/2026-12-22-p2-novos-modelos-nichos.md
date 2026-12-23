# P2 — Novos modelos e nichos (6 famílias × 4 acabamentos = 24 modelos; total 72)

> **Para quem for executar:** REQUIRED SUB-SKILL: `executing-plans` + `test-driven-development`. Depende de P0 e P1 concluídos (`/modelos`, tokens, motion). Ler os mockups em `C:/Users/PICHAU/.opencode/plan/mockups-novos-modelos/` e o `README.md` deles antes de começar. Commits por task (uma família por commit + commits de base).

**Goal:** adicionar os segmentos `digital` e `independent` e 6 novas famílias (Pulso, Estúdio, Assinatura, Cuidado, Ateliê, Rota), 4 acabamentos cada, com fallback forte sem foto/logo, adaptação total ao conteúdo máximo e às regras atuais de layout/paginação. **Os 12 modelos/famílias atuais ficam intocados.**

**Architecture:** nova taxonomia no schema/DB (novos valores no CHECK de `segment` via migração + Zod + wizard/landing/filtros). Cada família nova é um módulo em `src/templates/families/<key>/index.tsx` seguindo o contrato `FamilyDefinition` (`FINISHES`, `Cover`, `IndexPage`, `CatalogPage`), com CSS isolado em novo arquivo `src/templates/families/new-families.css` (importado em `src/app/layout.tsx` após `families.css`). Catálogo/sumário reutilizam `CatalogPageShell`/`IndexPageShell` com os tokens do acabamento e uma das 4 variantes existentes (`bold`/`linen`/`menu`/`cards`). `registry.ts`/`catalog-data.ts` registram as famílias; as matrizes E2E (`layout.spec.ts`, `pdf-matrix.spec.ts`, `web-layout.spec.ts`) iteram `CATALOG_FAMILIES` e passam a validar os 72 modelos automaticamente. Página web ganha estilos `wc--deco-*` próprios para os novos `decoration`.

**Spec:** item 4 do diagnóstico + resposta do usuário (22/12/2026): famílias aprovadas; acabamentos criados conforme o tema; modelos novos podem ser “coringa” (servem para vários segmentos e não exigem capa/logo); novos layouts obedecem todas as regras atuais de conteúdo máximo, herói fluido, botões preenchendo espaço, sem vão, sem quebra, sem paginação fora do catálogo. Mockups aprovados: `mockups-novos-modelos/*.png`.

## Global Constraints
- **Não modificar** `src/templates/families/{editorial,noir,delicado,cristal,confianca,rota,bairro,tecnico,apetite,urbano,cafe,forno}/**`, nem regras existentes de `families.css`, `editorial.module.css`, `document.css`, `web-card.css` (só acrescentar seletor novo `wc--deco-*` no fim de `web-card.css` se necessário). `families.css` atual tem 80KB; **não** acrescentar as novas famílias nele — usar `new-families.css`.
- **Contrato de dados (data attrs) que os testes de layout exigem em toda capa:**
  - `<PageFrame id="capa" ... data-page-kind="cover">` (via PageFrame);
  - herói com `data-cover-hero`; bloco identidade com `data-cover-identity`; bloco inferior (ações+info+rodapé) com `data-cover-bottom`;
  - foto de capa `<img ... data-cover-photo style={coverPhotoStyle(cover)}>` dentro de um wrapper com `overflow: hidden` (teste `?crop=1` em 48→72 modelos);
  - logo `<img ... data-logo>`; wrappers de logo quadrados/redondos fixos com `data-logo-frame` (teste `?logo=1` exige object-fit cover, sem padding, overflow hidden, preenchendo o frame; se o layout não tiver quadro fixo quadrado, não usar `data-logo-frame`; ainda assim é obrigatório existir ao menos um `img[data-logo]` quando `cover.logoSrc` existe);
  - `CoverInfo` compartilhado (horário/endereço/observações) e ações como `<a href>` reais; botão do catálogo quando `cover.catalogCta`; rodapé `<footer>` ou `[class*="__foot"]`.
  - **Herói fluido:** `data-cover-hero` deve absorver a sobra com `flex: 1 0 0`, `min-height` igual ao piso de segurança do conteúdo máximo e `max-height` teto; o bloco inferior com `margin-top: auto` + `padding-top` (fallback para cartão mínimo). O teste “conteúdo curto” exige `heroGap <= 64` (identidade.top - hero.bottom) e `gap <= 64` (bottom.top - identity.bottom) em todos os modelos; o teste “cartão mínimo” exige altura do herói ≤1160px e rodapé entre 1830–1900px; o teste de estresse exige sem overflow/corte; o teste de pills do P0 só afeta famílias específicas, então nos novos modelos garanta que chips/pills com padding próprio vençam o reset `.pdf-page p` (usar `<span>`/`<div>` ou classe com especificidade `.pdf-page p.f-...`).
- **Conteúdo máximo:** todos os textos do schema (nome 40, categoria 28, descrição 120, assinatura 40, horário 80, endereço 120, observações 100, 5 botões rótulo 24, até 5 links livres, título catálogo 24, 6 categorias × 40 itens) precisam caber nos 3 presets (`amplo`/`maior`/`maximo`) sem corte; clamps de nome/descrição (`tp-clamp-2`, `tp-desc`, etc.) só se o texto máximo couber. Usar clamp de linhas apenas com folga comprovada pela matriz.
- **Sem foto/logo/endereço:** cada família deve ter fallback gráfico próprio quando `coverPhotoSrc`/`logoSrc` são nulos (monograma e composição decorativa) e não pode exibir “buracos” (ex.: espaço reservado para foto vazia). Sem endereço/horário/notas, `CoverInfo` simplesmente não renderiza; o layout não pode depender desses campos para preencher espaço (ações/identidade/herói se ajustam).
- **Sem paginação fora do catálogo:** sempre capa (1) + [sumário opcional] + catálogo; sumário só como `IndexPageShell` (mesma regra global). Catálogo usa `CatalogPageShell` e o planejador atual (`estimateCatalogItemHeight`/`planCatalog`); novas famílias entram no contexto de fonte/caixa/verbo existente via tokens (`fonts`, `catalogVariant`) — não criar outro planejador.
- **Regra de 3+ ações:** layouts com grade de ações devem distribuir o espaço vertical (ex.: `flex: 1` nas linhas/grid ou herói flexível) para não deixar vão entre identidade e bloco inferior com 1–5 botões, e com 5 botões + catálogo caber no estresse máximo.
- **Microtextos sempre via `modelTexts` (ver Task 2.2b):** nenhuma família nova renderiza literal fixo de selo/kicker/tag/registro; usar `resolveModelTexts`/`cover.modelTexts`. Exemplos dos mockups (inclusive “CRP 00/00000”) são placeholders ilustrativos; quando o texto resolvido é `null`, o elemento não é renderizado e o layout se ajusta (sem buraco). Os textos fixos decorativos que não são conteúdo (ex.: “Feito à mão” do rodapé? usar `tag` também) devem ser evitados.
- **Adaptação tipográfica e “modo denso” (obrigatório para o cenário do usuário: imagens + 5 botões + catálogo + preset Máximo):**
  - Cada capa nova calcula classes determinísticas a partir do conteúdo (server/client-safe, sem medir DOM): `data-density="dense"` quando total de botões (ações + CTA catálogo) ≥ 5 OU quando `businessName.length > 24` OU `description.length > 80`; `data-name-size="xl|lg|md"` por comprimento do nome (`≤16`, `≤28`, `>28`) e `data-desc-size` similar. CSS define tamanhos de fonte/espaçamentos/alturas de botão para cada bucket, garantindo que o nome máximo (40 chars, inclusive tudo maiúsculo no teste caps) caiba sem corte (clamp só se o máximo couber; usar `tp-clamp-3` se necessário) e que os 5 botões + catálogo caibam no preset Máximo com foto e logo preenchidos.
  - Botões em `dense`: reduzir altura (ex.: 94px→76px), gaps (18→10), fonte (30–40→26–28) mantendo leitura; com poucos botões, as linhas/cards podem esticar (`flex:1`/`grid-auto-rows:1fr` com teto) para preencher a sobra sem vão.
  - Herói flexível (`flex:1 0 0` + `min-height` de segurança + `max-height` teto) e bloco inferior `margin-top:auto; padding-top` para absorver sobra no curto/mínimo e encolher até o piso no estresse.
  - **Foto/logo sempre suportados:** cada capa nova tem slot opcional para `coverPhotoSrc` (wrapper `overflow:hidden`, `img data-cover-photo style={coverPhotoStyle(cover)}`) e `logoSrc` (`img data-logo`; se quadro fixo quadrado/redondo, `data-logo-frame` com `object-fit:cover`, padding 0, overflow hidden). Sem foto/logo, fallback gráfico próprio (nunca placeholder vazio).
  - **Validação dedicada (nova):** criar `e2e/new-models-dense.spec.ts` que percorre as 24 combinações novas em `?fixture=stress&scale=maximo` (que tem logo + foto de capa + 5 botões + catálogo + todos os campos no limite) e `?fixture=short&scale=maximo` (5 botões + catálogo + imagem + logo, texto curto), usando `inspectLayout` e `inspectCoverGap`, afirmando: sem overflow/corte/rodapé fora da margem, `heroGap`/`gap ≤ 64`, contagem de ações/CTA visíveis = 6 no stress, presença de `img[data-cover-photo][data-logo]` e `data-density="dense"` no estresse; também gerar lâminas de QA (PNG) dos 24 modelos em `stress@maximo` para revisão visual antes do fechamento (script em `scripts/` ou temp, sem versionar artefatos além dos oficiais).
- **Novos testes contínuos:** ao final, `layout.spec.ts` (9 testes) roda automaticamente nos 72 modelos (short, stress 72×3, crop, logo, caps, minimal), `pdf-matrix.spec.ts` 72 PDFs, `web-layout.spec.ts` 72 combinações + estresse. Orçamento de tempo de matrizes cresce 1,5× (~10 min layout + ~2 min PDF + ~2,5 min web); aceitável.
- **Docs/artefatos** ao final: `gallery:generate` passa a gerar 72 miniaturas; README/relatório/planejamento com counts 18 famílias/72 modelos; landing/galeria derivam contadores.

---

### Task 2.1 — Taxonomia: segmentos `digital` e `independent`

**Files:**
- Create: `supabase/migrations/20261223000001_segments_expand.sql`
- Modify: `src/features/cards/schema.ts` (`SEGMENTS`, `SEGMENT_LABELS`)
- Modify: `src/templates/types.ts` (`Universe` adiciona `'digital' | 'independent'`; `FamilyMeta` ganha `styles?: string[]` e `supportsNoMedia?: boolean` opcionais)
- Modify: `src/templates/registry.ts` (`UNIVERSE_LABELS` adiciona rótulos; `universeForSegment` passa a retornar `'digital'|'independent'` para os novos segmentos; exportar helper `segmentForUniverse(universe): Segment`)
- Modify: `src/features/gallery/new-card-wizard.tsx` (`SEGMENT_OPTIONS`: 6 opções com ícones; textos: `digital` = “Serviços digitais & criadores” — “Social media, design, dev, consultoria online”; `independent` = “Autônomos & a domicílio” — “Eletricista, diarista, técnico, pet, beleza móvel”)
- Modify: `src/app/page.tsx`/`audience-strip`/`/modelos` filtros (P1 pode ter deixado preparado; adicionar nichos novos)
- Modify: testes: `tests/templates/registry.test.ts` (atualizar contagens para 18 famílias/72 modelos e `listGalleryModels`), `tests/db/*` (novo caso inserindo cartão com segment `digital`/`independent` via cliente autenticado ou atualizar teste RLS existente), `e2e/public.spec.ts`/`e2e/models-gallery.spec.ts` (filtros/abas novos), `README`/docs.
- Migração SQL (conferir nome real do constraint no banco: `cards_segment_check` e `card_publications_segment_check`; se necessário descobrir com `\d public.cards` no psql local):
```sql
alter table public.cards drop constraint cards_segment_check;
alter table public.cards add constraint cards_segment_check
  check (segment in ('beauty', 'services', 'food', 'digital', 'independent', 'other'));
alter table public.card_publications drop constraint card_publications_segment_check;
alter table public.card_publications add constraint card_publications_segment_check
  check (segment in ('beauty', 'services', 'food', 'digital', 'independent', 'other'));
```
- **Atenção:** a coluna `card_publications.segment` e `cards.segment` têm check inline; confirmar o nome via `select conname, pg_get_constraintdef(oid) from pg_constraint where conrelid in ('public.cards'::regclass, 'public.card_publications'::regclass);`. Se o nome divergir, ajustar a migração. Testar com `npx supabase db reset` e `npm run test:db` (18+ testes passando).

**Steps:**
- [ ] 1. Escrever/atualizar testes unitários de schema/registry esperando os novos segmentos/univers e labels (FAIL antes da implementação).
- [ ] 2. Implementar migração + schema/zod/labels/wizard/registry; rodar `npx supabase db reset`, `npm run test:db`, `npx vitest run tests/templates/registry.test.ts` (PASS).
- [ ] 3. Ajustar filtros/landing para exibir os novos nichos (antes das famílias novas aparecerem, filtros vazios são aceitáveis com estado vazio; idealmente fazer esta task junto da 2.2/2.3 ou liberar filtros apenas quando famílias existirem — decisão: introduzir os segmentos no wizard já com “Em breve” desabilitado até a primeira família chegar? Melhor: fazer Task 2.1 e 2.2 juntas no mesmo commit para não expor nicho sem modelo; ver Task 2.2).
- [ ] 4. Commit (junto com 2.2): `feat(db,templates): segmentos digital/independent e familias iniciais`.

---

### Task 2.2 — Base de implementação das novas famílias + fixtures para os novos universos

**Files:**
- Create: `src/templates/families/new-families.css` (novas classes `.f-pulso…`, `.f-estudio…`, `.f-assinatura…`, `.f-cuidado…`, `.f-atelie…`, `.f-rota…`; zero alteração em classes antigas)
- Modify: `src/app/layout.tsx` (importar `./templates/families/new-families.css` depois de `families.css`)
- Modify: `src/templates/fixtures/sample-cards.ts`:
  - adicionar assets existentes em `public/samples` para novos samples (`stockFlores = stock-flores.jpg`, `stockModa = stock-moda.jpg`, `stockBolo = stock-bolo.jpg`, `stockOficina = stock-oficina.jpg`, `stockLimpeza = stock-limpeza.jpg` — conferir existência; usar `sampleAsset` e incluir em `SAMPLES`/`SAMPLE_ASSET_URLS` com as dimensões reais via `sharp` ou valores 1200×1500/700×700; confirmar dimensões antes).
  - criar `buildDigitalSampleContent()` (Pulso/Estúdio/Assinatura: sem endereço, `notes`/`hours` como “Atendimento online…” etc; sem foto ou com foto stock; 4–5 ações; catálogo com 2–3 categorias) e `buildIndependentSampleContent()` (Cuidado/Ateliê/Rota: “a domicílio”/“encomendas”); `buildSampleContent(universe, familyKey)` passa a rotear `universe === 'digital'`/`'independent'` (ou por familyKey) para esses builders; `buildSampleRecord` continua.
  - `buildStressContent(segment)`/`buildStressRecord`: aceitar os novos `Segment` (o conteúdo usa `verb: segment==='food'?'pedir':'agendar'`; para `food`/`digital`/`independent` decidir verbo; manter comportamento para beauty/services/food/other).
- Modify: `src/templates/catalog-data.ts` (novas famílias com `universe: 'digital' | 'independent'`, 4 finishes cada; ordem das famílias existentes preservada, novas entram depois de `forno` ou intercaladas por universo? **Decisão:** acrescentar ao final na ordem Pulso, Estúdio, Assinatura, Cuidado, Ateliê, Rota; `listFamilies` já coloca sugeridas do universo primeiro).
- Modify: `src/templates/registry.ts` (importar novas famílias e `FINISH_TOKENS`).
- Modify: `tests/templates/registry.test.ts` (18/72; `decorations.size` 18; `listGalleryModels` 72; sugestões: beauty 16 first etc).
- Modify: `tests/templates/contrast.test.ts` (descrições “48” → dinâmico; o loop já cobre todos os tokens).
- Modify: `e2e/public.spec.ts`/`landing`/`models-gallery` (contadores 72/18; filtros novos com modelos).

**Steps:**
- [ ] 1. Confirmar assets/dimensões e criar CSS base vazio + import; testes de registry atualizados para 18/72 falham (FAIL).
- [ ] 2. Implementar amostras e estrutura; só passarão quando as 6 famílias existirem (Tasks 2.3–2.8). Estratégia de commits: Task 2.1+2.2 preparadas junto da primeira família (Pulso) para manter a suíte verde em cada commit? **Ruling do plano:** para manter `verify` verde a cada commit sem 6 famílias de uma vez, implementar **uma família por task**, registrando-a em `catalog-data`/`registry` imediatamente; atualizar `registry.test.ts` para usar `FAMILIES.length`/`TOTAL_MODELS` dinâmicos (ex.: `expect(TOTAL_MODELS).toBe(FAMILIES.length * 4)` e asserts explícitos finais apenas na Task 2.8 com 72). Os testes de UI que esperam 48 na landing devem usar `MODEL_COUNT` para não quebrar entre commits. Assim cada commit fica verde.
- [ ] 3. Commit base com Task 2.1 + infra + Pulso (Task 2.3).

### Task 2.2b — Textos do modelo (`modelTexts`) customizáveis/ocultáveis

**Motivo (pedido do usuário 22/12/2026):** os mockups têm microtextos específicos (Pulso “Disponível para projetos”, Estúdio “Portfólio · 2026” e tag “Direção de arte”, Cuidado “CRP 00/00000”/“Agendamento online”, Assinatura “Consultoria estratégica”, Ateliê “Feito à mão”, Rota “Atende em domicílio”). Nenhum pode ficar chumbado no componente: cada um precisa ser **customizável e ocultável** para o modelo servir a vários nichos. Os textos de exemplo dos mockups são ilustrativos; **não** usar “CRP 00/00000” como valor padrão (risco de dado falso) — o padrão de `credential` é `null` (oculto).

**Files:**
- Modify: `src/features/cards/schema.ts` — adicionar `modelTextsSchema`:
  ```ts
  export const MODEL_TEXT_LIMITS = { badge: 32, kicker: 40, tag: 32, credential: 40, highlight: 40 } as const;
  export const modelTextsSchema = z.object({
    badge: z.string().trim().max(32).nullable(),
    kicker: z.string().trim().max(40).nullable(),
    tag: z.string().trim().max(32).nullable(),
    credential: z.string().trim().max(40).nullable(),
    highlight: z.string().trim().max(40).nullable(),
  });
  ```
  Em `cardContentSchema`, campo `modelTexts: modelTextsSchema.default({ badge: null, kicker: null, tag: null, credential: null, highlight: null })` (default garante cartões/snapshots antigos sem o campo). Exportar tipo `ModelTexts`.
- Modify: `src/features/cards/defaults.ts` — `createEmptyContent` inclui `modelTexts: { badge: null, kicker: null, tag: null, credential: null, highlight: null }`.
- Modify: `src/features/cards/normalize.ts` — preencher `modelTexts` ausente/inválido com os defaults (mesmo padrão dos presets de texto), preservando `null`/`""`/texto.
- Create: `src/templates/model-texts.ts` (puro, sem React/registry para ser usável em server/client):
  ```ts
  export type ModelTextKey = keyof ModelTexts;
  export interface ModelTextField { label: string; hint: string; placeholder?: string; limit: number; default: string | null; }
  export const MODEL_TEXT_CONFIG: Partial<Record<string, Partial<Record<ModelTextKey, ModelTextField>>>> = { ... };
  export interface ResolvedModelTexts { badge: string | null; kicker: string | null; tag: string | null; credential: string | null; highlight: string | null; }
  export function resolveModelTexts(familyKey: string, texts: ModelTexts): ResolvedModelTexts;
  ```
  Regra tri-state (igual `signature`): `null`/ausente = usa `default` da família; `""` = oculta; texto = valor customizado (trim). Se a família não declara a chave, resolve `null`.
- Config inicial por família (todas as labels/hints em pt-BR):
  - **Pulso:** `badge` default “Disponível para projetos” (label “Selo de status”; placeholder idem; hint “Aparece no topo. Deixe em branco para ocultar.”); `highlight` default `null` (label “Destaque (ex.: @seu.usuario)”; placeholder “@seu.usuario · links”).
  - **Estúdio:** `kicker` default “Portfólio” (label “Linha superior”; placeholder “Portfólio · 2026”); `tag` default “Direção de arte” (label “Etiqueta da foto”; placeholder “Direção de arte”).
  - **Assinatura:** `kicker` default “Consultoria estratégica” (label “Linha do brasão”); `credential` default `null` (label “Registro profissional”; placeholder “Ex.: OAB, CRC, CRM”).
  - **Cuidado:** `badge` default “Agendamento online” (label “Selo de status”); `credential` default `null` (label “Registro profissional”; placeholder “Ex.: CRP 00/00000 · CRM · CREF”); `tag` default `null` (opcional “Etiqueta”).
  - **Ateliê:** `tag` default “Feito à mão” (label “Selo redondo”; placeholder “Feito à mão”); a frase manuscrita usa `signature` existente — adicionar default em `src/templates/signatures.ts` para `atelie` (“com tempo e afeto”), sem alterar as 3 famílias atuais; se `signature === ''`, ocultar.
  - **Rota:** `badge` default “Atende em domicílio” (label “Selo de atendimento”; placeholder “Atende em domicílio”); demais chaves `null`.
- Modify: `src/templates/types.ts` — `CoverModel` ganha `modelTexts: ResolvedModelTexts` (valores já resolvidos, `string | null`).
- Modify: `src/templates/render-model.ts` — `buildCoverModel` resolve e inclui `modelTexts: resolveModelTexts(familyKey, content.modelTexts)` (ajustar assinatura de `buildCoverModel` para receber `familyKey` ou resolver em `buildCardRenderModel` e passar). Web-card que reutiliza `CoverModel` (ver `src/features/web-card/web-model.ts`) também recebe os textos resolvidos sem código extra.
- Modify: `src/features/editor/panels/identity-panel.tsx` — nova subseção “Textos do modelo” (renderizada só se `MODEL_TEXT_CONFIG[familyKey]` tiver chaves): para cada campo, `Field` com label, `HelpTip` (hint), input com `maxLength`, contador, `placeholder` (default), valor exibido = `content.modelTexts[key] ?? ''`? **Atenção ao tri-state:** exibir `content.modelTexts[key] ?? default ?? ''` no input; se usuário digitar algo diferente do default, gravar string; botão “Usar padrão” (volta para `null`) aparece quando `content.modelTexts[key] !== null`; para ocultar, o hint explica “Apague o texto para ocultar” e quando o input fica vazio gravar `""` (não `null`). Alternativa mais simples de UX: input com valor `custom ?? default ?? ''`; onChange: se valor atual === default e usuário ainda não editou, tratar edição normal; **implementação recomendada:** mostrar input controlado com `value={content.modelTexts[key] ?? default ?? ''}` e placeholder; botão “Restaurar padrão” quando `content.modelTexts[key] !== null`; onChange grava `""` se vazio, senão o texto; botão restaura `null`. Assim o usuário vê o texto efetivo e pode apagar para ocultar. IDs `model-text-badge`, `model-text-kicker`, `model-text-tag`, `model-text-credential`, `model-text-highlight`. Campos só aparecem em famílias novas que os usam (Editorial etc. permanecem sem a seção).
- Modify: `src/features/publications/schema.ts` / `snapshot` — garantir que snapshot parseia cartões antigos sem `modelTexts` (default do Zod) e preserva o objeto ao publicar/atualizar; conferir `tests/templates/*`, `tests/publications/*` e adicionar teste.
- Modify: `tests/cards/normalize.test.ts` (ou novo `tests/cards/model-texts.test.ts`) + `tests/templates/render-model.test.ts`:
  - schema aceita conteúdo antigo sem `modelTexts` e aplica defaults;
  - normalize preenche `modelTexts` ausente;
  - `resolveModelTexts('pulso', { badge: null,... })` → `badge: 'Disponível para projetos'`, demais null;
  - `badge: ''` → `null` (oculta); `badge: 'Aberto a freelas'` → valor custom;
  - `resolveModelTexts('editorial', ...)` → todos null (não afeta modelos atuais);
  - `buildCardRenderModel` em Pulso/Estúdio/Cuidado/Ateliê/Rota expõe `cover.modelTexts` resolvido;
  - `signatures` default de `atelie`.
- Create: `e2e/model-texts.spec.ts` (TDD):
  1. criar cartão novo modelo Pulso (via galeria/wizard ou `?modelo=pulso:neon` após Task 1.4); aba Identidade mostra seção “Textos do modelo” com “Selo de status”; prévia contém “Disponível para projetos” por padrão;
  2. alterar para “Aberto a novos projetos” → prévia atualiza ao vivo; recarregar mantém (autosave);
  3. apagar o texto → selo some da prévia; recarregar continua oculto (`""` persistido);
  4. clicar “Restaurar padrão” → texto padrão volta;
  5. trocar para modelo Editorial na aba Modelo → seção “Textos do modelo” some; conteúdo customizado permanece salvo (não é perdido ao trocar de família); voltar para Pulso restaura o texto custom;
  6. Cuidado: `credential` vazio não mostra “CRP” nenhum; preencher “CRP 00/00000” mostra no topo;
  7. PDF real gerado com texto customizado contém o texto (pdfjs `inspectPdf`).
- Atualizar `README.md`/docs do editor (seção de identidade menciona “Textos do modelo” para novas famílias).

**Steps:** testes unitários+e2e primeiro (FAIL) → schema/defaults/normalize/config/resolve/render-model/editor → PASS → commit `feat(cards): textos do modelo customizaveis para as novas familias`.

---

### Especificação das 6 famílias (tokens exatos dos mockups)

Todas usam `headingWeight`/`bodyWeight` coerentes com a fonte (ex.: Fraunces 600, Playfair 600, DM Serif 400, Sora 700/800, Manrope 700/800, Barlow Condensed 700, Bebas Neue 400, Fredoka 500), `radius` aproximado do mockup (Pulso 26, Estúdio 16, Assinatura 6, Cuidado 28, Ateliê 10, Rota 10), `decoration` próprio (`pulse`, `collage`, `crest`, `arch`, `stamp`, `hazard`), `catalogVariant` indicado. As cores abaixo são as dos mockups; `accessibleAccentText` calcula `--accent-text`; **rodar `contrast.test.ts` e ajustar pontualmente os pares que ficarem <4,5:1 (texto) ou <3:1 (accent-text), preservando o visual**. Em cada acabamento, definir `surface` (claro `#FFFDF9` ou escuro `rgba`? **Precisa ser hex** por causa do teste de contraste `palette` — usar superfície clara para fundos claros e um tom um pouco mais claro que `bg` para fundos escuros, ex.: neon surface `#1A1D2B`, ink `#F4F6FF`, inkSoft `#C9D0E0`, muted `#9AA3B8`, line `#2A3045`, accentSoft `#23283A`, bgAlt `#151824`).

#### 2.3 Pulso — `digital` · catálogo `bold` · decoration `pulse`
- **Nichos:** social media, design, dev, marketing, consultoria online, criadores.
- **Pra quem:** profissionais digitais sem local fixo; funciona com ou sem foto (capa não usa foto; foco em marca + link/handle). Logo opcional: monograma quadrado accent; se `logoSrc`, exibir `img[data-logo]` no mesmo quadro (aplicar `object-fit: cover` se quadro fixo—para não ser `data-logo-frame`, usar `img` com `max-width/max-height` ou definir `data-logo-frame` e preencher).
- **Mockup de referência:** `familia-pulso.png`.
- **Acabamentos:**
  1. `neon` — bg `#0C0D14`, bgAlt `#151824`, surface `#1A1D2B`, ink `#F4F6FF`, inkSoft `#C9D0E0`, muted `#9AA3B8`, accent `#D8FF3E`, accentInk `#0C0D14`, accentSoft `#23283A`, line `#2A3045`, highlight `#FF4FD8`, highlightInk `#0C0D14`; fontes heading Sora (800) / body Manrope (600).
  2. `chrom` — bg `#F3F1EA`, bgAlt `#E7E3D8`, surface `#FFFDF9`, ink `#0C0D14`, inkSoft `#33384A`, muted `#5B6070`, accent `#2D4BFF`, accentInk `#FFFFFF`, accentSoft `#DFE4FF`, line `#D5D8E4`, highlight `#FF5A36`, highlightInk `#FFFFFF`; Sora (800) / Manrope (600).
  3. `sunset` — bg `#FFF1E4`, bgAlt `#FFE0CE`, surface `#FFFDF9`, ink `#2A1730`, inkSoft `#4A2E48`, muted `#7A5B62`, accent `#FF5A36`, accentInk `#FFFFFF`, accentSoft `#FFD8C4`, line `#F0CDBD`, highlight `#6B3FA0`, highlightInk `#FFFFFF`; Plus Jakarta Sans (800) / Sora (500).
  4. `menta` — bg `#0E2B27`, bgAlt `#163B35`, surface `#173B35`, ink `#F2FFF9`, inkSoft `#D2EBE2`, muted `#9EC9BC`, accent `#8CF5D2`, accentInk `#0E2B27`, accentSoft `#1B433C`, line `#2A544C`, highlight `#FFD166`, highlightInk `#1A1405`; Sora (800) / Manrope (500).
- **Layout da capa (espelhar mockup):** padding ~76px; topo: logo/monograma quadrado 104px + chip de status vindo de `cover.modelTexts.badge` (default “Disponível para projetos”; `null` → não renderiza o chip; `""` oculta; custom usa o texto do usuário). `cover.categoryLabel` → eyebrow; nome grande com escala por comprimento (`data-name-size`); descrição; bloco de destaque (`highlight` pill) vindo de `cover.modelTexts.highlight` (default `null`; quando preenchido exibe até 1 linha/clamp 2 com `@` ou links; quando `null` não renderiza e a identidade absorve o espaço). **`cover.notes` continua sempre no `CoverInfo` do rodapé** (não duplicar em outro bloco); `hours`/`address` idem.
  - ações: grade 2 colunas (2×2) com blocos altura ~94px, primeiro primário (accent), demais borda suave; `actionColumns === 1` → 1 coluna; com 5 ações + botão catálogo em 2 col: 3 linhas, CTA do catálogo em linha inteira (full-width), ímpar full-width; em `data-density="dense"` reduzir altura/gap/fonte conforme regra global. O **bloco de identidade/herói** é `flex: 1 0 0` com `justify-content:center` e teto; ações ficam no bloco inferior com `margin-top:auto; padding-top` (gap≤64 no curto/mínimo; no estresse o herói encolhe até o piso e tudo cabe).
  - **foto/logos:** foto de capa opcional (`coverPhotoSrc`) entra como faixa/recorte de fundo atrás da composição (wrapper `overflow:hidden`, `data-cover-photo`, estilo `coverPhotoStyle`), escurecida/tingida para manter contraste do texto; sem foto, a composição gráfica de grade/glow é o fundo. Logo: se `logoSrc`, substituir o monograma no quadro 104px (`data-logo-frame`, img `object-fit:cover`, padding 0, overflow hidden); senão monograma `cover.monogram`.
  - rodapé: divisor + `CoverInfo` (horas/endereço/observações) + linha final com `businessName` e `pageLabel`.
- **Catálogo:** `CatalogPageShell` com `catalogVariant: 'bold'` e tokens (alinhamento/cores ok).
- **Web card:** `wc--deco-pulse` (fundo com grade/glow e bloco de nome forte; sem hero foto ou com bloco decorativo; basta estilo distinto e testes de web-layout passarem).
- **Testes específicos (além das matrizes automáticas):** render-sample `<family>/<finish>` nos 4 acabamentos em `?fixture=short&scale=maximo`, `?fixture=stress&scale=maximo`, `?fixture=minimal&scale=maximo`, `?crop=1` (sem foto? crop test requires `data-cover-photo` — **atenção:** o teste de crop em `layout.spec` exige `img[data-cover-photo]` em todos os modelos; para famílias sem foto por design, o teste quebraria. **Decisão:** toda família deve suportar foto de capa quando o usuário envia (mesmo que o mockup não use): Pulso exibe a foto como fundo/faixa atrás do nome (ou bloco lateral) com `data-cover-photo` e wrapper `overflow:hidden`; sem foto usa a composição gráfica. Assim `?crop=1` continua válido para os 6 novos modelos. O mesmo para Rota: mostrar foto opcional como faixa/recorte acima/dentro do herói; sem foto o layout forte tipográfico. **Ruling importante:** todos os novos templates aceitam foto de capa e logo opcionais e renderizam-nos com os data attrs exigidos.)
- **Steps:** criar `pulso/index.tsx` + CSS em `new-families.css` + registrar em registry/catalog-data; adicionar sample digital; rodar `estimate`/render sample; rodar `npx playwright test e2e/layout.spec.ts -g "amostras padrão e de estresse"` (ou subset) e `npx vitest run tests/templates`; screenshot comparar com mockup; commit.

#### 2.4 Estúdio — `digital` · catálogo `linen` · decoration `collage`
- **Nichos:** designers, fotógrafos, ilustradores, arquitetos, portfólio criativo.
- **Mockup:** `familia-estudio.png`.
- **Acabamentos:**
  1. `galeria`: bg `#F6F3EC`, bgAlt `#ECE6D9`, surface `#FFFDF9`, ink `#15130F`, inkSoft `#3E3A33`, muted `#6C665C`, accent `#1D3FBF`, accentInk `#FFFFFF`, accentSoft `#E3E5F5`, line `#DDD4C4`, highlight `#E0A458`, highlightInk `#2A1C07`; Fraunces 600 / Manrope 500.
  2. `carvao`: bg `#17161A`, bgAlt `#222027`, surface `#201F24`, ink `#F4EFE6`, inkSoft `#D0C8BD`, muted `#A7A0A0`, accent `#FF6B4A`, accentInk `#17161A`, accentSoft `#2A2830`, line `#34313A`, highlight `#E9C46A`, highlightInk `#1F1708`; Fraunces 600 / Manrope 500.
  3. `salvia`: bg `#DEE6D7`, bgAlt `#CDD8C3`, surface `#F4F6F0`, ink `#1C2E26`, inkSoft `#34483D`, muted `#53685B`, accent `#B95536`, accentInk `#FFF7EE`, accentSoft `#C9D7BF`, line `#BFCDB5`, highlight `#E8C46B`, highlightInk `#2A1D05`; DM Serif Display 400 / Plus Jakarta Sans 500.
  4. `areia`: bg `#EFE6D8`, bgAlt `#E3D6C2`, surface `#FCF7EF`, ink `#2F261E`, inkSoft `#4A3E33`, muted `#786B5C`, accent `#6B7C4A`, accentInk `#FFFFFF`, accentSoft `#E2D5C1`, line `#D4C5AE`, highlight `#C96B45`, highlightInk `#FFF9F2`; Playfair Display 600 / Manrope 500.
- **Layout:** topo monograma em círculo fino + kicker vindo de `cover.modelTexts.kicker` (default “Portfólio”; oculto se `null`/ocultado); herói colagem: blocos accent/highlight + moldura offset + foto (se houver; `data-cover-photo`, wrapper overflow hidden) ou fallback gráfico com monograma grande + círculo highlight + moldura tracejada; etiqueta sobre a foto vinda de `cover.modelTexts.tag` (default “Direção de arte”; oculta se `null`); `cover.categoryLabel` como eyebrow e `cover.description`; ações como lista de linhas com divisórias (primeira linha primária preenchida; em dense, linhas ~72px), sem cápsulas; `CoverInfo` e rodapé. Logo: no círculo do topo com `data-logo-frame` se houver.
- **Catálogo:** `linen`; web decoration `collage`.

#### 2.5 Assinatura — `digital` · catálogo `menu` · decoration `crest`
- **Nichos:** advogados, contadores, consultores, coaches, financistas; online/presencial.
- **Mockup:** `familia-assinatura.png`.
- **Acabamentos:**
  1. `marinho`: bg `#0E1B2C`, bgAlt `#172A42`, surface `#15263C`, ink `#F7F1E5`, inkSoft `#D9D2C4`, muted `#A9B4C4`, accent `#C9A45C`, accentInk `#0E1B2C`, accentSoft `#1C2E45`, line `#273B55`, highlight `#E7D7B7`, highlightInk `#1A1408`; Playfair Display 600 / Lora 500.
  2. `borgonha`: bg `#471722`, bgAlt `#5B2230`, surface `#521B28`, ink `#F9F0E3`, inkSoft `#E4CDBF`, muted `#C9AEAD`, accent `#D6A75B`, accentInk `#3A1019`, accentSoft `#5E2432`, line `#6B3140`, highlight `#E8C98F`, highlightInk `#2B1608`; DM Serif Display 400 / Manrope 500.
  3. `pedra`: bg `#ECEAE4`, bgAlt `#E0DDD5`, surface `#F8F6F1`, ink `#202328`, inkSoft `#3D4045`, muted `#6B6D70`, accent `#A2653B`, accentInk `#FFFDF8`, accentSoft `#DCD8CF`, line `#CFCAC0`, highlight `#C7A17A`, highlightInk `#221407`; Fraunces 600 / Manrope 500.
  4. `esmeralda`: bg `#103028`, bgAlt `#1A4035`, surface `#183B31`, ink `#F2E8D2`, inkSoft `#D9CFB8`, muted `#A8BFB0`, accent `#CDB173`, accentInk `#0E2A23`, accentSoft `#1C4339`, line `#2C5548`, highlight `#DCC48D`, highlightInk `#1D1608`; Playfair Display 600 / Lora 500.
- **Layout:** brasão circular (monograma `cover.monogram`; se logo, substituir o conteúdo do círculo por `img[data-logo]`, wrapper com `data-logo-frame`, overflow hidden, `object-fit:cover`, padding 0). Topline com filetes e texto de `cover.modelTexts.kicker` (default “Consultoria estratégica”; oculto se `null`); `credential` opcional (default `null`, ex.: “OAB/CRC/CRM”) exibido em linha pequena abaixo do brasão quando preenchido; categoria (`categoryLabel`) em caixa alta espaçada; nome grande (centralizado, escala por comprimento, até 2–3 linhas); descrição; ações em botões retangulares (radius ~8) com ícone esquerda + seta direita, primeira preenchida accent (em dense, altura ~74px); `CoverInfo` centralizado; rodapé com linha. Foto de capa opcional: se enviada, exibir medalhão circular/faixa pequena acima do nome (`data-cover-photo`, wrapper overflow hidden) sem descaracterizar; sem foto, brasão é o herói (herói flexível absorve espaço).
- **Catálogo:** `menu`; web `crest`.

#### 2.6 Cuidado — `independent` · catálogo `cards` · decoration `arch`
- **Nichos:** psicólogos, nutricionistas, fisioterapeutas, personal trainers, terapeutas; online/presencial.
- **Mockup:** `familia-cuidado.png`.
- **Acabamentos:**
  1. `sereno`: bg `#F1F7F5`, bgAlt `#DDEDE8`, surface `#FFFFFF`, ink `#17322E`, inkSoft `#33514B`, muted `#5C7570`, accent `#2E746C`, accentInk `#FFFFFF`, accentSoft `#D5E9E4`, line `#C9DED8`, highlight `#E8A78F`, highlightInk `#2A1008`; Fraunces 600 / Plus Jakarta Sans 500.
  2. `lavanda`: bg `#F4EFFA`, bgAlt `#E7DFF5`, surface `#FFFFFF`, ink `#2E2545`, inkSoft `#4A3F63`, muted `#6E6385`, accent `#63508A`, accentInk `#FFFFFF`, accentSoft `#E3DBF2`, line `#D9CFEA`, highlight `#E7B7A6`, highlightInk `#2A1008`; DM Serif Display 400 / Plus Jakarta Sans 500.
  3. `areia`: bg `#F8F1E7`, bgAlt `#EFE2D0`, surface `#FFFDF9`, ink `#35281F`, inkSoft `#54433A`, muted `#7E6A5C`, accent `#A95F44`, accentInk `#FFF9F2`, accentSoft `#EEDCCB`, line `#E4D3C0`, highlight `#8FA98B`, highlightInk `#1B2417`; Fraunces 600 / Manrope 500.
  4. `noite`: bg `#13213A`, bgAlt `#1B2F50`, surface `#1A2C4A`, ink `#F5ECDD`, inkSoft `#D9CEBD`, muted `#A9B7CC`, accent `#E6C36B`, accentInk `#13213A`, accentSoft `#1E3150`, line `#2A4166`, highlight `#88B7A8`, highlightInk `#0E1D1A`; Playfair Display 600 / Plus Jakarta Sans 500.
- **Layout:** topo: marca com monograma/logo circular + `cover.modelTexts.credential` ao lado quando preenchido (default `null` → **não** renderizar texto de registro algum; nunca usar “CRP 00/00000” fixo) + chip de status vindo de `cover.modelTexts.badge` (default “Agendamento online”; `null`/ocultado não renderiza). `cover.categoryLabel` aparece como pílula/eyebrow (usar `<span>` ou `.pdf-page .f-cuidado__chip` para não ser zerado pelo reset de `<p>`). Herói em arco orgânico com foto (wrapper overflow hidden, `data-cover-photo`, `coverPhotoStyle`) + blob atrás; fallback sem foto: arco com ilustração botânica em SVG inline (flor/folha) + monograma/initial; nome serifado (escala por comprimento); descrição; ações em botões arredondados (pill) com ícone circular (dense: altura ~74px); `CoverInfo` em linha separada por divisória; rodapé.
- **Catálogo:** `cards`; web `arch`.

#### 2.7 Ateliê — `independent` · catálogo `cards` · decoration `stamp`
- **Nichos:** artesãos, costureiras, ceramistas, brechó, doceiras, encomendas.
- **Mockup:** `familia-atelie.png`.
- **Acabamentos:**
  1. `kraft`: bg `#E8D5B8`, bgAlt `#DDC6A4`, surface `#FBF4E8`, ink `#33241A`, inkSoft `#564233`, muted `#755E4C`, accent `#B5502F`, accentInk `#FFF8EF`, accentSoft `#D9C09E`, line `#CDB592`, highlight `#6E7F58`, highlightInk `#F6FAF0`; Fraunces 600 / Manrope 500.
  2. `barro`: bg `#DDA78F`, bgAlt `#D29479`, surface `#FCEFE3`, ink `#3D2521`, inkSoft `#5E3F39`, muted `#7A544B`, accent `#8E3E2E`, accentInk `#FFF8F2`, accentSoft `#EBC7B6`, line `#D39D87`, highlight `#F4E3D0`, highlightInk `#3A2617`; DM Serif Display 400 / Plus Jakarta Sans 500.
  3. `linho`: bg `#F4EEE2`, bgAlt `#EAE1D0`, surface `#FFFDF8`, ink `#29323B`, inkSoft `#46505A`, muted `#6F6A60`, accent `#C98A2C`, accentInk `#2B1F0E`, accentSoft `#E6DBC8`, line `#DCD1BE`, highlight `#47627A`, highlightInk `#F6FAFD`; Playfair Display 600 / Manrope 500.
  4. `tinta`: bg `#1F2B25`, bgAlt `#2A3A32`, surface `#26352E`, ink `#F2E8D6`, inkSoft `#D4C7B0`, muted `#A8B3A6`, accent `#D8B26A`, accentInk `#1F2B25`, accentSoft `#2C3C34`, line `#3A4A41`, highlight `#92AD92`, highlightInk `#14201A`; Fraunces 600 / Manrope 500.
- **Layout:** moldura pontilhada/costurada interna; topo selo circular com monograma/logo (`data-logo-frame` se quadro fixo) + texto de `cover.modelTexts.tag` (default “Feito à mão”; oculto se `null`) e frase manuscrita em Caveat usando `resolveSignature('atelie', cover.signature)` (adicionar default `atelie: 'com tempo e afeto'` em `src/templates/signatures.ts`, sem mexer nas 3 famílias atuais; `signature === ''` oculta; o campo “Frase de assinatura” já aparece automaticamente em `IdentityPanel` para famílias com default). Foto em polaroid “colada com fita” (wrapper overflow hidden, `data-cover-photo`, `coverPhotoStyle`) ou fallback quadro carimbo com monograma + texto de `tag`; categoria (`categoryLabel`) em etiqueta pontilhada (span); nome (escala por comprimento); descrição; ações em grade 2 col com borda tracejada, primeira full-width (em dense: alturas ~72px); `CoverInfo` central; rodapé com assinatura script (`resolveSignature`, se houver).
- **Catálogo:** `cards`; web `stamp`.

#### 2.8 Rota — `independent` · catálogo `bold` · decoration `hazard`
- **Nichos:** eletricista, encanador, diarista, técnico, pet mobile, beleza a domicílio, montador, frete; sem endereço fixo.
- **Mockup:** `familia-rota.png`.
- **Acabamentos:**
  1. `laranja`: bg `#141414`, bgAlt `#1F1F1F`, surface `#242424`, ink `#FFF7EC`, inkSoft `#E8DCCB`, muted `#C9C0B4`, accent `#FF6A1A`, accentInk `#141414`, accentSoft `#2A2A2A`, line `#3A3632`, highlight `#FFD166`, highlightInk `#1A1405`; Barlow Condensed 700 / Manrope 600.
  2. `grafite`: bg `#23272B`, bgAlt `#2E3338`, surface `#30353A`, ink `#F5F5F2`, inkSoft `#D6D9DB`, muted `#B6BCC2`, accent `#F4C430`, accentInk `#23272B`, accentSoft `#33383E`, line `#454B52`, highlight `#FF6A1A`, highlightInk `#1A0D05`; Bebas Neue 400 / Manrope 600.
  3. `azul`: bg `#F5F0E5`, bgAlt `#EAE2D1`, surface `#FFFDF8`, ink `#11213B`, inkSoft `#2E3D57`, muted `#56627A`, accent `#1B56B3`, accentInk `#FFFFFF`, accentSoft `#DCE5F5`, line `#C9D2E2`, highlight `#F2B84B`, highlightInk `#231704`; Barlow Condensed 700 / Manrope 600.
  4. `verde`: bg `#10382B`, bgAlt `#194838`, surface `#174233`, ink `#F4F1E4`, inkSoft `#D6D4C4`, muted `#A9C2B4`, accent `#C9E265`, accentInk `#10382B`, accentSoft `#1E4A3B`, line `#2C5947`, highlight `#F4A261`, highlightInk `#261305`; Bebas Neue 400 / Manrope 600.
- **Layout:** faixa de sinalização no topo (repeating-linear-gradient accent/bg/ink); topo: monograma quadrado accent com borda/sombra offset (`data-logo-frame` + `img[data-logo]` cover se logo) + badge vindo de `cover.modelTexts.badge` (default “Atende em domicílio”; oculto se `null`/apagado); hero: `categoryLabel` com sublinhado accent; nome enorme condensado em caixa alta com escala por comprimento (`data-name-size`; 40 chars no estresse com Bebas/Barlow precisa caber em até 2–3 linhas sem corte, usar `overflow-wrap:anywhere` e/ou `tp-clamp-3`); descrição; grade de ações 2 col com blocos borda tinta + sombra offset (primeira CTA full-width; em dense reduzir borda/sombra/altura ~72px); `CoverInfo` estilizado em 2 caixas (`hours`/`address`/`notes`; rótulos fixos “Área de atendimento”/“Horário”/“Observações” apenas quando o campo existir, sem inventar conteúdo); rodapé linha tinta. Foto de capa opcional: se houver, exibir como tarja/recorte no herói (wrapper overflow hidden, `data-cover-photo`, `coverPhotoStyle`); sem foto o layout tipográfico é completo (placeholder não vazio).
- **Catálogo:** `bold`; web `hazard`.

---

### Task 2.9 — Fixtures, amostras, web-card e filtros/nichos

- Atualizar `src/templates/fixtures/sample-cards.ts` para `digital`/`independent` (Task 2.2) e verificar `tests/templates/registry.test.ts` “fixtures de exemplo” (adicionar builders novos à lista de samples e garantir `cardContentSchema` + WhatsApp válido + catálogo habilitado).
- `src/templates/web/web-card.css`: adicionar blocos `wc--deco-pulse`, `wc--deco-collage`, `wc--deco-crest`, `wc--deco-arch`, `wc--deco-stamp`, `wc--deco-hazard` no final, derivando dos estilos de capa dos mockups; sem alterar classes existentes. Verificar `src/features/web-card/web-model.ts` / `web-card.tsx` para usar `finish.decoration` (já usa `wc--deco-${finish.decoration}` na raiz; conferir se algum switch enumera 12 valores — se sim, estender).
- `onboarding/landing`/`/modelos`: filtros e abas incluem Digital e Autônomos; `listFamilies` retorna sugeridas primeiro; copy do wizard “você pode usar qualquer um dos 18”; quantidades dinâmicas (`FAMILY_COUNT`, `MODEL_COUNT`); atualizar `e2e/public.spec.ts`/`landing.spec.ts`/`models-gallery.spec.ts` se contagens/abas mudarem.
- `scripts/generate-gallery.ts` usa `CATALOG_FAMILIES` (já gera 72 automaticamente); `docs/screenshots`/`docs/examples` regenerar.

### Task 2.10 — Validação completa P2 + fechamento

- [ ] `npm run verify` (unitários incluem contrato, contraste dinâmico, registry 18/72; corrigir tokens de contraste que falharem sem descaracterizar mockups).
- [ ] `npx supabase db reset` + `npm run test:db` (migração de segmentos + RLS/publicações).
- [ ] `npm run build`.
- [ ] `npx playwright test` completo: agora `layout.spec.ts` cobre 72 modelos (short, stress 72×3, crop, logo, caps, minimal, pills, Apetite 1col), `new-models-dense.spec.ts` cobre os 24 novos com imagens + 5 botões + catálogo no preset Máximo, `model-texts.spec.ts` cobre a customização/ocultação dos textos, `pdf-matrix` 72 PDFs, `web-layout` 72 modelos + estresse + desktop; `public`/`models-gallery` novos counts/filtros. Ajustar somente falhas reais de layout/overflow/corte novo — **nunca** afrouxar asserts das matrizes.
- [ ] Gerar lâminas de QA visual dos 24 modelos novos em `stress@maximo` (com foto+logo+5 botões+catálogo) e em `short@maximo`, revisar visualmente (wrap de nome, botões, rodapé, informações) e corrigir classes de densidade/escala antes do fechamento.
- [ ] `CAPTURE_UI=1 npx playwright test e2e/visual.spec.ts` → copiar screens para `docs/screenshots/`; revisar novas famílias com screenshots dos 24 novos modelos (adicionar capturas ou usar `render-sample` em lote para QA visual).
- [ ] `npm run gallery:generate` (72 miniaturas) e conferir que as 48 antigas não mudaram visualmente (comparar git diff; se mudaram, investigar CSS global).
- [ ] Atualizar `README.md` (18 famílias, 72 modelos, novos segmentos/nichos, decisões visuais, tabela de modelos, testes), `RELATORIO.md` (seção P2 com evidências), `planejamento.md` (estado, commits, decisões), `docs/superpowers` se aplicável.
- [ ] Commit final e `git push origin main`.

## Critérios de aceite P2
- 18 famílias/72 modelos registrados em registry e catalog-data em sincronia; 4 acabamentos por família com tokens completos; `contrast.test.ts` verde em todos os 72.
- Os 48 modelos antigos sem alteração visual (arquivos intocados; screenshots antigas iguais).
- Todos os novos modelos passam no estresse máximo (`stress`, 3 presets), caixa alta (`caps`), curto (`short`), mínimo (`minimal`), crop, logo, PDF real 810×1440 e web (celular sem overflow), sem paginação fora do catálogo.
- Fallback sem foto/logo/endereço é forte e intencional nos 6 novos layouts; Rota/Assinatura/Ateliê funcionam sem nenhuma imagem.
- **Microtextos:** todo selo/kicker/tag/registro/destaque das novas famílias vem de `cover.modelTexts` (editável/ocultável na aba Identidade, persistido, refletido em PDF/preview/web, preservado ao trocar de família); nenhum valor específico de nicho fica chumbado (CRP default `null`, sem dado falso).
- **Cenário mais pesado:** os 24 modelos novos com foto + logo + 5 botões + catálogo no preset Máximo (conteúdo máximo e conteúdo curto) passam sem corte/estouro/rodapé invadido e com escala tipográfica/densidade adequada; QA visual revisado.
- Landing, `/modelos`, wizard e contadores refletem 72 modelos/18 famílias e os novos nichos.
- Documentação/artefatos atualizados e push feito.
