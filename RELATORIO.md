# Relatório de entrega — Cartão do Bairro

**Data:** 18 de dezembro de 2026 (atualizado até 23/12/2026 — ver seções 15–19 e [`docs/historico/`](./docs/historico/README.md))
**Pasta:** `C:\Users\Usuario\Desktop\virtual card`
**Repositório:** Git local (branch `main`), commits de base + revisão final + **rodada da versão web** (`3cc21c0`, `2b3b967`, `4b8355b`) + **rodada de ajustes de experiência** em 5 checkpoints (`a3219ca`, `ee69e19`, `57c17f3`, `ce6c91a`, `369b613`) + **rodada de polimento** em 4 checkpoints (**F** editor/banco/catálogo/contraste, **G** legibilidade do PDF, **H** página web por categoria, **I** fechamento)
**Estado:** aplicação local completa, testada e com **build de produção validado** (incluindo a página web pública em páginas). Configurações externas (Supabase hospedado, Vercel, SMTP, domínio) ficaram documentadas e prontas para serem feitas quando você tiver as contas.

---

## 1. Resumo

Construí a ferramenta web **Cartão do Bairro** (nome provisório) do zero: um lojista cria uma conta gratuita, escolhe entre **48 modelos** (12 famílias visuais × 4 acabamentos), monta o cartão com logo/foto, botões de contato, catálogo com preços, horário e endereço, vê a prévia ao vivo e baixa um **PDF vertical 9:16 com botões e links internos clicáveis** para compartilhar no WhatsApp.

**Rodada de 18/12/2026 — versão web:** ao testar o PDF no celular, os botões não abriam: o arquivo estava sendo aberto pelo **visualizador de PDF do navegador do Redmi Note 13**, e não pelo WhatsApp. Como correção, foi adicionada uma **página web pública `/c/<slug>`** para cada cartão, com publicação manual por snapshot pelo editor, botões HTML nativos que abrem direto no navegador do celular, catálogo com âncoras, imagem de prévia para WhatsApp (Open Graph) e fluxo de atualizar/despublicar — mantendo o PDF exatamente como estava.

**Rodada de ajustes de experiência (18/12/2026):** a partir do uso real do app, foram refinados galeria (12 famílias em vez de 48 cartões), editor (prévia ~50/50 com zoom, descrição sem corte, frase de assinatura, logos maiores, foco/zoom da capa, banco de fotos gratuitas, presets de texto), botões (vários links livres, colunas no Apetite, validação mais amigável com WhatsApp como único botão padrão), informações (aba antes de Botões, “Ver no mapa” com prévia), catálogo (3 linhas + preço/botão à direita), painel (tile de novo cartão do tamanho do preview) e página pública (passou a navegar em **páginas responsivas** com capa, sumário e catálogo, como no PDF).

**Rodada de polimento (18/12/2026 — checkpoints F–I):** editor compacto (dicas em popovers, seção de imagens com modais, banco de 26 fotos em grade, catálogo recolhido/duplicável, pílula das abas deslizante, contraste corrigido dos 48 acabamentos), **legibilidade do PDF no celular** (presets **Amplo/Maior/Máximo**, heróis reduzidos, logos ampliados, descrições sem corte, catálogo dinâmico e validação do conteúdo máximo em 48 modelos × 3 presets) e **página web desacoplada do PDF** (Capa → Sumário com 2+ categorias → uma página por categoria, transição direcional, progresso animado, teclado ←/→, swipe e `prefers-reduced-motion`).

Tudo o que dependia de infraestrutura local foi feito de verdade: banco Postgres com RLS, autenticação, armazenamento privado de imagens, envio de e-mail de recuperação (Mailpit), geração de PDF com Chromium e inspeção dos arquivos gerados.

---

## 2. O que foi entregue

### Produto
- **Landing page** completa e responsiva, com hero, explicação, vitrine de 12 modelos, recursos, públicos, FAQ e chamadas para cadastro.
- **Cadastro e login** por e-mail/senha; confirmação de e-mail e recuperação/redefinição de senha; login com Google pronto para ser ligado por variável de ambiente; página de conta com alteração de nome e **exclusão definitiva**.
- **Painel “Meus cartões”** com miniaturas reais das capas, editar, baixar PDF, duplicar, excluir e estado vazio ilustrado; para cartões publicados, selo com `/c/<slug>`, abrir página e copiar link.
- **Galeria de criação** em duas etapas (ramo → **12 famílias** → modal com prévia e os 4 acabamentos em paletas).
- **Editor guiado** com cinco abas (**Modelo, Identidade, Informações, Botões, Catálogo**) com pílula indicadora deslizante, dicas em tooltips/popovers acessíveis, prévia ao vivo paginada com **zoom** e divisão equilibrada painel/palco em telas ≥1024 px, prévia em tela cheia no celular/tablet (botão “Prévia” rotulado) e salvamento automático. Identidade compacta com descrição de 120 caracteres inteira, frase de assinatura editável (Apetite/Delicado/Café), presets de texto **Amplo (padrão)/Maior/Máximo**, cartões de logo e foto de capa com modais (ajuste de foco/zoom), banco de 26 fotos livres em grade com filtro por tema. Botões com vários links livres (até 5 no total), colunas 1/2 no Apetite e WhatsApp como único botão ligado por padrão. Catálogo com descrição até 160 caracteres sem corte, preço/botão na coluna direita, categorias e itens recolhidos por padrão (colapso animado) e botão duplicar. Informações com prévia do endereço no Google Maps. No topo, botão **Publicar / Link** que abre o diálogo de compartilhar: sugere o endereço pelo nome do negócio, verifica disponibilidade em tempo real, avisa quando o slug está em uso, publica o snapshot, copia o link, abre a página, compartilha no WhatsApp, sinaliza alterações feitas depois de publicar, oferece “Atualizar página publicada” e permite despublicar com confirmação.
- **Página web pública `/c/<slug>`** (sem login, mobile-first, coluna central de até 600 px): reaproveita a identidade visual do modelo (paleta, fontes, escala de texto e as 12 identidades `decoration`) e organiza o conteúdo em **páginas responsivas** na mesma sequência lógica do PDF — Capa → Sumário (quando há índice) → Catálogo — com Anterior/Próxima, indicador de página, pontos e swipe (sem mudar a URL). Capa com botões nativos de WhatsApp, telefone, Instagram, Google Maps, site, e-mail e links livres + informações; catálogo com chips que pulam para a página da categoria, âncoras, descrição completa e preço/botão “Pedir/Agendar no WhatsApp” (à direita em telas com espaço; abaixo da descrição no celular). Publicação é um retrato do cartão: editar o rascunho não muda a página no ar. Inclui metadados canônicos, imagem Open Graph 1200×630 gerada no servidor (`next/og`) e página 404 amigável para links inexistentes ou despublicados.
- **48 modelos reais** (não é só troca de cor): 12 famílias com capas próprias e 4 acabamentos cada, capas, sumário clicável e catálogo paginado.
- **PDF de verdade:** 810×1440 pt, fontes incorporadas, imagens otimizadas, links de WhatsApp com mensagem pronta, telefone, Instagram, Google Maps, site, e-mail e links livres; sumário e botões internos que pulam para a categoria certa; paginação sem cortar itens nem deixar cabeçalho órfão (até 20 páginas), itens com descrição de até 160 caracteres sem corte (até 7 linhas) e preço + botão à direita; presets de legibilidade Amplo/Maior/Máximo com heróis reduzidos e logos maiores.
- **Páginas legais** (Termos de Uso e Política de Privacidade) em português, com observação transparente sobre o nome provisório e os dados empresariais a completar.

### Qualidade e infraestrutura
- **Testes unitários:** 103 (em 14 arquivos), incluindo slugs, snapshot/sincronização da publicação, registro de acabamentos com 12 `decoration`, modelo da página web em slides (capa → sumário → catálogo), novos campos de personalização (frase, escala de texto, foco/zoom, colunas, múltiplos links livres) e banco de imagens gratuitas.
- **Testes de banco/RLS/Storage:** 18 (em 3 arquivos): dois usuários reais no Supabase local provam isolamento de cartões, limite de 20 cartões/conta, bucket privado, limpeza de imagens compartilhadas entre cartões duplicados, bloqueio de referências de imagem de outro cartão e, na tabela `card_publications`, RLS por dono, slug único global, validação de formato, preservação do snapshot e exclusão em cascata com cartão/usuário.
- **Testes E2E (Playwright):** 22 (+1 de captura visual opcional), incluindo jornada completa com download e inspeção de PDF, upload real de imagens, limite de cartões, recuperação de senha via e-mail local, **matriz de layout dos 48 modelos × 3 presets com conteúdo máximo**, **matriz de PDF dos 48 modelos**, **fluxo completo de publicar/editar rascunho/atualizar/despublicar**, **matriz da página web em páginas nas 48 combinações no celular** (uma página por categoria, além de estresse e checagem de desktop/teclado/movimento reduzido), **editor-tweaks** (prévia/zoom, abas animadas, ajuda em popover, frase, descrição 120, presets Amplo/Maior/Máximo, banco em modal, foto gratuita, foco/zoom da capa) e **catalog-tweaks** (links livres, colunas no Apetite, mapa, catálogo sem cortes, colapso/duplicação e coluna direita).
- **Build de produção** (`next build`) e suíte E2E completa rodando contra `next start` na porta 3000.
- **Miniaturas** dos 48 modelos geradas automaticamente a partir das amostras reais.
- **Documentação:** `README.md` (instalação, testes, arquitetura da página web, produção, custos), créditos de fontes/fotos, PDFs de exemplo, imagem OG de exemplo e capturas de tela desktop/celular (incluindo diálogo de publicar e página web).

---

## 3. Evidências dos testes

