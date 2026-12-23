# Decisões, bugs corrigidos e quirks conhecidos

Registro vivo das decisões de produto/técnicas que explicam o estado atual do código. Cada item traz o motivo, o impacto e onde está implementado/testado.

> **Receita de modelos:** a visão consolidada de escopo/não escopo, passos, definition of done e armadilhas para criar/alterar modelos está em [`../guia-criacao-modelos.md`](../guia-criacao-modelos.md). Sempre que uma interação definir nova regra de modelo, atualize o guia **e** este arquivo (e, se possível, adicione teste). A skill de agente é `.opencode/skills/criar-modelo/SKILL.md`.

## Negócio e validação

- **Foco do produto:** dor central é manter o cardápio/catálogo **sempre atualizado e fácil de alterar** (preços/sabores/promoções); link/QR bonito e PDF são a vitrine. Pedido montado no WhatsApp é evolução posterior, não MVP.
- **Atualização pública:** manter o botão “Link”/“Atualizar página publicada” (snapshot manual) e adicionar um botão rápido de atualizar (ícone de duas setas em círculo) à esquerda do Link, que salva e atualiza o online no mesmo slug/QR.
- **Promoções/destaques (MVP):** toggle **“Destacar”** por item, movendo-o para a seção **“Destaques” no topo** (sai da categoria e volta ao desmarcar). Backlog: promoção “De/Por”, combo como item, “Esgotado hoje” e carrinho/pedido no WhatsApp.
- **Estratégia de preço/validação:** ver [`planos/2026-12-23-estrategia-preco-posicionamento.md`](./planos/2026-12-23-estrategia-preco-posicionamento.md) (análises Claude/Muse, síntese Free 72 modelos/2 categorias-12 itens/QR/PDF com rodapé; Pro faixa R$ 29,90–34,90/mês ou R$ 249–299/ano; Founder R$ 197/ano; setup opcional) e [`planos/2026-12-23-roteiro-validacao-pre-venda.md`](./planos/2026-12-23-roteiro-validacao-pre-venda.md). **Nada de billing/entitlements antes de 5 pagantes no Pix.**

## Produto e UX

### Presets de legibilidade e densidade
- **3 presets:** `Amplo` (padrão, 1×), `Maior` (1,12×) e `Máximo` (1,25×). O Amplo é o piso de legibilidade no celular; presets antigos (`compacto`/`padrao`/`amplo`) migram para `amplo` em `normalize.ts`. **Onde:** `text-scale.ts`, `schema.ts`.
- **Densidade automática da capa (3 níveis):** `normal`/`compact`/`packed` calculada pelo conteúdo real (nome, descrição, informações, botões + catálogo, preset). No denso a escala efetiva cai no máximo ~10% sobre o preset e **nunca abaixo de 1× do Amplo**. **Onde:** `cover-density.ts`, `data-density`, `coverCssVars`, `density.css`.
- **Imagem cede primeiro:** quando o conteúdo aperta, primeiro saem respiros/decoração, depois a mídia encolhe, depois os botões ficam compactos; no `packed` os botões viram linhas minimalistas em coluna única.

### Botões, placeholders e validação
- **Placeholder não é dado:** os textos de exemplo (`(11) 91234-5678`, `@seunegocio` etc.) eram placeholders e não valores salvos — daí o "5 ativos, só 1 aparece". Placeholders agora começam com `Ex.:` e têm estilo claro/regular.
- **Botão vazio:** ao ligar um botão sem valor, o campo é focado e ganha erro inline; faixa de status mostra ativos prontos × sem preenchimento; a prévia exibe `N botão(ões) sem dados`; o diálogo de pendências/PDF nomeia o botão; o aviso do catálogo diferencia WhatsApp **vazio** de **inválido** e "Ir para Botões" foca o campo.
- **PDF/publicação continuam validando**, mas com motivo e campo explícitos.