| Verificação | Resultado |
| --- | --- |
| `npm run verify` (lint + typecheck + testes unitários) | ✅ 15 arquivos, **111 testes** passando, sem erros de lint/tipo |
| `npm run test:db` (RLS, limite de 20 cartões, bucket privado, limpeza de cópias, posse de imagens, publicações) | ✅ 3 arquivos, **18 testes** passando |
| `npm run build` | ✅ compilado sem erros; inclui `/c/[slug]`, `/c/[slug]/opengraph-image`, `/web-sample/[family]/[finish]` e `/api/uploads/stock` |
| `npx playwright test` contra `next start` (produção) | ✅ **22 passando, 1 pulado** (captura visual opcional) |
| Matriz de layout dos 48 modelos (PDF) | ✅ 48/48 no padrão e no estresse máximo (todos os campos no limite) em **Amplo, Maior e Máximo**, sem estouro de página/área útil, sem texto cortado e com rodapé respeitando a margem inferior; teto de 20 páginas |
| Matriz de PDF: 48 modelos com conteúdo de estresse | ✅ 48/48 PDFs válidos (maior arquivo ~1,10 MB); formato 810×1440 pt, texto, links e âncoras conferidos |
| Matriz da página web em páginas: 48 modelos no celular (390×844) | ✅ 48/48 navegando capa → sumário → 3 páginas de categoria (5 páginas) sem rolagem horizontal, botões/CTAs tocáveis, 3 chips com 1 ativo por categoria, 1 âncora por página (3 únicas), itens e fontes carregados; estresse (6 categorias, 40 itens → 8 páginas) ok; teclado ←/→, direção da transição, `prefers-reduced-motion` e desktop centralizado |
| Fluxo web E2E (`web-card.spec.ts`) | ✅ slug em uso bloqueado → publicar → copiar link/WhatsApp → capa com metadados/OG PNG → CTA abre sumário → índice/uma página por categoria com chip ativo → chips/âncoras/itens e CTA curto → paginação Anterior/Próxima e teclado → selo no painel → rascunho não altera o ar → “Atualizar página publicada” → despublicar remove página e OG (404) |
| Ajustes do editor (`editor-tweaks.spec.ts`) | ✅ preview ~50/50 e limitado, zoom 1×→1,5×→ajustar, abas com pílula deslizante, ajuda em popover (clique/teclado/Esc), frase padrão/personalizada/oculta/restaurada, descrição de 120 sem corte, presets Amplo/Maior/Máximo alterando a fonte, banco de fotos em modal, capa do banco gratuito assinada no bucket, foco/zoom persistidos após recarregar, prévia mobile em tela cheia |
| Botões, mapa e catálogo (`catalog-tweaks.spec.ts`) | ✅ 2 links livres adicionais na prévia e no PDF, Apetite 2↔1 colunas, link + iframe do mapa, item com descrição longa sem corte, preço acima do botão à direita, foto gratuita assinada, colapso/expansão e duplicação de categoria/item, PDF conferido |
| Jornada do lojista (PDF) | ✅ cadastro → galeria (12 famílias) → editor → autosave → validação (WhatsApp padrão) → PDF 1 página → catálogo → PDF 2 páginas → painel (tile novo do tamanho do preview) → conta/exclusão |
| Recuperação de senha | ✅ pedido → e-mail no Mailpit → nova senha → login com a nova senha |
| Build de produção / captura visual | ✅ sem erros; capturas revisadas em `docs/screenshots/` (incluindo 21–25: catálogo mobile, sumário mobile, catálogo mobile, sumário desktop e catálogo desktop) e miniaturas de `public/gallery/` regeneradas |

Os PDFs de exemplo da jornada ficam em `test-results/artifacts/cartao-1-pagina.pdf` e `cartao-com-catalogo.pdf` após rodar `npm run test:e2e`; a imagem Open Graph gerada fica em `test-results/artifacts/og-studio-aurora.png`. Cópias de referência estão versionadas em `docs/examples/` (incluindo `previa-whatsapp.png`), e as capturas de tela em `docs/screenshots/` (incluindo `16`–`25`, com diálogo de publicar, página web em páginas e catálogo).

---

## 4. Como rodar e testar

O passo a passo detalhado está no `README.md`. Resumo:

```powershell
cd "C:\Users\Usuario\Desktop\virtual card"
npx supabase start          # Docker Desktop precisa estar aberto
npx supabase db reset       # aplica a migração (se necessário)
npm run dev                 # http://localhost:3000
```

- Para usar o app: crie uma conta em `/criar-conta`, escolha um modelo e edite. No Supabase local a confirmação de e-mail está desligada, então o cadastro entra direto.
- Testes: `npm run verify`, `npm run test:db`, `npm run test:e2e` (com o servidor rodando ou deixe o Playwright subir).
- Capturas de tela: `$env:CAPTURE_UI='1'; npx playwright test e2e/visual.spec.ts`.

---

## 5. O que depende de você / configuração externa

Nada disso foi feito porque exige contas e credenciais suas:

1. **Supabase hospedado** (região São Paulo): criar projeto, rodar as migrações (`npx supabase db push`, incluindo a tabela `card_publications` da versão web) e copiar URL/anon key/service role.
2. **SMTP próprio** no Supabase Auth (Resend, Brevo…) com domínio verificado — sem isso, os e-mails de confirmação/recuperação ficam no limite do SMTP de teste.
3. **Vercel** (ou equivalente): importar o repositório, cadastrar as variáveis do `.env.example` (principalmente `PDF_RENDER_SECRET` e `NEXT_PUBLIC_SITE_URL` — este último define o domínio dos links públicos `/c/<slug>` copiados/compartilhados, do canônico e da imagem OG) e fazer um teste de download de PDF no primeiro deploy. O código já troca para `@sparticuz/chromium` na Vercel, mas esse empacotamento não pôde ser testado localmente; há um plano B documentado (contêiner pequeno com Chromium).
4. **Google OAuth (opcional):** ativar o provedor no Supabase e ligar `NEXT_PUBLIC_AUTH_GOOGLE_ENABLED=true`.
5. **Domínio, e-mail de suporte e dados legais:** trocar o e-mail provisório em `src/config/brand.ts` e preencher razão social/CNPJ/endereço/encarregado nas páginas de Termos e Privacidade.
6. **Marca definitiva:** quando a vitrine for batizada, trocar nome, wordmark e ícone (tudo centralizado; os modelos não dependem da marca).
7. **Antes de divulgar em massa:** rate limiting por conta/IP na rota de PDF e monitoramento de erros.

---

## 6. Limitações conhecidas e decisões

- **Fotos de exemplo:** a geração de imagens por IA falhou por credencial; usei fotos do Unsplash (licença livre, créditos em `public/samples/CREDITS.md`). Todas as amostras são apenas ilustrativas.
- **O que ficou fora de propósito:** QR Code, carrinho/pagamento, editor livre estilo Canva, formatos A4/impressão, cobrança e funções da vitrine.
- **Página web — limites conhecidos:** o endereço (slug) fica fixo depois de publicado; para trocar é preciso despublicar e publicar de novo (o diálogo explica). A página publicada não tem edição, analytics nem domínio próprio. Ainda não há rate limiting específico para requisições à página pública/OG além dos limites da hospedagem. Publicar é opcional; o PDF continua sendo gerado e baixado normalmente.
- **Página web — decisões:** snapshot em tabela própria (`card_publications`) para o link no ar nunca mostrar edição pela metade; leitura pública somente no servidor via service role e apenas da tabela de publicações; imagens seguem no bucket privado com URLs assinadas de 1 h e restritas à pasta do cartão; slug normalizado (`[a-z0-9-]`, 3–40 caracteres, sem hífen nas pontas, com lista de reservados) e único globalmente; visual reaproveita os tokens de acabamento, a escala de texto e as 12 identidades `decoration` de cada família; `WebCard` é componente cliente com links HTML nativos e navegação em slides responsivos por estado local (sem mudar a URL), mantendo os dados renderizados no servidor para SEO/metadados.
- **Ajustes de experiência — decisões e limites conhecidos:** o logo do app continua apontando para `/cartoes` (início logado), como escolhido; a troca de **família de fonte** não foi oferecida (os presets **Amplo/Maior/Máximo** alteram escala, não a tipografia curada de cada modelo); o banco de imagens usa 26 fotos livres do Unsplash (capa e itens, não logo), copiadas para o bucket do usuário; o ajuste da foto de capa é feito no modal “Ajustar” da Identidade (arrasto/setas + zoom) com reflexo ao vivo na prévia; o mapa oferece link + prévia embutida do Google Maps, sem seletor de pin/geocodificação (evita chave/API paga); no celular os itens do catálogo na página web empilham o botão abaixo da descrição (em telas ≥560 px vão para a coluna da direita, como no PDF); a página pública em páginas tem paginação própria (uma página por categoria) e transições direcionais com respeito a `prefers-reduced-motion`; o “Criar outro cartão” no painel tem a altura só do preview, alinhado à capa; os cartões publicados antes desta rodada ganham os padrões novos via normalização e aparecem como “desatualizados” até tocar em “Atualizar página publicada”.
- **Preço:** digitado em reais de forma natural (`120`, `120,5`, `120,00`, `1.234,56`); o valor é guardado em centavos e a prévia atualiza a cada tecla. Ao sair do campo, o valor aparece formatado (`R$ 120,00`). Coberto por testes unitários e E2E.
- **Lixeira de imagens:** ao trocar uma logo/foto, o arquivo antigo pode ficar órfão no bucket até o cartão/conta ser excluído (a limpeza definitiva ocorre ao excluir o cartão ou a conta). Não afeta o PDF.
- **Imagens grandes:** o upload aceita até 5 MB e reencoda para WebP; limites de 40 MP e formato real validado pelo `sharp`.
- **Marca provisória:** “Cartão do Bairro” é um nome de trabalho.

---

## 7. Rodada da versão web (18/12/2026)

### Diagnóstico
Os botões do PDF “não abriam” no celular do teste porque o arquivo estava sendo aberto pelo **leitor de PDF do navegador do Redmi Note 13** (não pelo WhatsApp). O PDF em si está correto (links reais, cobertos por testes de matriz); o problema é o ambiente em que ele é aberto. A página web resolve isso eliminando o intermediário: são links HTML que o navegador do celular abre diretamente.

### Entregue nesta rodada
1. **Checkpoint 1 — `3cc21c0`**: migração `supabase/migrations/20261218000001_card_publications.sql` (tabela com RLS por dono, slug único, `CHECK` de formato, cascade e trigger de `user_id`); helpers de slug (`src/features/publications/slug.ts`); snapshot e sincronização (`schema.ts`, `sync.ts`); acesso a dados (`data.ts`); leitura pública no servidor (`server.ts`); Server Actions `publishCardAction`, `unpublishCardAction`, `checkSlugAvailabilityAction` (`src/actions/publications.ts`); registro de acabamentos com `FINISH_TOKENS`/`getFinishDefinition` e testes.
2. **Checkpoint 2 — `2b3b967`**: modelo e componente da página pública (`src/features/web-card/web-model.ts`, `web-card.tsx`), estilos completos em `src/templates/web/web-card.css` com as 12 identidades, rota `/c/[slug]` com metadados canônicos/OG e 404, rota `/c/[slug]/opengraph-image` (ImageResponse 1200×630), rota de amostra `/web-sample/[family]/[finish]`, testes unitários e `e2e/web-layout.spec.ts`.
3. **Checkpoint 3 — `4b8355b`**: integração no app — `loadEditorCard`/`loadDashboardCards` trazem a publicação; diálogo `ShareCardDialog` (slug sugerido/editável, verificação com debounce, publicar, copiar, abrir, WhatsApp, atualizar, despublicar), botão no topo do editor com indicador de alterações não publicadas, selo/cópia no painel (`cards-grid.tsx`), utilitário de clipboard e `e2e/web-card.spec.ts`.
4. **Documentação e evidências**: `README.md` e este relatório atualizados; build de produção revalidado; suíte E2E completa rodada contra `next start`; capturas de tela `docs/screenshots/16`–`20` e prévia OG `docs/examples/previa-whatsapp.png`.

### Para experimentar
```powershell
npm run dev
# crie um cartão em /cartoes/novo, preencha e salve
# toque em “Publicar” no topo do editor, aceite o endereço sugerido e publique
# abra o link no celular (ou reduza a janela do navegador): /c/<slug>
# edite o nome, salve e veja que o link no ar continua antigo; depois use “Link” → “Atualizar página publicada”
# use “Despublicar página” e confirme a página 404
```
Em produção, defina `NEXT_PUBLIC_SITE_URL` com o domínio final (é ele que aparece nos links copiados/compartilhados e nos metadados) e rode `npx supabase db push` para aplicar a nova migração. A rota `/web-sample/...` só existe em desenvolvimento ou com `ENABLE_SAMPLE_RENDER=1`; não é necessária em produção.

---

## 8. Rodada de ajustes de experiência (18/12/2026)

### O que motivou
Após testar o app no PC, você listou percepções de uso: navegação pelo logo, preview que sumia/ocupava espaço demais, nomes de acabamento cortados, descrições truncadas, rigidez de personalização (frase, banco de imagens, foco da capa, fontes, logo, links livres, colunas, letras pequenas), ordem das abas, mapa no endereço, catálogo com mais linhas, zoom na prévia, página online em páginas com sumário, tile “Criar outro cartão”, galeria repetindo acabamentos e critério de obrigatoriedade do PDF. As decisões de escopo foram confirmadas antes da execução (logo mantido em `/cartoes`, presets de escala em vez de trocar fontes, até 5 links livres, 2 colunas só no Apetite, mapa com link + prévia, página em slides responsivos).

### Entregue por checkpoint
1. **Checkpoint A — `a3219ca` (navegação, painel, galeria, modelo e validação):** galeria com 12 famílias (modal escolhe acabamento); abas reordenadas (Informações antes de Botões); acabamentos só em paletas com gradiente suave e nome do selecionado no cabeçalho; famílias em 2 colunas com descrições em até 3 linhas; tile “Criar outro cartão” em proporção 9:16 alinhado só à capa; cartão novo nasce só com WhatsApp ligado e o diálogo de pendências explica que botão desligado não bloqueia.
2. **Checkpoint B — `ee69e19` (editor e identidade):** layout do editor em ~50/50 com palco limitado e centralizado; zoom (−/Ajustar/+) no preview e na prévia mobile; botão “Prévia” rotulado no celular; frase de assinatura editável (padrão do modelo, personalizada ou oculta) em Apetite/Delicado/Café; descrição de 120 caracteres inteira (até 3 linhas); logos maiores nas 12 famílias; foco + zoom da foto de capa (arrasto/setas + slider) aplicado nos 12 modelos e na página web; banco de fotos gratuitas (Unsplash) para capa e itens via `/api/uploads/stock`; presets de texto Compacto/Padrão/Amplo.
3. **Checkpoint C — `57c17f3` (botões, mapa e catálogo):** vários links livres com ids próprios, contando no limite de 5 ativos; Apetite com escolha 1/2 colunas, correção de ímpares e bloco de identidade mais próximo dos botões; “Ver no mapa” com iframe do Google Maps sob demanda + link externo; catálogo redesenhado (descrição até 160 caracteres em 3 linhas à esquerda; preço em cima e botão embaixo à direita), com planejador e testes de matriz revalidados.
4. **Checkpoint D — `ce6c91a` (página pública em páginas):** `WebCard` cliente + `web-model` derivando slides da mesma paginação do PDF (Capa → Sumário quando há índice → Catálogo); CTA do catálogo abre o sumário; índice lista categorias com contagem e leva à página de cada uma; chips viram botões com âncora; pager fixo com Anterior/Próxima, indicador e pontos; swipe; itens com preço/botão à direita no desktop e empilhados no celular.
5. **Checkpoint E — documentação e evidências:** `README.md`, `RELATORIO.md`, créditos do banco de imagens, capturas de tela atualizadas (incluindo 21–25) e prévia OG, build de produção e suíte completa rodados contra `next start`.

### Evidências desta rodada
- `npm run verify`: lint + typecheck + **103 testes unitários** (14 arquivos).
- `npm run test:db`: **18 testes** (3 arquivos), sem nova migração SQL nesta rodada.
- `npx playwright test` contra produção (`next start`): **22 passando, 1 pulado** (visual opcional). Inclui as novas specs `editor-tweaks.spec.ts` e `catalog-tweaks.spec.ts`, além das matrizes atualizadas de PDF e da página web em páginas.
- QA visual próprio: amostras dos 12 modelos com logo + foco/zoom extremo + escala Amplo + estresse (capa e catálogo) sem estouro/corte; capturas novas em `docs/screenshots/` (`21`–`25`).

### Para experimentar
```powershell
npm run dev
# /cartoes/novo: escolha o ramo, uma das 12 famílias e o acabamento no modal
# no editor: alterne Modelo/Família, teste zoom na prévia, mude o Tamanho dos textos,
# edite a Frase de assinatura (Apetite/Delicado/Café), use uma foto gratuita de capa e arraste/ajuste o zoom
# Botões: adicione links livres (no Apetite, alterne 1/2 colunas); Informações: preencha o endereço e clique em "Ver no mapa"
# Catálogo: adicione item com descrição longa e preço; veja a página 2 da prévia (preço acima do botão à direita)
# salve, publique e abra /c/<slug> no celular: navegue Capa → Sumário → Catálogo com Anterior/Próxima e chips
```
No celular físico, para testar em `localhost`: use o modo dispositivo do navegador, o IP da máquina na mesma Wi‑Fi (a página pública funciona; login/upload exigem o Supabase acessível ao celular) ou `adb reverse tcp:3000 tcp:3000` e `adb reverse tcp:54321 tcp:54321` em Android com depuração USB.

---

## 9. Revisão final independente

Um revisor independente leu o código e apontou 3 achados importantes e 4 menores, sem nenhum crítico. Os 3 importantes foram corrigidos com teste falhando antes e passando depois:

| Achado | Correção | Teste |
| --- | --- | --- |
| Modal da galeria travava se a criação do cartão falhasse (ex.: limite de 20 cartões) | `setCreating(false)` no retorno de erro; erro exibido no modal e controles reabilitados | `e2e/limits.spec.ts` (falhou antes, passou depois) |
| “Enviar link de senha” em `/conta` redirecionava para `/recuperar-senha`, de onde o proxy expulsava o usuário logado, sem feedback | A ação redireciona para `/conta?senha=enviada` (ou `senha=erro`) e a página mostra a confirmação/erro | `e2e/journey.spec.ts` (novo passo no teste de conta) |
| Rota de render com service role assinava qualquer caminho de asset salvo no conteúdo, permitindo referenciar imagem de outra conta que se conheça o path | `updateCardRecord` recusa caminhos fora de `${userId}/${cardId}/`; a assinatura de URLs (editor, painel e render) só aceita o prefixo do próprio cartão | `tests/db/cleanup.test.ts` (teste “recusa referências de imagem fora da pasta do próprio cartão”) |

Achados menores, registrados e **não** corrigidos nesta rodada (sem impacto crítico; ficam como próximos polimentos):

1. O botão “Corrigir” do diálogo de pendências não foca o campo de WhatsApp quando o botão está desligado (o campo só aparece com o botão ativo) nem expande categoria recolhida.
2. Imagens substituídas/removidas enquanto o cartão existe ficam no bucket até a exclusão do cartão ou da conta (a limpeza por pasta já cobre órfãos nesse momento); não há teto de uploads por conta.
3. `/entrar?erro=<texto>` reflete texto arbitrário no alerta (React escapa; não há XSS) — aceitar apenas códigos conhecidos seria mais seguro contra mensagens de phishing.
4. Duas abas editando o mesmo cartão: a última gravação sobrescreve a outra (não há checagem otimista por `updated_at`).

Também foi corrigido durante a revisão um problema de layout no upload de capa (os botões “Trocar/Remover” eram empurrados para fora do painel), coberto por `e2e/upload.spec.ts`.

---

## 10. Rodada de polimento (18/12/2026) — checkpoints F a I

### Legibilidade do PDF no celular (pesquisa e decisões)

O PDF tem 1080×1920 px (810×1440 pt) e aparece em ~390 CSS px de largura no celular (fator ≈0,361). As fontes consultadas foram: **WCAG 2.2** (contraste 4,5:1 para texto normal e 3:1 para texto grande/UI; redimensionamento sem perda de conteúdo; sem rolagem horizontal), **Apple Human Interface Guidelines** (corpo ~17 pt, mínimo ~11 pt), **Material Design 3** (`bodyLarge` 16 sp, `bodyMedium` 14 sp, `bodySmall` 12 sp) e **Canva** para cardápios (10–12 pt ≈ 13–16 px). Nenhuma delas substitui um teste de leitura real, mas dão um piso objetivo.