### Grade de ações em 2 colunas
- **Só 5 modelos de grade:** Apetite, Pulso, Cuidado, Ateliê e Rota Móvel têm seletor "Colunas dos botões"; os 13 modelos de coluna única não têm. Não abrir 2 colunas para todos preserva os layouts de rótulos longos.
- **Escolha explícita é autoritativa (pós-P4):** `actionColumns: 2` sempre renderiza 2 colunas — o rótulo encolhe em até 10% (`--action-label-scale`, piso 0,9) e, se ainda não couber, ocupa até 2 linhas (`tp-clamp-2`); nunca volta sozinho para 1 coluna (nem em `packed`, via `data-action-two`). `actionColumns: 1` força coluna única. `null` mantém o padrão automático do modelo (que ainda pode empilhar para não quebrar rótulo).
- **Regra única (sem buracos):** ações rápidas em pares, na ordem; quantidade ímpar → só a última rápida ocupa a linha inteira; catálogo sempre ocupa a linha inteira; o primário é célula normal (não força mais linha inteira). No padrão automático, rótulo que não cabe em meia-célula empilha em 1 coluna. **Onde:** `src/templates/shared/action-grid.ts`, `actions-panel.tsx`, `density.css`.
- **Chrome de 2 colunas:** padding horizontal 10px, ícone 32px (36px no Apetite), gap interno 8px, seta oculta nos 4 modelos novos (18px no Apetite). As medidas espelham `FAMILY_LAYOUT`.
- **Seletor:** aparece via `supportsActionColumns` nos 5 modelos; texto de ajuda explica pares/ímpar/catálogo/fallback.

### Heróis e composição
- **Tetos de imagem (P4):** Apetite ~40% (`max-height: 768px`; 700px no compact); Confiança faixa 700px + foto 74%/máx. 520px (packed 56%/330px); Cuidado herói 640px + arco 480px preenchendo 100% (packed 300px/100%). O respiro restante vira espaço intencional entre identidade e ações; `layout.spec` aceita até 480px abaixo da identidade somente quando `heroCapped` (demais continuam máx. 64px).
- **Assinatura:** quando há foto, uma única composição (retrato + brasão sobreposto), sem dois círculos empilhados.
- **Estúdio/Ateliê/Cuidado:** colagem do Estúdio ocupa o herói; polaroid do Ateliê maior; arco do Cuidado preenche a altura.
- **48 modelos antigos preservados:** as mudanças visuais intencionais em modelos antigos nesta rodada foram Apetite e Confiança (mockups aprovados) e a grade do Apetite; overrides de densidade só valem em `compact/packed`.

### Mini-builder da landing
- **Um único cartão em mockup de smartphone:** `hero-live-builder.tsx` renderiza o preview ao vivo dentro de uma moldura de celular em CSS (tela 9:16 com `overflow-hidden`, `data-phone-mockup`/`data-phone-screen`). As antigas capas de trás inclinadas (`data-hero-card="back"`) foram removidas porque rotacionavam e cortavam o conteúdo. O nome, nicho e CTA continuam ao vivo; `data-hero-card="main"` e `data-family` são contrato de teste.

### Página web — 6 identidades novas e fontes
- **Heróis próprios na web:** `pulse`, `collage`, `crest`, `garden`, `stamp` e `hazard` têm blocos `.wc-hero--*` próprios (mídia preenchendo o herói, molduras/decorações, fallbacks e `modelTexts`). Sem regra própria, o hero caía no genérico (mídia ~260px em container de 420px, deixando vão).
- **Fontes da capa:** `.wc--cat-bold .wc-name` foi removido (era regra de catálogo vazando para a capa e forçava fonte do corpo, peso 800 e caixa alta em Pulso/Cristal/Rota/Técnico/Urbano/Rota Móvel). Rota tem regra explícita de caixa alta. Na web, `finishCssVars` é sobrescrito com nomes de fonte citados (`quoteFontFamily`) para `Baloo 2`/`Plus Jakarta Sans` funcionarem; **o PDF não foi alterado** (mantém o quirk documentado do Baloo 2 em Apetite/Bairro).

### Catálogo
- **Altura automática do item:** sem altura fixa; o planejador soma alturas reais por item (nome, descrição, foto 160×160, preço, CTA, variante `linen`/`cards`/`menu`/`bold`, preset `1/1,06/1,12`, fontes/pesos do acabamento e verbo do CTA).
- **Paginação sem vão evitável (P4):** o estimador usa larguras reais dos glifos + kerning de pares (4 fontes de corpo) e simula a quebra de linha palavra a palavra; só quebra quando cabeçalho + item não cabem, com folga de segurança de 1px por item. Regra coberta por `catalog-fit.test.ts` e `e2e/catalog-fit.spec.ts`.
- **Cabeçalho de continuação** (56px) só entra quando a categoria continua em outra página; nunca fica cabeçalho órfão; sumário só com 2+ categorias e mais de uma página.
- **Teto:** 24 páginas (`LIMITS.maxPdfPages`); 40 itens no máximo.
- **Mini-builder da landing:** capas de trás usam miniaturas reais do catálogo; a frente continua ao vivo.