- **Presets renomeados e recalibrados:** **Amplo** passa a ser o menor e o padrão (fator 1× na escala principal), seguido de **Maior** (1,12×) e **Máximo** (1,25×). Cartões antigos com `compacto`/`padrao`/`amplo` antigo migram para `amplo` em `normalize.ts`. O catálogo usa uma escala mais contida (`--catalog-scale` 1 / 1,06 / 1,12) para acomodar 160 caracteres sem cortes.
- **Metas atingidas no Amplo (px do documento ≈ px no celular):** descrição da capa 36 px (~13,0); informações 32 px (~11,6); rótulos de botões 33 px (~11,9); nome do item 36 px; descrição do item 32 px (~11,6); preço 34 px (~12,3); CTA 28 px; rodapé/sobretítulo 24 px; logo quadrado ~100–104 px e largo ~92 px. No Máximo os textos essenciais chegam a ~15–16 px equivalentes no celular.
- **Layout:** heróis/fotos de capa reduzidos para liberar espaço (Confiança de 560 → 330 px, ~41%; os demais entre ~290–390 px), logos ampliados, ações em 82 px (Apetite em 2 colunas 88 px / 1 coluna 60 px) e catálogo com altura de item dinâmica 360/430/460 px. O planejador passou a receber o preset (`catalogGridFor`) e o teto subiu para **20 páginas** (`LIMITS.maxPdfPages`).
- **Fontes de corpo largas (Sora):** quatro acabamentos (Editorial Oliva, Noir Bordeaux/Meia-noite, Confiança Ardósia) usam Sora, mais larga que Manrope; eles aplicam `--body-text-adjust: 0.94` à descrição e às informações para manter 3 linhas de descrição e evitar quebra extra no endereço. Essa decisão saiu do teste de estresse máximo, que pegou exatamente esses acabamentos.
- **Conteúdo máximo em todos os modelos:** `buildStressContent` passou a usar todos os campos no limite do esquema (nome 40, categoria 28, descrição 120, assinatura 40, horário 80, endereço 120, observações 100, 5 botões com rótulos 24 + catálogo, título 24, 6 categorias com nomes 24, 40 itens com nome 48, descrição 160, preço máximo, foto em todos e logo). A matriz `layout.spec.ts` roda os 48 modelos com amostra padrão + estresse em Amplo, Maior e Máximo, conferindo estouro de página/área útil, texto cortado por `line-clamp` e rodapé invadindo a margem inferior. O catálogo de estresse gera 12 páginas totais no Amplo e 16 no Máximo.
- **Contraste:** além do reset `:where(.wc)` que corrigia botões da página web, o teste de contraste agora cobre texto/botões (≥4,5:1) e uma variável `--accent-text` calculada por acabamento (`accessibleAccentText` em `finish.ts`) para textos grandes/ícones com ≥3:1 contra fundo, fundo alternativo, superfície e `accent-soft`. Os 48 acabamentos passam.

### Página web (checkpoint H)

- **Paginação própria, desacoplada do PDF:** o modelo web passou a montar Capa → Sumário (somente com 2+ categorias) → **uma página por categoria** com todos os itens; não há continuações artificiais. O PDF pode ter 16 páginas e a web 8 (estresse) ou o PDF 5 e a web 5 (amostra), sem relação de página 1:1.
- **Movimento e navegação:** transição direcional slide+fade de 280 ms (classe/data-direction), barra de progresso e pontos animados no paginador, swipe já existente, rolagem ao topo, setas ←/→ do teclado e `prefers-reduced-motion` desligando animações/transições. O CTA do item na web mostra só “Pedir”/“Agendar” (o `aria-label` mantém “pelo WhatsApp”).
- **Testes atualizados:** modelo web (inclui caso de 1 categoria sem sumário e estresse 6 categorias/40 itens → 8 slides), matriz web das 48 combinações, estresse nas 12 famílias, fluxo E2E de publicar/atualizar e capturas.

### Checkpoints
- **F — editor, banco de fotos, catálogo e contraste:** editor compacto com abas animadas, ajuda em popover acessível, seção de Logo/Foto de capa com modais (Ajustar/Banco), banco ampliado para 26 fotos em grade com filtro por tema, catálogo com itens recolhidos por padrão, colapso animado e duplicar categoria/item (foto do item em modal), CTA curto na web, reset de contraste e auditoria das paletas.
- **G — legibilidade do PDF e conteúdo máximo:** presets Amplo/Maior/Máximo, tipografia e logos ampliados, heróis reduzidos, descrições e catálogo sem cortes, ajuste para Sora, `--accent-text`, planejador dinâmico, fixture de estresse máximo, matriz 48 × 3 presets e PDF matrix.
- **H — página web por categoria + transições:** `web-model` desacoplado, `WebCard` com direção/progresso/teclado/reduced-motion, testes unitários e E2E atualizados.
- **I — fechamento:** documentação (pesquisa de legibilidade, decisões), capturas e miniaturas regeneradas, `npm run verify`, `npm run test:db`, `npm run build` e suíte Playwright contra produção.

### Evidências desta rodada
- `npm run verify`: lint + typecheck + **111 testes unitários** em 15 arquivos.
- `npm run test:db`: **18 testes** em 3 arquivos (sem migração SQL nova).
- `npx playwright test` contra produção (`next start`): **22 passando, 1 pulado** (visual opcional) — inclui `layout.spec.ts` (48 modelos × 3 presets + padrão), `pdf-matrix.spec.ts` (48 PDFs), `web-layout.spec.ts` (48 combinações + estresse + interação) e `web-card.spec.ts`.
- Capturas revisadas em `docs/screenshots/` e miniaturas em `public/gallery/` regeneradas com o novo layout; PDFs de exemplo e prévia OG atualizados em `docs/examples/` quando aplicável.

### Para experimentar
```powershell
npm run dev
# abra /render-sample/editorial/marfim?fixture=stress&scale=maximo (troque family/finish para ver os 48)
# abra /c/<slug> ou /web-sample/apetite/brasa: navegue com Anterior/Próxima, chips, swipe ou setas ←/→
# no editor: aba Identidade → Amplo/Maior/Máximo; Catálogo → recolher/duplicar; Identidade → Escolher foto (modal em grade)
```

---

## 12. Rodada de feedback visual (22/12/2026)

**Estado:** implementada, validada e documentada. Commits de implementação: `14bea11` (A — capas fluidas), `a0469e6` (B — catálogo com altura real), `a6ee473` (C — foto contida + ajuste inline), `86162cc` (D — logo preenchendo o quadro), seguidos do commit de fechamento (capturas, miniaturas, exemplos e documentação).

### O que mudou

- **A — Capas fluidas sem vão (12 famílias, PDF + prévia):** o herói virou item flexível (`flex: 1 0 0`, piso igual ao tamanho mínimo original) e absorve a sobra da página; identidade e ações descem juntas, sem vão no meio. As formas (oval do Noir, orgânico do Delicado, recorte do Cristal, faixa do Confiança, formas do Rota, círculo do Bairro, polaroid do Café, círculo do Forno, arco do Editorial) ganharam uma figura centralizada que cresce proporcionalmente até um teto (620–640 px) e volta ao tamanho original no conteúdo máximo. O **Apetite** saiu da foto absoluta de 760 px + `padding-top: 600px` + `margin-top: auto` para layout em fluxo: foto flexível (mín. 420 px, máx. 1150 px) com o fade encontrando o conteúdo, funcionando em 1 e 2 colunas (o antigo `:has(.f-apetite__actions--single)` que reintroduzia 600 px foi removido). Todas as famílias ganharam **teto de herói** (900 px; 1000 px na Confiança; 1150 px no Apetite) com o bloco inferior em `margin-top: auto` + `padding-top` como fallback para cartões mínimos. O **Confiança** manteve o overlap intencional da foto (margem de 62 px do corpo). Nova fixture `?fixture=short&scale=maximo` ("Lanchonete do Gordão", descrição/informações curtas, 4 botões + catálogo, catálogo enxuto de 2 categorias/5 itens).
- **B — Catálogo com altura real do conteúdo:** removida a altura fixa de item por preset (360/430/460 px) e a compensação de 10 px dos cartões; `.tp-item` usa `height: auto`, padding vertical enxuto, margem de 10 px por cartão no variante `cards` (inclusive o último da seção) e barras laterais do `bold` acompanhando o conteúdo (16 px). O planejador ganhou `estimateCatalogItemHeight(item, scale, variant)` com estimativa conservadora por item (largura média de caractere 0,70 na descrição — cobre Sora em caixa alta — e 0,68/0,70 no nome, coluna lateral sempre reservada em 260 px, fonte/padding/margem por variante `linen`/`menu`/`cards`/`bold`, escala do catálogo por preset, margem de segurança de 4 px) e `planCatalog(catalog, scale, variant)` pagina somando as alturas reais dos itens consecutivos, mantendo o teto de 20 páginas. O nome do item no catálogo passou a aceitar **até 3 linhas** (`tp-clamp-3`), cobrindo 48 caracteres em caixa alta e fonte larga sem corte. `render-model.ts` passa a variante do acabamento ao planejador.
- **C — Foto de capa contida + ajuste inline com preview ao vivo:** adicionado `overflow: hidden` ao herói do Técnico (único dos 12 wrappers que deixava o `scale(zoom)` escapar) e criado teste que percorre os 48 modelos com `?crop=1` garantindo que a foto com zoom encontra um quadro com `overflow: hidden` antes da página. O modal "Foto de capa" ficou só para escolher/baixar foto (banco gratuito + upload) e fecha ao selecionar; durante o upload, Fechar/Remover/banco/Esc ficam bloqueados e um token de requisição ignora conclusões tardias (upload concorrente não sobrescreve a escolha); o ajuste de foco/zoom agora fica **inline na aba Identidade** (arrasto, setas do teclado, slider de zoom, "Centralizar"), com a prévia ao lado atualizando ao vivo no desktop e um **preview compacto do cartão** (`data-compact-preview`, abaixo de `lg`) acima dos controles no celular.
- **D — Logo preenchendo o quadro:** quadros quadrados/redondos de logo (Bairro, Café, Confiança, Cristal, Forno, Técnico, Urbano), medalhão do Editorial, selo do sumário (`tp-store__logo`), selo do catálogo (`tp-catalog__badge`), thumbnail do editor e topo da página web passaram a usar `width/height: 100%`, `object-fit: cover` e **sem padding interno** (recorte central, sem distorção); logos em área livre (Noir, Delicado, topo do Editorial, Rota e pílula do Apetite) continuam proporcionais. Monograma permanece quando não há logo. Teste de upload passou a usar uma logo larga real (600×200 gerada com `sharp`) e o layout valida `?logo=1` nos 48 modelos.

### Decisões e limites

- Recorte central do logo em quadro fixo pode cortar bordas laterais de logos muito largos (decisão aprovada pelo usuário).
- A estimativa do catálogo é conservadora: pode deixar uma pequena folga no fim da página, nunca estouro; o teto de 20 páginas continua coberto por teste.
- No conteúdo máximo o herói volta ao piso original (mesmo tamanho mínimo de antes), sem regressão na matriz de estresse.
- O preview compacto do ajuste de foto aparece apenas abaixo de `lg`; no desktop a prévia lateral já cumpre o papel de preview ao vivo.

### Evidências desta rodada

| Verificação | Resultado |
| --- | --- |
| `npm run verify` (lint + typecheck + unitários) | ✅ 15 arquivos, **115 testes** (eram 111; +4 de estimativa/planejador e fronteira de linhas em caixa alta) |
| `npm run test:db` (RLS, Storage, publicações) | ✅ 3 arquivos, **18 testes** |
| `npm run build` | ✅ compilado sem erros |
| `npx playwright test` (suíte completa) | ✅ **28 passando + 1 pulado** (visual opcional) |
| Matriz de layout — conteúdo curto no Máximo | ✅ 48/48 sem vão >64 px entre herói/identidade/ações, rodapé na margem, cartões do catálogo ≤220 px |
| Matriz de layout — padrão + estresse (Amplo/Maior/Máximo) | ✅ 48 × 3 sem estouro/corte, 40 itens, ≤20 páginas |
| Foto de capa com zoom (`?crop=1`) | ✅ 48/48 contidas em quadro com overflow |
| Logo (`?logo=1`) | ✅ 48/48 com quadros `cover` sem padding e preenchidos |
| E2E editor/upload | ✅ modal escolhe/fecha, upload atrasado bloqueia Fechar/banco/Esc, ajuste inline com preview ao vivo, preview compacto no celular, logo larga 600×200 |
| PDFs reais (matriz de estresse) | ✅ 48/48 válidos (810×1440 pt, links, páginas) |
| Catálogo em caixa alta (`?fixture=caps&scale=maximo`) | ✅ 48/48 sem corte/subestimação (40 itens, ≤20 páginas) |
| Cartão mínimo (`?fixture=minimal&scale=maximo`) | ✅ 48/48 com herói ≤1160px e rodapé na base |
| Apetite em 1 coluna (`?columns=1&fixture=short&scale=maximo`) | ✅ 4/4 sem padding de 600px, sem vão e com rodapé na margem |
| Artefatos | ✅ `docs/screenshots/` (25 telas), `public/gallery/` (48 miniaturas), `docs/examples/` atualizados |


### Correções após a revisão final independente (TDD)

A revisão fresh-eyes do diff encontrou 1 crítico e 4 importantes, todos corrigidos com teste RED→GREEN antes do fechamento:

- **Crítico — Apetite em 1 coluna ainda recebia 600 px:** a regra antiga `:has(.f-apetite__actions--single)` tinha especificidade maior que o novo `.f-apetite__body`; removida, com teste E2E em 1 coluna nos 4 acabamentos.
- **Importante — subestimativa do planejador em texto largo/caixa alta:** Sora em maiúsculas de 124 caracteres ocupava 6 linhas onde a estimativa previa 5. A largura média da descrição subiu para 0,70, o nome passou a permitir 3 linhas, e foram adicionados teste unitário de fronteira e a matriz `?fixture=caps` nos 48 modelos.
- **Importante — cantos decorativos do Técnico cortados:** o `overflow: hidden` passou do herói para um quadro interno `f-tecnico__photoFrame` (só a foto é recortada; cantos e chip ficam visíveis); o teste de crop agora também exige cantos presentes e herói com overflow visível.
- **Importante — corrida no upload do modal de capa:** `StockGallery` aceita `disabled`; Fechar/Remover ficam desabilitados e `onOpenChange` é bloqueado durante o envio; token de requisição ignora conclusões tardias; teste E2E atrasa `/api/uploads` e verifica os bloqueios e o Esc.
- **Importante — herói sem teto em Técnico, Urbano e Confiança:** adicionados `max-height` por família (900/1000/1150 px), fallback `margin-top: auto` + `padding-top` nos blocos inferiores e fixture `?fixture=minimal&scale=maximo` nos 48 modelos.

**Minors adiados (registrados, fora do escopo do fix pass):** leve deslocamento de composição em Cristal/Rota ao crescer; referências históricas de rodadas antigas em RELATORIO/planejamento ainda citam a altura fixa 360/430/460 e o ajuste em modal; guarda `fit === 0` em `planCatalog` (inalcançável com os limites atuais).

---

## 13. Segunda rodada de feedback visual (22/12/2026)

**Estado:** implementada, validada e documentada no commit desta rodada. Ajustes pedidos pelo usuário a partir de capturas do app real:

### O que foi corrigido

- **Pills de categoria cortando palavras (Apetite, Delicado, Bairro e Confiança):** causa raiz era o reset global `.pdf-page p { margin: 0; padding: 0 }` (especificidade 0,1,1) vencendo as classes `.f-apetite__category`, `.f-delicado__category`, `.f-bairro__category` e `.f-confianca__chip` (0,1,0), zerando o padding e fazendo as bordas arredondadas comerem as letras. Overrides com especificidade maior (`.pdf-page p.f-...`) restauraram: Apetite `6px 18px`; Delicado `6px 20px` + `margin-top: 8px`; Bairro `6px 20px`; Confiança `6px 18px`. O piso do herói do Delicado caiu de 340px para 314px para absorver o pill restaurado sem invadir a margem inferior no estresse@Máximo.
- **Título do Urbano colado no herói:** a sombra `box-shadow: 10px 10px 0` avança 10px abaixo do herói; a identidade passou de `margin-top: 14px` para `24px`, garantindo folga visual real para “LANCHONETE ZÉ”.
- **Espaço entre preço e botão “Pedir/Agendar”:** `.tp-item__side` (e o override de `cards`) passou de `gap: 8px` para `12px`; o `CTA_GAP` do estimador acompanhou (12px).
- **Aproveitamento do espaço do catálogo (menos vão/mais itens por página):** a estimativa do planejador foi recalibrada para ficar mais próxima do render real sem perder a garantia de não cortar:
  - `estimateCatalogItemHeight` agora recebe contexto opcional (`headingFont`, `bodyFont`, `verb`) e usa uma tabela de larguras médias conservadoras medidas nas fontes reais do catálogo (Manrope/Sora/Plus Jakarta Sans no corpo; Baloo 2/Fraunces/Manrope/Sora/Fredoka/Playfair Display/DM Serif Display/Barlow Condensed/Bebas Neue nos títulos), com detecção de caixa alta vs. mista;
  - a coluna lateral deixou de reservar 260px fixos: é calculada a partir do preço formatado + largura do CTA (“Pedir”/“Agendar” conforme o verbo), limitada a 260px, liberando largura para o texto em preços curtos;
  - `render-model.ts` passa as fontes do acabamento (`getFinishDefinition`) ao `planCatalog`; o nome aceita até 3 linhas e a descrição até **8 linhas** (`tp-clamp-8`, novo clamp no CSS) para cobrir 160 caracteres em caixa alta com Sora sem corte;
  - a fixture `?fixture=caps&scale=maximo` passou a usar 24 itens (4 categorias × 6) com descrição de 160 caracteres em caixa alta (pior caso); 40 itens nesse extremo ultrapassariam o teto de 20 páginas;
  - resultado prático: nos exemplos de catálogo em Máximo (ex.: Apetite cards e Editorial linho), a primeira página passou a comportar mais itens (ex.: 7 itens em vez de 5) com cartões de altura real; a sobra pequena em fronteiras de página permanece conservadora (nunca corta).

### Evidências desta rodada

| Verificação | Resultado |
| --- | --- |
| `npm run verify` (lint + typecheck + unitários) | ✅ 15 arquivos, **118 testes** (+4: fonte/caixa, preço/largura lateral, 160 caps) |
| `npm run test:db` (RLS, Storage, publicações) | ✅ 3 arquivos, **18 testes** |
| `npm run build` | ✅ compilado sem erros |
| `npx playwright test` (suíte completa) | ✅ **29 passando + 1 pulado** (visual opcional) |
| Layout — pills de categoria + título do Urbano | ✅ 48 modelos (pills com padding ≥24px, sem corte; folga do título ≥22px) |
| Layout — conteúdo curto (Máximo) | ✅ 48/48, cartões ≤220px e espaço preço→botão ≥12px |
| Layout — estresse (48 × Amplo/Maior/Máximo) | ✅ 48 × 3 sem estouro/corte (inclui Delicado@Máximo com rodapé em 1880) |
| Layout — caixa alta 160 chars (24 itens, 48 modelos) | ✅ 48/48 sem corte (clamp 8) nem subestimativa/estouro |
| Layout — mínimo, crop, logo, Apetite 1 coluna | ✅ todos verdes |
| E2E editor/upload/web-card/web-layout/PDF 48/48 | ✅ 29 passando + 1 pulado |
| Artefatos | ✅ capturas (25), miniaturas (48), exemplos e docs regenerados |

---

## 14. Ajuste de catálogo — foto 160×160 e alinhamento ao topo (22/12/2026)

**Estado:** implementado e validado no commit desta rodada, a pedido do usuário para testar visualmente.

### O que mudou

- **Foto do item do catálogo (PDF/prévia):** `.tp-item__photo` e `.tp-cat-cards .tp-item__photo` passaram de 88×88 px para **160×160 px** (`object-fit: cover`, mesmo raio proporcional). No planejador, `PHOTO_SIZE` passou de 88 para 160 para refletir a nova largura/altura mínima do item na estimativa de linhas e na paginação; testes unitários que citavam o mínimo de 88 px foram atualizados. A página web `/c/<slug>` (classes `.wc-*`) não foi alterada.
- **Alinhamento ao topo:** `.tp-item` e `.tp-item__main` passaram de `align-items: center` para `align-items: flex-start`, e `.tp-item__left` de `justify-content: center` para `justify-content: flex-start`. Com isso foto, nome/descrição (`tp-item__left`) e preço/botão (`tp-item__side`) começam na mesma linha superior do item. O preço/botão alinhado ao topo é uma decisão visual fácil de reverter isoladamente caso não agrade.
- **Impacto na paginação e limites:** com fotos maiores, itens com foto ficam com altura mínima de 160 px + padding e a coluna de texto fica mais estreita; o planejador repagina automaticamente. No exemplo de beleza (Editorial Marfim), a página 1 passou a comportar Unhas + Cílios e Combos foi para a página 2 (2 itens) — expectativas de `render-model.test.ts` atualizadas. No estresse máximo (40 itens com foto 160 px), alguns modelos passaram de 20 para 22 páginas, então `LIMITS.maxPdfPages` subiu de **20 para 24** (testes passaram a usar a constante). O pior caso de texto (160 caracteres em caixa alta com Sora em modelo estreito) passou a exigir 10 linhas: a descrição foi para **`tp-clamp-10`** (`MAX_DESC_LINES = 10`) e o fator Sora caixa alta subiu para 0,80; a matriz `caps` (24 itens) valida os 48 modelos sem corte.