## Técnicas

### Movimento e acessibilidade
- Animações em CSS/keyframes (sem bibliotecas de animação), `prefers-reduced-motion` desliga tudo; foco visível, teclado e semântica preservados. Auditoria automática de contraste AA da landing e rótulos ≥12px.

### Colapso do catálogo
- `Collapsible` usa Radix Accordion Content com `forceMount`, mas o Radix desliga a animação inline no primeiro mount. Por isso `[data-state='closed']` tem `height:0; opacity:0; pointer-events:none` **como base** (não depende do keyframe), e `[data-state='open']` anima com `backwards` e volta para `height:auto` (não corta conteúdo editado/validação). O conteúdo fechado é `inert` + `aria-hidden`. **Bug corrigido:** item recém-salvo/recarregado ficava visualmente expandido e não clicável até fechar/abrir.
- A animação de 2ª abertura funciona; novos grupos/itens montam abertos e clicáveis.

### Estimador do catálogo (`font-metrics.ts`)
- **Larguras reais:** tabelas de glifos ASCII (32–126) em 1/10000 em das 11 fontes usadas nos acabamentos, pesos 500/700/800, medidas com canvas nas fontes de `public/fonts`; acentos usam a letra base após NFD.
- **Kerning de pares:** tabelas compactadas em base64 varint apenas para as 4 fontes de corpo (Manrope, Sora, Plus Jakarta Sans, Lora ≈ 53KB). Fontes de título usam a soma dos glifos + 1,2% em caixa alta.
- **Não editar à mão:** se as fontes mudarem, regenerar com o script de medição (256px, larguras em 1/10000 em, kerning ≥ 0,001em) e recompactar.
- **Preço/CTA:** medidos com as tabelas; `CTA_CHROME_WIDTH = 68px` (18×2 padding + ícone 22 + gap 8 + borda 1px por lado — o CSS de 1,5px arredonda para 1px no layout).
- **Quirk do Baloo 2:** `--font-heading` recebe `Baloo 2` sem aspas; `font-family: Baloo 2, serif` é inválido (o `2` não é identificador) e o navegador herda a fonte do corpo (`.tp-page` usa `var(--font-body)` = Manrope). Apetite e Bairro caem nisso; o estimador replica com `effectiveCatalogFont` sem alterar o CSS (preserva os modelos antigos).
- **Tolerância zero na quebra:** uma tolerância de 1px por linha permitia 1 linha extra em caixa alta e causava estouro nos 26 modelos `bold` do fixture `caps`; foi removida e o chrome real do CTA resolveu o caso editorial que a motivou.

### Testes e artefatos
- **Contratos E2E são invioláveis:** IDs, `aria-label`, `role`, textos de botões/headings e `data-*` usados como contrato; mudanças de propósito exigem atualizar o teste no mesmo commit.
- **Matrizes:** `layout.spec` (72 modelos × 3 presets, curto/mínimo/caps/zoom/logo/pills/1 coluna), `pdf-matrix` (72 PDFs reais), `web-layout` (72 combinações web), `catalog-fit` (72 padrão + 18 estresse@Máximo), `action-grid` (5 modelos × 3 presets × fixtures + seletor).
- **Fixture de estresse:** todos os campos no limite do esquema (nome 40, categoria 28, descrição 120, assinatura 40, horário 80, endereço 120, observações 100, 5 botões de rótulo 24 + catálogo, título 24, 6 categorias de nome 24, 40 itens com nome 48/descrição 160/preço máximo/foto/logo); `caps` repete em caixa alta; `short` e `minimal` cobrem pouco conteúdo.
- **Galeria:** `gallery:generate` gera as 72 miniaturas, mas o gerador pode alterar pixels de miniaturas antigas sem mudança real; a convenção é manter as alterações apenas das famílias alteradas e restaurar as demais de `HEAD`.
- **QA visual:** `npm run qa:visual` gera 36 lâminas (18 famílias × normal/max) em `docs/qa/`; requer servidor de desenvolvimento em `http://localhost:3000`.

### Registros e histórico
- `.superpowers/` e `test-results/` são ignorados pelo git. A versão versionada do histórico fica em `docs/historico/` (este conjunto de arquivos); os originais operacionais continuam em `C:\Users\PICHAU\.opencode\plan\`.
- Rodadas futuras devem seguir a convenção descrita em [`README.md`](./README.md).