### Evidências desta rodada

| Verificação | Resultado |
| --- | --- |
| `npm run verify` (lint + typecheck + unitários) | ✅ 15 arquivos, **118 testes** |
| `npm run test:db` (RLS, Storage, publicações) | ✅ 3 arquivos, **18 testes** |
| `npm run build` | ✅ compilado sem erros |
| `npx playwright test` (suíte completa) | ✅ **30 passando + 1 pulado** (visual opcional) |
| Layout — foto 160×160 + alinhamento ao topo (48 modelos) | ✅ fotos sempre 160×160; `tp-item__left` e `tp-item__side` alinhados ao topo da foto (≤1 px) |
| Layout — estresse com foto 160 px | ✅ até 22 páginas (teto 24), 40 itens, sem estouro/corte |
| Layout — demais matrizes (curto, estresse 48×3, crop, logo, caps 160, mínimo, pills/Urbano, Apetite 1 coluna) | ✅ todas verdes |
| E2E editor/upload/web-card/web-layout/PDF 48/48 | ✅ 30 passando + 1 pulado |
| Artefatos | ✅ capturas (25), miniaturas (48), exemplos e docs regenerados |

---

## 15. Rodada P0 — feedback visual, movimento e acessibilidade (22/12/2026)

**Estado:** implementado e validado em 6 commits (`1bd7c65`, `31678b1`, `ff17d31`, `fa527ce`, `e9a504e`, `643285e` + commit de a11y). Nenhuma rota, schema ou modelo de cartão foi alterado.

### O que mudou

- **Sistema de movimento:** tokens `--dur-fast/base/slow` e `--ease-out` + keyframes `ui-fade-in`, `ui-dialog-in`, `ui-pop-in`, `ui-tab-in`, `ui-preview-next/prev`, `ui-slide-up`, `ui-shimmer`, `ui-save-pulse` em `globals.css`. Diálogo Radix e popover do HelpTip agora animam de verdade (as classes `animate-in`/`fade-in-0` não existiam no CSS); overlay com fade 180 ms e conteúdo com pop 220 ms; `prefers-reduced-motion` reduz tudo a ~0 ms.
- **Navegação com feedback:** `RouteProgress` (barra fina no topo, `data-route-progress`/`data-state`) inicia no clique de link interno e conclui na mudança de `usePathname` (com timeout de segurança); `loading.tsx` com skeletons shimmer em `/cartoes`, `/cartoes/novo`, `/cartoes/[id]` e `/conta`; `error.tsx` do painel e `global-error.tsx` com “Tentar de novo”.
- **Landing:** FAQ virou componente cliente `FaqAccordion` (grid-rows 0fr/1fr, chevron rotativo, `inert` no fechado, teclado nativo, fecha com animação); `Reveal` leve por IntersectionObserver que só arma elementos abaixo da dobra (SSR sempre visível; sem JS/reduced motion fica visível).
- **Contadores e e-mail:** `src/config/site.ts` deriva `MODEL_COUNT`/`FAMILY_COUNT`/`FINISHES_PER_FAMILY` de `catalog-data.ts`; landing e AuthShell usam os contadores e `brand.supportEmail` em vez de literais.
- **Editor:** troca de aba entra com `ui-tab-in`; troca de página da prévia anima na direção (`data-preview-direction`, slide 10 px + fade 180 ms); status de salvamento aparece também no celular (ícone com pulso, texto acessível) reutilizando o mesmo bloco `aria-live`; bloco de ajuste de foto anima ao aparecer; botões ganharam `active:scale-[0.98]` e o de PDF expõe `aria-busy`.
- **Acessibilidade:** landing sem falhas de contraste AA na auditoria automática (todos os textos visíveis, incluindo `text-paper/55→/70`, `text-white/75→/85`, rótulos do rodapé `text-muted/70→text-muted` e 11→12 px); numeral decorativo dos passos marcado `aria-hidden`; rótulos essenciais do editor subiram para 12 px; `tests/site-content`, `tests/app-feedback` e `e2e/a11y-contrast.spec.ts` cobrem os contratos (além de `brand.test.ts` e `brand-tokens.test.ts` na rodada P1).

### Evidências desta rodada

| Verificação | Resultado |
| --- | --- |
| `npm run verify` (lint + typecheck + unitários) | ✅ 17 arquivos, **121 testes** |
| `npm run test:db` | ✅ 3 arquivos, **18 testes** |
| `npm run build` | ✅ compilado sem erros |
| `npx playwright test` (suíte completa) | ✅ **36 passando + 1 pulado** (visual opcional) |
| Novos E2E | ✅ `motion.spec.ts` (3), `a11y-contrast.spec.ts` (2), FAQ animado em `public.spec.ts` (1) |
| Regressão dos 48 modelos | ✅ matrizes de layout/PDF/web sem alteração de código dos templates |

---

## 16. Rodada P1 — nova identidade, landing com mini-builder e /modelos (22/12/2026)

**Estado:** implementada e validada; commit `feat(brand,site,ui): nova identidade grafica de bairro, landing com mini-builder e galeria de modelos`.

### O que mudou

- **Identidade “gráfica de bairro”:** tokens em `src/config/theme.ts` + `@theme inline` no `globals.css` (papel `#F3EBDD`, tinta `#1B1713`, verde tinta preservado, vermelhão `#AD3414` ajustado para ≥4,5:1 sobre papel e papel forte, sol, sálvia, sombras card/print/float). Manrope no corpo (Inter removida de `fonts.css`/Toaster) e Fraunces no display. Marca-carimbo nova (`BrandMark`, `public/icon.svg`), botões com raio 12px e sombra offset que “afunda” no `active`, primitivos de UI (dialog/input/textarea/switch/badge/help-tip) re-estilizados.
- **Landing nova:** `landing-header` (menu mobile acessível com Esc), hero editorial assimétrico com **mini-builder ao vivo** (`HeroLiveBuilder`: nome + nicho, três capas reais renderizadas com `RenderPage`/`ScaledPage` e `buildCardRecord`), `steps-band` numerada sem cards, vitrine `niche-rail` com abas de nicho e 12 capas reais por nicho (Beleza, Serviços, Alimentação, Digital, Autônomos, Outros), `features-spread` com imagens reais, `audience-strip` em marquee (pausa no hover, estático em reduced motion), `faq-accordion` editorial, `final-cta` em bloco-carimbo e `site-footer`.
- **Galeria pública `/modelos`:** server component com metadados/canônicos/OG + `ModelsGallery` cliente; filtros por nicho, busca, contagem, preview em diálogo com troca de acabamento por paleta, CTA que detecta sessão (`/criar-conta?modelo=...` para visitante, `/cartoes/novo?modelo=...` para logado), pré-seleção no wizard (`NewCardWizard initialModel`), aviso “Modelo escolhido” no cadastro e `/modelos` no sitemap.
- **Auth, painel e builder:** `AuthShell` em split editorial com capa real do catálogo (sem blobs/Sparkles); `AppHeader` e `CardsGrid` com bordas/sombras de impressão; editor com palco “bancada de gráfica”, header, abas, prévia, painel e preview mobile com a nova linguagem visual; contratos de `aria-label`/IDs/textos preservados.
- **Testes/artefatos:** `tests/brand-tokens.test.ts` (contraste e espelho CSS), `e2e/landing.spec.ts` (5), `e2e/models-gallery.spec.ts` (3), atualização consciente de `public.spec.ts`/`a11y-contrast.spec.ts`; capturas `docs/screenshots/` regeneradas incluindo `/modelos`.

---

## 17. Rodada P2 — 6 novas famílias (72 modelos), nichos digitais/autônomos e textos do modelo (22/12/2026)

**Estado:** implementada e validada; os 48 modelos antigos não tiveram arquivos de família/CSS alterados.

### O que mudou

- **Segmentos e banco:** `SEGMENTS` ganhou `digital` e `independent` (labels, wizard com 6 opções, filtros, universos, amostras, `segmentUniverse`); migração `20261223000001_segments_expand.sql` amplia os CHECKs de `cards` e `card_publications`; diagnóstico `supabase db reset` + `test:db` com novo teste de inserção nesses segmentos.
- **6 famílias × 4 acabamentos = 24 modelos novos (total 72):**
  - **Pulso** (digital, catálogo `bold`, deco `pulse`): Neon, Chrom, Sunset, Menta — link-in-bio editorial com selo de status, bloco de destaque e ações em grade.
  - **Estúdio** (digital, `linen`, `collage`): Galeria, Carvão, Sálvia, Areia — colagem com moldura deslocada, blocos de cor, etiqueta e ações em lista.
  - **Assinatura** (digital, `menu`, `crest`): Marinho, Borgonha, Pedra, Esmeralda — brasão central, filetes, registro profissional opcional e botões retangulares.
  - **Cuidado** (independent, `cards`, `garden`): Sereno, Lavanda, Areia, Noite — arco orgânico, ilustração botânica no fallback, selo/registro e botões arredondados.
  - **Ateliê** (independent, `cards`, `stamp`): Kraft, Barro, Linho, Tinta — moldura pontilhada, selo redondo, frase manuscrita (Caveat) e ações com borda tracejada.
  - **Rota Móvel** (independent, `bold`, `hazard`): Laranja, Grafite, Azul, Verde — faixa de sinalização, nome condensado, blocos de ação com sombra e informações em caixas.
- **Regras de layout:** `new-families.css` isolado; hero fluido com teto 1150px e piso de segurança, identidade e bloco inferior com `margin-top:auto`, botões que encolhem/esticam, classes determinísticas `data-density="dense|normal"` e `data-name-size="xl|lg|md"`, foto de capa opcional (foco/zoom em quadro `overflow:hidden`), logo em quadro fixo `cover` sem padding (`data-logo-frame`), fallback gráfico próprio sem foto/logo, `CoverInfo` compartilhado e rodapé dentro da margem. Sumário/catálogo usam os shells existentes (sem planejador novo).
- **Textos do modelo (`modelTexts`):** schema Zod com defaults (compatível com cartões/snapshots antigos), normalize que repara campo ausente/inválido sem perder o restante, `resolveModelTexts` tri-state por família (`null` = padrão, `""` = oculto, texto = customizado), seção “Textos do modelo” na aba Identidade (dica, contador, apagar para ocultar, “Restaurar padrão” visível), preservada ao trocar de família e refletida em prévia/PDF/web. “CRP 00/00000” não é padrão (registro profissional nasce vazio). Apenas as 6 famílias novas exibem a seção.
- **Web card:** novas decorações `wc--deco-pulse`, `wc--deco-collage`, `wc--deco-crest`, `wc--deco-garden`, `wc--deco-stamp`, `wc--deco-hazard` acrescentadas ao fim de `web-card.css`, sem tocar nas classes existentes.
- **Testes:** unitários 129 em 19 arquivos (inclui `model-texts.test.ts`, `registry` 18/72, contraste dos 72 acabamentos); banco 19; E2E 48 passando + 1 pulado (visual opcional) — inclui `model-texts.spec.ts` (2), `new-models-dense.spec.ts` (2, cenário foto+logo+5 botões+catálogo em `stress@Máximo` e `short@Máximo` nos 24 modelos), matrizes de layout/PDF/web nos 72 modelos e galeria pública com 72 miniaturas.

### Decisões e observações

- `Cuidado` usa `decoration: 'garden'` (o nome `arch` já pertencia à Editorial; o teste exige 18 motivos únicos).
- `Rota Móvel` usa chave `rota-movel` e nome “Rota Móvel” para não colidir com a família `rota` existente (48 modelos antigos preservados).
- Cores ajustadas por contraste WCAG: vermelhão do Pulso Chrom (`#C93B19`), destaque do Estúdio Areia (`#A34F2E`), Kraft/Barro/Linho do Ateliê; `accent-text` continua calculado por acabamento.
- O QA visual dos 24 modelos em `stress@Máximo` (foto + logo + 5 botões + catálogo) foi revisado em lâminas geradas antes do fechamento; o Rota Móvel passou a exibir as informações em caixas empilhadas para não cortar os textos máximos no preset Máximo.

---

## 18. Correções pós-QA visual — botões, animação, mini-builder, densidade e tipografia (22/12/2026)

**Estado:** implementada e validada após os prints do usuário; corrige os problemas reais de uso no conteúdo máximo e os bugs de feedback do editor.

### O que mudou

- **Botões e validação (causa do “5 ativos, só 1 aparece”):** os valores vistos nos prints (`(11) 91234-5678`, `@seunegocio`, `www.seunegocio.com`) eram placeholders, não dados salvos — só o botão de localização tinha valor válido (endereço). Além de corrigir o texto de exemplo para `Ex.: …` com estilo visual claramente distinto, o editor agora: foca o campo ao ligar um botão vazio; mostra erro inline por botão; exibe faixa de status “N ainda sem preenchimento e não aparecem no cartão”; mostra aviso `data-pending-actions` ao lado da prévia (desktop e mobile); e o diálogo de pendências/PDF nomeia cada botão (“WhatsApp”, “Ligar”, “Instagram”, “Site”…). O aviso do catálogo diferencia WhatsApp **vazio** de **inválido** e “Ir para Botões” foca o campo de WhatsApp.
- **Animação do catálogo:** categorias e itens passam a usar `Collapsible` (`@radix-ui/react-accordion`, `forceMount`) com animação de altura (`ui-collapse-open/close` em `globals.css`), eliminando o corte/pulo do grid aninhado.
- **Mini-builder da landing:** as capas de trás usam miniaturas reais do catálogo; o card branco vazio (borda branca) sumiu e a capa da frente continua ao vivo.
- **Densidade em 3 níveis (`cover-density.ts`):** `normal/compact/packed` calculado pelo conteúdo real; `coverCssVars` aplica `--text-scale` efetivo com piso 1× (no `packed`, 0,9× do preset; nunca abaixo do padrão Amplo). `data-density` adicionado às 18 capas.
- **Padrão tipográfico dos 6 novos:** alinhado aos antigos — descrição 36 px, botões 33 px, informações 32 px, categorias/selos 24 px, rodapé 24 px no Amplo (multiplicados pelo preset). A redução de 26/23 px da primeira versão foi removida.
- **Adaptação dos 72 no conteúdo máximo:** `.tp-desc` até 5 linhas (fim das reticências); botões compactos (72/64 px) e linha única minimalista no `packed`; regra de 2 colunas (catálogo sempre inteiro; último rápido inteiro quando ímpar; `packed` empilha tudo); heróis reduzem o piso no denso e crescem para absorver sobra; rodapé aceita nome de 40 caracteres em 2 linhas; informações no piso. Ajustes específicos: Estúdio (colagem ocupa o herói), Cuidado (arco maior), Ateliê, Assinatura (composição única foto + brasão sobreposto, sem dois círculos empilhados, foto grande no normal e reduzida no denso), Apetite (empilhado no `packed`).
- **Testes e QA:** `layout.spec.ts` detecta truncamento real por `line-clamp` (clone sem clamp), exige 6 botões visíveis e pisos de fonte no conteúdo máximo e mantém gaps; fixture de estresse com o texto largo/repetido do caso real; `tests/templates/density.test.ts`; `e2e/editor-fixes.spec.ts`; `scripts/visual-qa.ts` (`npm run qa:visual`) gera lâminas normais e `stress@Máximo` das 18 famílias em `docs/qa/`. Os 48 modelos antigos no estado normal foram preservados (densidade `normal`, sem overrides).

### Evidências desta rodada

| Verificação | Resultado |
| --- | --- |
| `npm run verify` (lint + typecheck + unitários) | ✅ 20 arquivos, **132 testes** |
| `npm run test:db` | ✅ 3 arquivos, **19 testes** |
| `npm run build` | ✅ compilado sem erros |
| `npx playwright test` (suíte completa) | ✅ **50 passando + 1 pulado** (visual opcional) |
| QA visual | ✅ `npm run qa:visual` (36 lâminas normal/max) revisado; estresse máximo dos 72 sem corte/estouro, com 6 botões e fontes no piso |
| Mini-builder / catálogo / botões | ✅ cobertos por `landing.spec`, `editor-fixes.spec`, `catalog-tweaks.spec` e revisão visual |

---

## 19. Rodada P4 — colapso do catálogo, grade de ações sem buracos, heróis/respiro e paginação do catálogo (23/12/2026)

**Estado:** implementada e validada após a validação visual dos mockups pelo usuário (`C:/Users/PICHAU/.opencode/plan/comparativo-rodada-ajustes/`). O usuário aprovou os “Depois” e reforçou dois critérios: funcionar nos **3 presets de fonte** e **nenhum modelo com 2 colunas pode ficar com buraco** no lugar de um botão.

### Decisões e propostas aprovadas

- **Mockups aprovados:** Apetite com imagem até ~40%; Confiança com faixa mais baixa e foto maior; Cuidado com herói menor e arco preenchendo; Pulso com 2 colunas em 1 linha + fallback automático para 1 coluna; Rota Móvel com pares/ímpar/catálogo sempre inteiro; seletor de colunas restrito aos **5 modelos de grade** (Apetite, Pulso, Cuidado, Ateliê, Rota Móvel) — os 13 de coluna única continuam sem seletor.
- **Regra única de grade (`src/templates/shared/action-grid.ts`):** ações rápidas em pares, na ordem; quantidade ímpar → só a última rápida ocupa a linha inteira; catálogo sempre ocupa a linha inteira; o primário deixa de ser forçado a linha inteira; em `packed`, em 1 coluna escolhida ou quando algum rótulo não cabe em meia-célula no tamanho de fonte efetivo, o cartão inteiro vira 1 coluna (sem fonte menor, sem quebra). O fallback calcula a largura real do rótulo (fonte/peso/escala) contra o chrome enxuto de 2 colunas.
- **3 presets:** heróis com teto em px/percentual do cartão; nos modos compact/packed a mídia cede primeiro e a tipografia nunca cai abaixo de 1× do Amplo; os testes rodam os 72 modelos em Amplo/Maior/Máximo.

### Bugs corrigidos

- **Colapso do catálogo (Imagem 1):** causa confirmada por reprodução — o `Collapsible` com Radix Accordion `forceMount` montava um item fechado com altura total (visualmente expandido) e `inert` no conteúdo, porque o Radix desliga a animação inline no primeiro mount e a altura 0 dependia do keyframe. O clique só voltava após fechar/abrir. Correção em `globals.css`: `[data-state='closed']` tem `height: 0; opacity: 0; pointer-events: none` como base (não depende da animação); `[data-state='open']` anima com `backwards` e volta para `height: auto` (não corta conteúdo editado/validação inline); `aria-hidden` no conteúdo fechado. E2E novo cobre recarregar com catálogo salvo, expandir e clicar direto, e criar novo grupo com clique imediato.
- **Buracos em 2 colunas (Imagens 7-8):** Ateliê e Rota Móvel forçavam `.is-primary { grid-column: 1/-1 }`; Apetite forçava o primário a linha inteira quando não havia catálogo. Todos os 5 modelos passaram a usar `planActionGrid`; o teste `e2e/action-grid.spec.ts` percorre 5 modelos × 3 presets × fixtures (padrão, curto, estresse, 1 coluna e seletor por família) e falha se alguma linha não estiver 100% preenchida ou se algum rótulo quebrar em 2 linhas. Seletor de colunas aparece via `supportsActionColumns` nos 5 modelos e some nos 13 de coluna única.
- **Quebra de rótulo em 2 colunas (Pulso/Cuidado):** chrome enxuto no modo 2 colunas (padding 10px, ícone 32px/36px no Apetite, gap interno 8px; seta oculta nos 4 novos e 18px no Apetite) + fallback automático para 1 coluna quando o rótulo não cabe. `Falar no WhatsApp` deixa de quebrar em 2 linhas no Pulso.

### Ajustes visuais (aprovados nos mockups)

- **Apetite:** teto de imagem de 40% do cartão (`max-height: 768px`; 700px no compact); respiro maior antes da identidade/bloco inferior; corrigido `margin-top: 10px !important` do modo denso, que prendia o bloco inferior abaixo da identidade e deixava 464px em branco no rodapé do curto@Máximo (agora `margin-top: auto` ancora no rodapé).
- **Confiança:** faixa azul com teto 700px (era 1000px), foto 74% da faixa com máx. 520px (era 420px); no `packed`, foto 56%/máx. 330px (era 48%/240px). Foto sobe de ~y626 para ~y228.
- **Cuidado:** herói com teto 640px (era 1150px), arco 480px preenchendo 100% da altura do herói (sem topo/bottom vazios); no `packed`, arco 300px/100%.
- **Pulso:** sem mudança de mídia; o rótulo primário passa a ocupar 1 linha (altura 102→86/72) e o herói absorve a sobra.
- **Rota Móvel/Ateliê:** sem mudança de mídia; grade corrigida pela regra única (sem buraco).
- **Teste de layout:** `inspectCoverGap` detecta quando o herói está no teto (`heroCapped`); no curto@Máximo e no Apetite 1 coluna o respiro entre identidade e ações pode chegar a 480px somente com o herói no teto (demais modelos continuam com máx. 64px).

### Paginação do catálogo (Imagens 3)

- **Causa:** o estimador por média de caractere era conservador demais (superestimava 1 linha em descrições na fronteira), a coluna lateral de preço/CTA era superdimensionada e `SAFETY=4` por item acumulava ~30–40px por página; com isso, itens que cabiam iam para a página seguinte (ex.: editorial com 308px livres e próximo bloco de 239px; estresse@Máximo com 3 itens cabendo por página e só 2 sendo colocados).
- **Solução:** novo `src/templates/font-metrics.ts` com larguras reais dos glifos ASCII (1/10000 em) das 11 fontes usadas nos acabamentos e kerning de pares (base64 varint) para as 4 fontes de corpo (Manrope, Sora, Plus Jakarta Sans, Lora). `CatalogEstimateContext` ganhou `headingWeight`/`bodyWeight`; `layout-spec.ts` mede preço/CTA reais (chrome do CTA corrigido para 68px — borda de 1,5px arredonda para 1px por lado), simula quebra de linha greedy palavra a palavra para nome/descrição (com letter-spacing do nome), removeu os clamps fixos de 3/10 linhas e usa `SAFETY=1` por item (ceil + 1 ≥ altura real). `render-model.ts` passa pesos e fontes do acabamento.
- **Fonte efetiva:** `--font-heading` recebe `Baloo 2` sem aspas; em CSS `font-family: Baloo 2, serif` é inválido (o `2` não é identificador), então Apetite/Bairro herdam a fonte do corpo (Manrope) no catálogo. O estimador usa a mesma fonte efetiva (`effectiveCatalogFont`) sem alterar o CSS para preservar os modelos antigos.
- **Auditoria:** 72 modelos no conteúdo padrão → 0 quebras evitáveis (excesso >12px) e 0 estouros; estresse@Máximo 72 modelos → pior “excesso” 5–8px (só a folga de segurança; editorial@Máximo passou de 17 para 14 páginas com 3 itens onde cabe); estouro de área útil em 72 modelos × (padrão + estresse Amplo/Maior/Máximo) = 0; caixa alta (`caps@Máximo`) nos 28 modelos `bold` = 0.
- **Testes novos/atualizados:** `tests/templates/catalog-fit.test.ts` (estimativa dentro de +0..+8px de alturas reais medidas; planos editorial/apetite sem quebra extra), `e2e/catalog-fit.spec.ts` (72 modelos padrão + 18 famílias estresse@Máximo contra quebra evitável), `planner.test.ts` e `render-model.test.ts` ajustados ao novo aproveitamento de página; `layout.spec.ts` com teto de herói e fixture de estresse/caps.

### Evidências desta rodada

| Verificação | Resultado |
| --- | --- |
| `npm run verify` (lint + typecheck + unitários) | ✅ 22 arquivos, **140 testes** |
| `npm run test:db` | ✅ 3 arquivos, **19 testes** |
| `npm run build` | ✅ compilado sem erros |
| `npx playwright test e2e/layout.spec.ts e2e/catalog-fit.spec.ts` | ✅ **11 passando** (matriz completa dos 72 modelos) |
| `npx playwright test e2e/action-grid.spec.ts` | ✅ **2 passando** (5 modelos × 3 presets; seletor) |
| `npx playwright test` (suíte completa) | ✅ **55 passando + 1 pulado** (visual opcional). Na rodada completa, 54 passaram + 1 pulado + 1 falha só de expectativa antiga em `new-models-dense` (Cuidado agora tem herói com teto e respiro intencional de 397px no curto@Máximo); expectativa atualizada para `heroCapped` e spec revalidado **2/2** |
| QA visual / galeria | ✅ `npm run qa:visual` (36 lâminas) revisado; `gallery:generate` atualizou 24 miniaturas (6 famílias alteradas); 48 antigas restauradas de HEAD; `docs/screenshots` recapturadas (26 PNGs) e PDFs de exemplo atualizados |
| Build de produção | ✅ `npm run build` compilado sem erros |

---

## 20. Ajuste pós-P4 — mini-builder em celular e 2 colunas explícitas (23/12/2026)

**Estado:** implementado e validado localmente.

### O que mudou

- **Mini-builder da landing:** `src/components/site/hero-live-builder.tsx` deixou de mostrar 3 capas inclinadas/sobrepostas (que cortavam conteúdo) e passou a exibir **um único cartão ao vivo dentro de um mockup de smartphone** em CSS (`data-phone-mockup` / `data-phone-screen`), com tela 9:16 contida, sem rotação e sem overflow em desktop/celular. Contratos `data-hero-card="main"`, `data-family`, abas `data-niche` e CTA preservados.
- **Seletor “Colunas dos botões”:** em `src/templates/shared/action-grid.ts`, `actionColumns: 2` explícito virou autoritativo (`forcedTwo`): nunca cai para 1 coluna; o rótulo encolhe até 10% (`labelScale`, piso 0,9 via `--action-label-scale`) e, se ainda não couber, ocupa até 2 linhas (`wrapQuickIndexes` + `tp-clamp-2`). `actionColumns: 1` força 1 coluna; `null` mantém o padrão automático do modelo (que ainda empilha quando necessário). O modo `packed` não sobrescreve a escolha explícita (`:not([data-action-two="true"])`). Clicar “2 colunas” quando o valor era `null` deixou de ser no-op; texto de ajuda atualizado.
- **Templates/CSS:** 5 famílias de grade (`apetite`, `pulso`, `cuidado`, `atelie`, `rota-movel`) aplicam a escala/quebra; `families.css`, `new-families.css` e `density.css` atualizados (altura automática no Apetite quando há 2 linhas).
- **Banco local:** migração pendente `20261223000001_segments_expand.sql` aplicada via `npx supabase migration up`.

### Evidências

| Verificação | Resultado |
| --- | --- |
| `npm run verify` (lint + typecheck + Vitest) | ✅ 22 arquivos, **143 testes** |
| `npx playwright test e2e/action-grid.spec.ts` | ✅ **4 passando** (inclui editor: “2 colunas” muda a grade de verdade com “Agendar no WhatsApp”@Máximo; amostras dos 5 modelos com `columns=2` em padrão e `stress@Máximo` sem corte/overflow) |
| `npx playwright test e2e/landing.spec.ts` | ✅ **6 passando** (inclui mockup de celular visível, cartão contido e sem `data-hero-card="back"`) |
| Auditoria DOM extra | ✅ 10 modelos de grade × 4 fixtures com `columns=2`: 2 colunas, rótulos ≤ 2 linhas, sem corte/overflow |

---

## 21. Acabamento das novas identidades na página web e correção de fontes (23/12/2026)

**Estado:** implementado e validado localmente.

### Diagnóstico
- O herói da página web só tinha regras para as 12 identidades antigas. As 6 novas (`pulse`, `collage`, `crest`, `garden`, `stamp`, `hazard`) caíam no hero genérico de 420 px sem mídia dimensionada: a imagem ficava na proporção natural (~260 px), deixando um vão de ~160 px, sem moldura/decoração, e os `modelTexts`/fallbacks não eram renderizados.
- A regra `.wc--cat-bold .wc-name` (variante de catálogo `bold`) sobrescrevia o título da capa com a fonte do corpo, peso 800 e caixa alta; afetava Pulso Neon/Chrom/Menta, Cristal, Rota, Técnico, Urbano e Rota Móvel. O `Baloo 2` sem aspas também caía para Manrope em Apetite/Bairro.

### O que mudou
- `src/features/web-card/web-card.tsx`: hero e identidade das 6 identidades novas com marca/emblema, selo/kicker/registro/etiqueta/frase/destaque, fallbacks (botânico etc.) e **variáveis de fonte com aspas apenas na web** (`quoteFontFamily`).
- `src/templates/web/web-card.css`: blocos `.wc-hero--pulse`, `--collage`, `--crest`, `--garden`, `--stamp` e `--hazard` + classes de apoio (`wc-model*`, `wc-pulseLine`, `wc-crest`, `wc-tape`, etc.) e remoção de `.wc--cat-bold .wc-name` (com regra explícita para Rota). O PDF não foi alterado.
- `e2e/web-decoration.spec.ts` (novo): cobre os 6 modelos novos (mídia preenchendo o herói, moldura, microtextos, sem overflow) e a fonte/peso da capa nas 72 combinações.

### Evidências
| Verificação | Resultado |
| --- | --- |
| `npm run verify` (lint + typecheck + Vitest) | ✅ 22 arquivos, **143 testes** |
| `npx playwright test e2e/web-decoration.spec.ts` | ✅ **2 passando** |
| `npx playwright test e2e/web-layout.spec.ts` | ✅ **3 passando** (matriz 72 + estresse + interação) |
| `npx playwright test e2e/web-card.spec.ts` | ✅ **1 passando** |
| QA visual | ✅ 6 amostras revisadas em 390 px e desktop (sem overflow); Apetite/Brasa publicado passou a usar Baloo 2 na web |
