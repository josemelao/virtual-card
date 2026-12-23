# Cartão do Bairro

Ferramenta web que permite a um lojista criar uma conta gratuita, montar um cartão digital com **72 modelos** (18 famílias visuais), personalizar contatos, catálogo com preços, **publicar uma página web pública** para abrir direto no celular e também baixar um **PDF vertical 9:16 com botões e sumário clicáveis** para compartilhar no WhatsApp.

> **Nome provisório.** O produto foi pensado para ser o brinde da futura vitrine do bairro. Marca, nome e contato ficam centralizados em `src/config/brand.ts` e nas páginas legais.

> **Histórico de decisões e plano em andamento:** veja [`planejamento.md`](./planejamento.md) e a pasta versionada [`docs/historico/`](./docs/historico/README.md) (linha do tempo, progresso, decisões, handoffs, planos e mockups aprovados). Para configurar banco local/hospedado, Auth, Storage, SMTP e deploy, siga a seção 3 abaixo.
>
> **Antes de criar ou alterar família/modelo/acabamento/layout:** siga o guia canônico [`docs/guia-criacao-modelos.md`](./docs/guia-criacao-modelos.md) (escopo, não escopo, receita passo a passo, definition of done e armadilhas). Agentes também têm a skill `.opencode/skills/criar-modelo/SKILL.md`.

---

## 1. O que já está implementado

- **Site público:** nova identidade “gráfica de bairro” (papel, tinta, vermelhão, selo/carimbo, tipografia Manrope + Fraunces, sombras de impressão), landing editorial com **mini-builder ao vivo** (digite o nome e troque o nicho), vitrine por nicho com capas reais, FAQ animado, reveals leves, CTA final em bloco-carimbo, página pública **`/modelos`** com os 72 modelos, filtros por nicho, busca, preview com acabamentos e pré-seleção no wizard, Termos de Uso, Política de Privacidade, `sitemap.xml`, `robots.txt` e página 404.
- **Movimento e feedback:** sistema de movimento com tokens/keyframes próprios (diálogo, popover, abas, prévia paginada, autosave no celular, FAQ, reveal, barra de progresso de rota), skeletons de carregamento (`loading.tsx`) e error boundaries; `prefers-reduced-motion` desliga tudo; auditoria automática de contraste AA na landing.
- **Contas:** cadastro com e-mail/senha (confirmação de e-mail quando ativada), login, logout, recuperação e redefinição de senha, login com Google (ativável por variável de ambiente), atualização de nome e exclusão definitiva da conta com limpeza de imagens.
- **Painel “Meus cartões”:** miniaturas reais das capas, editar, baixar PDF, duplicar, excluir com confirmação; selo com o link `/c/<slug>` e botão de copiar para cartões publicados; estado vazio ilustrado; estado de sucesso após redefinir a senha.
- **Galeria de modelos:** escolha do ramo (**Beleza e estética, Serviços do bairro, Alimentação, Serviços digitais & criadores, Autônomos & a domicílio, Outro ramo**) e **18 famílias de layout** (cada uma com 4 acabamentos escolhidos no modal de prévia, em vez de 72 cartões repetidos); sugestões por ramo e criação do cartão. A página pública `/modelos` abre o wizard com o modelo pré-selecionado (`?modelo=familia:acabamento`).
- **Editor guiado:**
  - **Modelo:** acabamentos exibidos como paletas (o nome selecionado aparece no cabeçalho, sem texto cortado) e troca de família/acabamento sem perder conteúdo; lista de famílias em 2 colunas com descrições legíveis.
  - **Identidade (seção compacta):** nome, categoria, descrição (120 caracteres exibidos inteiros), **frase de assinatura** opcional (padrão do Apetite/Delicado/Café/Ateliê, editável ou ocultável), **Textos do modelo** (seção exclusiva das novas famílias: selos, kicker, etiqueta, registro profissional e destaque — editáveis, ocultáveis ao apagar e com “Restaurar padrão”, persistidos no conteúdo), **Tamanho dos textos** (**Amplo** padrão / **Maior** / **Máximo**), cartões compactos com modal de seleção para **logo** (envio) e **foto de capa** (upload ou **banco de fotos gratuitas** em modal com grade, filtro por tema e 26 fotos livres do Unsplash — capa e itens); **Ajustar foto de capa inline** na própria aba Identidade, com arrasto/setas para o ponto focal + controle de zoom, refletido ao vivo no PDF/página web e com preview compacto do cartão no celular; o modal de foto fecha ao escolher e o ajuste aparece em seguida. Logo em quadro fixo usa recorte central (`object-fit: cover`, sem padding interno) para preencher o quadro; monograma automático quando não há logo. As dicas de cada campo ficam em tooltips/popovers acessíveis (clique, teclado, Esc e clique fora).
  - **Botões:** 7 tipos (WhatsApp, ligar, Instagram, localização, site, e-mail e link livre), **vários links livres** (até 5, contando no limite total de 5 botões ativos), ligar/desligar, reordenar, rótulos editáveis e validação de cada valor. No Apetite, escolha entre **1 ou 2 colunas** (em 2 colunas, quantidade ímpar faz o último botão ocupar a linha inteira). Cartão novo começa **só com WhatsApp ligado** — botões desligados não bloqueiam o PDF.
  - **Catálogo:** até 6 categorias e 40 itens, preço em reais, descrição de até 160 caracteres exibida inteira (sem corte, até 10 linhas conforme o preset), foto opcional com banco gratuito (no catálogo do PDF/prévia a foto tem 160×160 px e texto, preço e botão ficam alinhados ao topo), **preço e botão “Pedir/Agendar” na coluna direita** com a descrição à esquerda, reordenação e exclusão. Categorias e itens ficam **recolhidos por padrão** (colapso animado); item novo/duplicado abre expandido e há botão **Duplicar** ao lado da lixeira em categorias e itens.
  - **Informações:** horário, endereço com **Ver no mapa** (prévia embutida do Google Maps e link para abrir no mapa) e observações; a aba fica antes de Botões.
  - **Prévia ao vivo** paginada com **zoom** (− / Ajustar / +), painel e palco em proporção equilibrada (~50/50) em telas ≥1024 px, prévia em tela cheia com botão “Prévia” rotulado em celular/tablet e **salvamento automático** com indicador de status. A pílula verde das abas desliza até a aba clicada.
- **Download de PDF:** validação antes de gerar, diálogo de pendências que leva ao campo certo, PDF real 810×1440 pt (9:16), fontes incorporadas, imagens otimizadas, links `https://`, `tel:`, `mailto:` e âncoras internas (capa → sumário/catálogo; sumário → categoria). Presets de legibilidade **Amplo (padrão) / Maior / Máximo** aumentam descrição, informações, rótulos e catálogo; o catálogo tem **altura automática conforme o conteúdo real de cada item** (estimativa por item no planejador, considerando nome/descrição, foto, preço, variante visual, preset, fonte do acabamento, caixa do texto e verbo do botão; coluna lateral dimensionada pelo preço/CTA reais até 260px), sem cartões altos com pouco texto, e até 24 páginas, priorizando texto grande e sem cortes no celular. As **capas são fluidas nas 18 famílias**: a área do herói cresce até um teto para absorver a sobra e identidade/ações descem juntas, sem vão no meio (no conteúdo máximo o herói volta ao tamanho mínimo); o Apetite passou a usar a foto em fluxo flexível. A **foto de capa fica contida no quadro** em todos os 12 wrappers (inclusive no Técnico, com zoom) e **logos em quadros fixos preenchem o quadro** (`object-fit: cover`, sem padding interno). Os **pills de categoria** de Apetite, Delicado, Bairro e Confiança recuperaram padding/margem próprios (o reset global de `<p>` zerava), o **título do Urbano** ganhou folga extra em relação à sombra do herói e o **espaço entre preço e botão** no catálogo passou a 12px. A paleta ganhou `--accent-text` calculado para manter contraste ≥3:1 em textos grandes/ícones e ≥4,5:1 em textos/botões nos 72 acabamentos.
- **Página web pública `/c/<slug>`** (sem login, feita para o celular): mesma identidade visual do modelo (paleta, fontes e 12 identidades por família), **organizada em páginas responsivas** com paginação própria (desacoplada do PDF): **Capa → Sumário (somente com 2+ categorias) → uma página por categoria** com todos os itens (categorias longas rolam dentro da própria página, sem continuações artificiais). Navegação por Anterior/Próxima, **transição direcional slide+fade (~280 ms)**, indicador de progresso e pontos animados, **setas ←/→ do teclado**, swipe, rolagem ao topo e respeito a `prefers-reduced-motion`, sem mudar a URL. Na capa: botões nativos de WhatsApp/telefone/Instagram/Google Maps/site/e-mail/links livres e informações. No catálogo: chips por categoria, âncoras reais, descrição completa e preço/botão visível apenas “Pedir” ou “Agendar” (o `aria-label` mantém “pelo WhatsApp”; à direita em telas com espaço; no celular o botão fica abaixo da descrição para preservar a leitura). Inclui imagem Open Graph 1200×630 gerada no servidor para a prévia no WhatsApp, página 404 amigável para links inexistentes/despublicados e metadados canônicos.
- **Publicação por snapshot manual:** o botão “Publicar” no editor abre o diálogo de compartilhar com sugestão automática de endereço (slug), verificação de disponibilidade em tempo real, publicação, cópia do link, abertura da página, compartilhamento no WhatsApp, atualização da página publicada e despublicação. Editar o rascunho **não** altera a página no ar; é preciso tocar em “Atualizar página publicada”.
- **Páginas do cartão:** 18 famílias visuais distintas com 4 acabamentos cada (72 modelos): as 12 originais intactas + **Pulso** (digital/criadores), **Estúdio** (portfólio/criativos), **Assinatura** (consultoria/autoridade), **Cuidado** (saúde/bem-estar), **Ateliê** (feito à mão/encomendas) e **Rota Móvel** (atendimento em domicílio/autônomos). Cada uma tem capa própria, sumário clicável e catálogo paginado automaticamente, com fallbacks gráficos quando não há foto/logo, adaptação de densidade/escala para imagens + 5 botões + preset Máximo e microtextos editáveis.
- **Infraestrutura local completa:** Supabase local (Auth, Postgres com RLS, Storage privado), migrações, testes de RLS, geração de miniaturas e testes de PDF.

---

## 2. Stack

| Camada | Tecnologia |
| --- | --- |
| Aplicação | Next.js 16 (App Router), React 19, TypeScript strict, Tailwind CSS v4 |
| Contas, banco e imagens | Supabase (Auth, Postgres com RLS, Storage privado) |
| PDF | Rota de impressão interna tokenizada + Chromium via `playwright-core` (local) ou `@sparticuz/chromium` (serverless) |
| Imagens | `sharp` (validação, orientação, redimensionamento e WebP) |
| Validação | `zod` |
| Testes | Vitest + Testing Library, testes de RLS no Supabase local, Playwright E2E, `pdfjs-dist` para inspecionar PDFs |
| Fontes | 13 famílias OFL auto-hospedadas em `public/fonts` |

---

## 3. Configuração completa (ambiente, banco, Auth, Storage e e-mail)

### 3.1 Pré-requisitos

- **Node.js 22 ou superior** (desenvolvido com Node 24) e npm.
- **Docker Desktop** em execução (Supabase local). No Windows, o Docker Desktop precisa estar aberto antes do `npx supabase start`.
- **Microsoft Edge ou Google Chrome** instalado (o Chromium local usa `playwright-core` com o canal definido em `PDF_BROWSER_CHANNEL`, padrão `msedge`).
- **Git** (para clonar o repositório) e, se for usar o Supabase hospedado, uma conta no Supabase (o login da CLI é feito com `npx supabase login`).
- Portas livres: `3000` (app), `54321–54324` e `54322` (Supabase local: API/DB/Studio/Mailpit).

### 3.2 Instalar dependências e criar o `.env.local`

```powershell
# Clone o repositório (ou use a pasta já existente)
git clone https://github.com/josemelao/virtual-card.git
cd virtual-card

# Dependências
npm install

# Opcional: as fontes já estão versionadas em public/fonts; recria a partir dos pacotes @fontsource
npm run fonts:setup

# Variáveis de ambiente
Copy-Item .env.example .env.local
```

> **Nunca comite `.env.local`** — ele está no `.gitignore` e contém segredos (service role key e `PDF_RENDER_SECRET`).

Variáveis do `.env.local`:

| Variável | Obrigatória | Como obter / para que serve |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | sim | URL pública do site sem barra final. Local: `http://localhost:3000`. Produção: `https://seudominio.com.br` (usada em links canônicos/OG, links de compartilhar e retornos do Auth). |
| `NEXT_PUBLIC_SUPABASE_URL` | sim | Local: `http://127.0.0.1:54321`. Hospedado: `https://<project-ref>.supabase.co`. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | sim | Local: valor `ANON_KEY` de `npx supabase status -o env`. Hospedado: Project Settings → API → anon/public key. |
| `SUPABASE_SERVICE_ROLE_KEY` | sim | Local: valor `SERVICE_ROLE_KEY` de `npx supabase status -o env`. Hospedado: Project Settings → API → service_role key. **Somente no servidor** (ações, rotas e scripts); nunca use no navegador. |
| `PDF_RENDER_SECRET` | sim | Segredo para assinar os tokens de curta duração da rota interna de impressão do PDF. Gere com `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` (mínimo 16 caracteres; em produção use um valor aleatório próprio). |
| `PDF_BROWSER_CHANNEL` | não | Navegador local usado para gerar PDF em desenvolvimento: `msedge` (padrão) ou `chrome`. Na Vercel/Lambda o código usa `@sparticuz/chromium` automaticamente. |
| `ENABLE_SAMPLE_RENDER` | não | `1` libera `/render-sample/...` e `/web-sample/...` em produção (útil para rodar Playwright contra `next start` e capturas locais). Em produção real, deixe vazio/`0`. Em desenvolvimento as amostras já ficam disponíveis. |
| `NEXT_PUBLIC_AUTH_GOOGLE_ENABLED` | não | `true` para exibir o botão de login com Google (exige configurar o provedor no Supabase; ver 3.4). |
| `MAILPIT_URL` | não | URL do Mailpit local (`http://127.0.0.1:54324`) usada apenas pelo teste E2E de recuperação de senha. |

### 3.3 Banco local com Supabase (Docker)

1. Abra o **Docker Desktop** e aguarde o engine iniciar.
2. Na raiz do projeto, inicie e inicialize o banco local:

```powershell
npx supabase start
npx supabase db reset
```

- O `start` baixa as imagens do Supabase na primeira execução e sobe Postgres, Auth, Storage, Studio, API e Mailpit.
- O `db reset` recria o banco local e aplica **todas as migrações** em `supabase/migrations/`:
  - `20261217000001_init.sql`: tabelas `public.profiles` e `public.cards`, triggers de perfil automático e limite de 20 cartões por conta, RLS por dono em `profiles`/`cards`, bucket privado **`card-assets`** (WebP, até 5 MB) e políticas de Storage por pasta `${auth.uid()}/...`.
  - `20261218000001_card_publications.sql`: tabela `public.card_publications` (snapshot da página pública), índice único de `slug` sem diferenciar maiúsculas, RLS por dono, trigger de `updated_at` e coerência de `user_id` com o dono do cartão.
- **Bucket de imagens:** criado pelas migrações como privado (`public = false`). Não é necessário criar bucket manualmente; as URLs de exibição são assinadas no servidor (1 h) e os uploads passam por `/api/uploads` (reencodados para WebP com `sharp`).
- **Auth local:** `supabase/config.jsonc` já configura `site_url`/URLs de redirecionamento locais (`http://localhost:3000/**`, `http://127.0.0.1:3000/**`) e **confirmação de e-mail desligada**, então o cadastro entra direto no painel. O Mailpit captura e-mails de recuperação de senha em http://127.0.0.1:54324.
- **Chaves locais:** rode `npx supabase status -o env` e copie para `.env.local`:
  - `ANON_KEY` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - `SERVICE_ROLE_KEY` → `SUPABASE_SERVICE_ROLE_KEY`
  - `API_URL` (`http://127.0.0.1:54321`) → `NEXT_PUBLIC_SUPABASE_URL`
- Comandos úteis: `npx supabase status` (estado/portas), `npx supabase stop` (para os contêineres; os dados locais persistem no volume Docker), `npx supabase db diff` (ver diferenças), `npx supabase migration new <nome>` (criar nova migração), `npx supabase db reset` (limpa e reaplica tudo).

### 3.4 Banco, Auth e Storage no Supabase hospedado (produção)

1. Crie um projeto em https://supabase.com (região recomendada `sa-east-1` / São Paulo) e guarde a senha do banco.
2. Autentique a CLI e vincule o projeto local ao projeto hospedado:

```powershell
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push
```

O `db push` aplica as mesmas migrações de `supabase/migrations/` no banco hospedado: tabelas, RLS, triggers, bucket privado `card-assets` e políticas de Storage. Alternativa: copiar/executar os arquivos SQL no **SQL Editor** do painel, na ordem dos nomes. Depois confira em **Storage** se o bucket `card-assets` existe como privado (limite 5 MB, MIME `image/webp`) e em **Database → Policies** se as políticas de `profiles`, `cards`, `card_publications` e `storage.objects` estão ativas.

3. Em **Project Settings → API**, copie para o `.env.local`/variáveis do deploy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon/public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role key** → `SUPABASE_SERVICE_ROLE_KEY` (apenas servidor; nunca prefixar com `NEXT_PUBLIC_`)
4. Em **Authentication → URL Configuration**:
   - **Site URL:** `https://seudominio.com.br`
   - **Redirect URLs:** adicione `https://seudominio.com.br/**` (e `http://localhost:3000/**` se for testar apontando para o Supabase hospedado). O app envia retornos para `${origin}/auth/confirm?next=/cartoes` (cadastro), `${origin}/auth/confirm?next=/redefinir-senha` (recuperação) e `${origin}/auth/callback?next=...` (Google).
   - Confira em **Authentication → Providers → Email** se “Confirm email” está ligado/desligado conforme sua preferência; com confirmação ligada, os links do e-mail passam por `/auth/confirm`.
5. **SMTP próprio (recomendado em produção):** em **Project Settings → Authentication → SMTP Settings** configure host, porta, usuário/senha e remetente (Resend, Brevo, SES etc.) com domínio verificado, para que confirmação de conta e recuperação de senha não dependam do SMTP limitado do Supabase. Os templates de e-mail padrão do Supabase funcionam com o `redirectTo` enviado pelo app (`/auth/confirm`); ajuste os textos se quiser.
6. **Login com Google (opcional):**
   - No Google Cloud Console crie um OAuth Client ID (Web) com **Authorized redirect URI** `https://<project-ref>.supabase.co/auth/v1/callback`.
   - No Supabase, em **Authentication → Providers → Google**, ative e cole Client ID/Secret.
   - No `.env.local`/deploy, defina `NEXT_PUBLIC_AUTH_GOOGLE_ENABLED=true`.
7. **Variáveis no deploy (Vercel ou equivalente):** configure `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `PDF_RENDER_SECRET` e (se quiser usar Google) `NEXT_PUBLIC_AUTH_GOOGLE_ENABLED=true`. Deixe `ENABLE_SAMPLE_RENDER` vazio. Na Vercel o PDF usa `@sparticuz/chromium`; valide um download de PDF logo após o primeiro deploy (ver seção 7 do README para limitações/plano B de contêiner).

> **Segurança:** RLS está ativa em todas as tabelas; a `SUPABASE_SERVICE_ROLE_KEY` ignora RLS e só pode ser usada em código de servidor (`src/lib/supabase/admin.ts`, Server Actions, rotas e scripts). Nunca a exponha em `NEXT_PUBLIC_*` nem no navegador.

### 3.5 Rodar a aplicação

```powershell
# Desenvolvimento (amostras /render-sample e /web-sample já liberadas)
npm run dev
```

Abra **http://localhost:3000**.

Produção local (mesmo build usado na verificação):

```powershell
npm run build
$env:ENABLE_SAMPLE_RENDER='1'   # opcional: só se quiser testar /render-sample e /web-sample localmente em produção
npm run start
```

Sem `ENABLE_SAMPLE_RENDER=1`, as rotas de amostra respondem 404 em produção; a página pública real `/c/<slug>` e todo o app continuam funcionando normalmente.

### 3.6 Serviços locais e rotas úteis

| Serviço | Endereço |
| --- | --- |
| Aplicação | http://localhost:3000 |
| API do Supabase | http://127.0.0.1:54321 |
| Studio do Supabase | http://127.0.0.1:54323 |
| Mailpit (e-mails de teste) | http://127.0.0.1:54324 |
| Amostra de modelo (dev) | http://localhost:3000/render-sample/editorial/marfim |
| Amostra em estresse | http://localhost:3000/render-sample/editorial/marfim?fixture=stress |
| Amostra com preset | http://localhost:3000/render-sample/editorial/marfim?fixture=stress&scale=maximo (`amplo`/`maior`/`maximo`) |
| Amostra da página web (dev) | http://localhost:3000/web-sample/editorial/marfim |
| Amostra web em estresse | http://localhost:3000/web-sample/editorial/marfim?fixture=stress |

As rotas `/render-sample/...` e `/web-sample/...` só ficam disponíveis em desenvolvimento ou com `ENABLE_SAMPLE_RENDER=1`. Em produção real mantenha essa variável desligada; um cartão publicado de verdade fica em `/c/<slug>`.

### 3.7 Problemas comuns

- **`fetch failed` / `AuthRetryableFetchError` nos testes ou login:** o Supabase local não está saudável. Confira o Docker Desktop, rode `npx supabase start` (ou `npx supabase status`) e tente de novo; em `npm run test:db` e na suíte E2E o Supabase local precisa estar de pé com as chaves do `.env.local` batendo com `npx supabase status -o env`.
- **`Cannot connect to the Docker daemon`:** abra o Docker Desktop e aguarde o engine; depois repita `npx supabase start`.
- **Porta 3000/54321 ocupada:** encerre o processo anterior (`npx supabase stop` para os contêineres; `Get-NetTCPConnection -LocalPort 3000` no PowerShell para achar o PID) ou ajuste portas em `supabase/config.jsonc` (e atualize `NEXT_PUBLIC_SUPABASE_URL`/`config` do Auth).
- **PDF não gera:** instale Microsoft Edge ou Google Chrome ou ajuste `PDF_BROWSER_CHANNEL` (`msedge` ou `chrome`). Em produção, a mensagem de erro orienta sobre o Chromium serverless.
- **Samples 404 em `next start`:** suba com `$env:ENABLE_SAMPLE_RENDER='1'` (ou coloque no `.env.local` só para testes locais).
- **E2E/Playwright:** a configuração usa o canal `msedge` e sobe/reutiliza o servidor em `http://localhost:3000`; para rodar contra produção, deixe `npm start` rodando na porta 3000 (com `ENABLE_SAMPLE_RENDER=1` se for rodar as matrizes de amostra).
- **E-mails de recuperação:** no local abra o Mailpit em http://127.0.0.1:54324; no hospedado, configure SMTP (3.4).

---

## 4. Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` / `npm run start` | Build e servidor de produção local |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript sem emitir |
| `npm test` | Testes unitários e de componentes (Vitest) |
| `npm run test:db` | Testes de RLS, limites, Storage, posse de imagens e publicações (snapshot, slug único, RLS) contra o Supabase local (requer `npx supabase start`) |
| `npm run test:e2e` | Playwright: páginas públicas, jornada completa, recuperação de senha, matriz de layout e de PDF dos 72 modelos, fluxo de publicar/atualizar/despublicar e matriz da página web |
| `npm run test:e2e:visual` | Captura telas em `test-results/screens` (defina `CAPTURE_UI=1`) |
| `npm run gallery:generate` | Regera as 72 miniaturas em `public/gallery` (requer servidor local rodando) |
| `npm run pdf:smoke -- editorial marfim beauty` | Gera um PDF real via Supabase local e imprime caminho/tamanho/tempo |
| `npm run verify` | lint + typecheck + testes unitários |
| `npm run verify:full` | `verify` + testes de banco + E2E |

Para o teste visual:

```powershell
$env:CAPTURE_UI='1'; npx playwright test e2e/visual.spec.ts; $env:CAPTURE_UI=$null
```

---

## 5. Como testar (guia prático)

### Testes automatizados

- **Unitários (140, em 22 arquivos):** inclui **densidade de capa** (`normal/compact/packed`, escala efetiva com piso 1×), **textos do modelo** (`modelTexts` tri-state), **regra da grade de ações** (`action-grid`, pares/ímpar/catálogo/fallback por largura/packed) e **métricas reais do catálogo** (`catalog-fit`: larguras/kerning das fontes, estimativa dentro de +0..+8px de alturas reais e planos sem quebra extra), além de links e mensagens (`wa.me`, telefone, Instagram, URL segura, e-mail, mapa), interpretação e formatação de preço em reais, nome de arquivo, regras de exportação, esquema, reparo de conteúdo salvo (incluindo migração dos presets antigos de texto para **Amplo**), processamento de imagens (incluindo SVG disfarçado e arquivo corrompido), **estimativa de altura do item do catálogo** (por texto, foto, preço, variante, preset, fonte/peso, caixa, largura da coluna lateral e verbo) e planejador de paginação (altura real por item, sem altura fixa, teto de 24 páginas), modelo de renderização, catálogo puro × registro, fixtures de estresse com **todos os campos no limite do esquema** + **conteúdo curto no Máximo**, sanitização de redirecionamento e tradução de erros de autenticação; **slugs** (normalização, sugestão, validação, reservados e sufixo), **snapshot de publicação** (serialização e detecção de alterações pendentes), **registro de acabamentos** (18 `decoration` únicas), **contraste WCAG** dos 72 acabamentos (texto ≥4,5:1; botões/destaques ≥3:1, incluindo `--accent-text`), **modelo da página web desacoplado do PDF** (capa → sumário com 2+ categorias → uma página por categoria, âncoras, entradas do índice, CTA e links de WhatsApp), **novos campos de personalização** (frase de assinatura, preset de texto, foco/zoom da capa, colunas de botões, vários links livres com ids próprios, limites do catálogo) e **banco de imagens gratuitas** (26 fotos, arquivos existem, temas e usos permitidos).
- **Banco (19, em 3 arquivos):** dois usuários reais no Supabase local provam que ninguém lê/edita/exclui cartão alheio, que não é possível inserir em nome de outro, que o 21º cartão é bloqueado, que o bucket é privado (envio, listagem e URL assinada entre usuários), que excluir o cartão original não apaga imagens ainda usadas por uma cópia (e excluir a última cópia apaga) e que o cartão não aceita referências de imagem fora da própria pasta. A suíte de **publicações** cobre: dono lê/grava apenas a própria publicação (RLS), slug único global (inclusive entre donos), formato/limites do slug, snapshot preservado, exclusão em cascata com cartão/usuário e trigger de `user_id`.
- **E2E (55 + 1 opcional):**
  - `public.spec.ts` (6): landing (nova identidade, vitrine, link para `/modelos`), FAQ animado por teclado, termos/privacidade, redirecionamento de área logada, login inválido, 404 de amostra.
  - `landing.spec.ts` (5): seções/vitrine/FAQ, mini-builder ao vivo (nome + nicho), abas da vitrine, CTA “Ver os 72 modelos” → `/modelos`, mobile sem overflow com menu acessível.
  - `models-gallery.spec.ts` (3): `/modelos` com 72 modelos, filtros/busca, preview e troca de acabamento, CTA de visitante, pré-seleção no wizard para logado (cria cartão com família/acabamento certos) e CTA logado.
  - `model-texts.spec.ts` (2): textos do modelo no Pulso (padrão → customizado → oculto persistido → restaurado → preservado ao trocar de família → presente no PDF real) e no Cuidado (registro profissional nasce vazio, sem “CRP” falso, e aparece ao preencher).
  - `new-models-dense.spec.ts` (2): os 24 modelos novos em `stress@Máximo` (foto + logo + 5 botões + catálogo, 6 ações, `data-density="packed"`, sem estouro/corte) e `short@Máximo` (5 ações, sem vão >64px — ou até 480px quando o herói está no teto, como no Cuidado).
  - `editor-fixes.spec.ts` (3): placeholder não confundido com valor, foco/erro inline ao ativar botão vazio, faixa de status, aviso na prévia, catálogo apontando o WhatsApp vazio (com foco no campo), diálogo de pendências nomeando o botão, animação de altura do colapso de categoria/item e regressão do colapso no primeiro mount (recarregar com catálogo salvo mantém o item realmente recolhido e clicável ao expandir; novo grupo aceita clique direto).
  - `action-grid.spec.ts` (2): 5 modelos de 2 colunas (Apetite, Pulso, Cuidado, Ateliê, Rota Móvel) × 3 presets × fixtures padrão/curto/estresse/1 coluna — toda linha da grade 100% preenchida (sem buraco), rótulos sempre em 1 linha e fallback para 1 coluna; e o seletor “Colunas dos botões” aparece só nos 5 modelos de grade (some no Editorial).
  - `catalog-fit.spec.ts` (2): 72 modelos no conteúdo padrão e as 18 famílias em `stress@Máximo` — o primeiro item da página seguinte não cabe com folga (>12px) no vão da página anterior (quebra só quando o próximo bloco realmente não cabe).
  - `motion.spec.ts` (3): diálogo/overlay animados e reduced motion, feedback no editor (abas/prévia/autosave mobile), barra de progresso de rota.
  - `a11y-contrast.spec.ts` (2): auditoria automática de contraste AA de todos os textos visíveis da landing e rótulos essenciais ≥12px.
  - `journey.spec.ts` (5): cadastro → galeria (18 famílias, acabamentos em paleta) → criação → edição com autosave → recarregar página → validação bloqueando o PDF (só WhatsApp ligado por padrão) → correção → download real de PDF de 1 página → catálogo com 2 categorias e preço → PDF de 2 páginas com links internos e de item → painel (tile “Criar outro cartão” do tamanho do preview, duplicar/excluir) → conta (pedir link de senha, atualizar nome e excluir conta).
  - `password-reset.spec.ts` (2): pedido de link, leitura do e-mail no Mailpit, definição de nova senha e login com a nova senha; link inválido/expirado.
  - `upload.spec.ts` (1): upload real de logo larga (600×200, reencodada para WebP e quadrada no quadro com `cover` sem padding) e capa pelo editor (modal fecha e abre o ajuste inline), recusa de SVG disfarçado de PNG, persistência após recarregar e remoção da capa.
  - `limits.spec.ts` (1): com 20 cartões salvos, a criação do 21º mostra o erro dentro do modal da galeria, destrava os controles e permite fechar normalmente.
  - `layout.spec.ts` (9): (1) **conteúdo curto no preset Máximo** (descrição curta, informações curtas, 5 botões com catálogo e catálogo enxuto) nos 72 modelos, sem vão >64px entre herói/identidade/ações (modelos com teto de herói — Apetite, Confiança e Cuidado — podem ter respiro de até 480px abaixo da identidade quando o herói está no teto), rodapé dentro da margem, cartões do catálogo ≤220px e espaço preço→botão ≥12px; (2) os 72 modelos com amostra padrão **e** com conteúdo de estresse (todos os campos no limite do esquema: nome 40, categoria 28, descrição 120, assinatura 40, horário 80, endereço 120, observações 100, 5 botões de rótulo 24, título do catálogo 24, 6 categorias de nome 24, 40 itens com nome 48, descrição 160 e preço máximo) nos três presets (**Amplo, Maior e Máximo**), sem estouro de página/área útil, sem texto cortado por clamp e com rodapé respeitando a margem inferior; teto de 24 páginas e 40 itens por cartão; (3) **foto de capa com zoom** (`?crop=1`) contida em um quadro com `overflow: hidden` antes da página nos 72 modelos (e, no Técnico, cantos decorativos preservados com o clipping só na foto); (4) **logo** (`?logo=1`) preenchendo os quadros quadrados com `object-fit: cover`, sem padding interno e sem distorção nos 72 modelos; (5) **texto largo em caixa alta** (`?fixture=caps&scale=maximo`: 4 categorias × 6 = 24 itens com nome 48, descrição 160 em maiúsculas, preço máximo e foto) sem corte nem subestimativa de altura/estouro da área útil nos 72 modelos; (6) **cartão mínimo** (`?fixture=minimal&scale=maximo`: só WhatsApp, sem informações/catálogo) com herói limitado ao teto (≤1160px) e rodapé na base em 72 modelos; (7) **Apetite em 1 coluna** (`?columns=1&fixture=short&scale=maximo`) sem o antigo padding de 600px, com herói no teto e vão ≤480px, e rodapé na margem; (8) **pills de categoria e título do Urbano**: nos 72 modelos, pills de Apetite/Delicado/Bairro/Confiança com padding horizontal ≥24px, sem corte e margem superior do Delicado preservada, e título do Urbano com folga ≥22px em relação ao herói (que tem sombra de 10px); (9) **foto 160×160 e alinhamento ao topo**: nos 72 modelos, itens com foto renderizam 160×160 e `tp-item__left` e `tp-item__side` ficam alinhados ao topo da foto (tolerância 1px).
  - `pdf-matrix.spec.ts` (1): os 72 modelos geram PDFs reais com o conteúdo de estresse; confere nº de páginas (até 24), formato 810×1440 pt, texto, link de WhatsApp, link de mapa, link interno para o sumário e link de pedido no catálogo.
  - `web-card.spec.ts` (1): cria cartão real pela UI com identidade, botões, informações e 2 categorias de catálogo; testa slug já em uso (bloqueado), publica, copia o link, confere links de abrir/WhatsApp; abre a página pública sem login no celular (390×844) conferindo título, metadados canônicos/OG, imagem OG PNG, botões nativos com URLs e `target`, área de toque ≥52 px, CTA que abre o **sumário**, uma página por categoria, chips com âncoras e chip ativo, itens, preços e links de pedido (CTA visível só “Pedir/Agendar”), navegação Anterior/Próxima e seta → sem mudar a URL; confirma o selo no painel; edita o rascunho e prova que a página no ar continua com o snapshot antigo; atualiza a página publicada e confere o novo conteúdo; despublica e confere 404 (inclusive da imagem OG); exclui a conta e confirma a limpeza em cascata.
  - `web-layout.spec.ts` (3): matriz das **72 combinações** (18 famílias × 4 acabamentos) em viewport de celular navegando as 5 páginas (capa, sumário e 3 categorias) sem rolagem horizontal, nome sem corte, botões e CTAs com área de toque adequada, 3 chips com 1 ativo por página de categoria, 1 âncora por página (3 únicas no total), quantidade esperada de itens e fontes carregadas; conteúdo de estresse (6 categorias, 40 itens → 8 páginas, sem continuações, descrições inteiras); na amostra de alimentação: CTA abre o sumário, índice e chips navegam entre as páginas de categoria, teclado ←/→ e direção da transição, `prefers-reduced-motion` desliga a animação, itens sem corte com preço/botão à direita no desktop e empilhados no celular, links reais de WhatsApp e coluna centralizada de até 600 px no desktop.
  - `editor-tweaks.spec.ts` (1): layout do preview (~50/50 e palco limitado), zoom (−/Ajustar/+), pílula deslizante das abas, tooltip de ajuda acessível (clique/teclado/Esc), frase de assinatura (padrão → personalizada → oculta → restaurada), descrição de 120 caracteres inteira na prévia, presets **Amplo (padrão)/Maior/Máximo** alterando a fonte calculada, banco de fotos em modal (grade/filtro; escolher fecha o modal e abre o ajuste inline na Identidade), foto gratuita de capa copiada para o bucket, arrasto por teclado + zoom da capa refletidos ao vivo na prévia ao lado, preview compacto do cartão no ajuste em tela pequena, persistência após recarregar e botão “Prévia” rotulado com prévia em tela cheia no celular.
  - `catalog-tweaks.spec.ts` (1): adiciona dois links livres além do padrão, confere botões e URLs na prévia, alterna colunas no Apetite (2 ↔ 1) refletindo na prévia, testa “Ver no mapa” (link + iframe) em Informações, cadastra item com descrição longa, foto gratuita (modal de banco) e preço, confere descrição inteira, preço acima do botão na coluna direita, links de pedido, colapso/expansão e duplicação de categorias/itens, e baixa um PDF real conferindo os links livres e o catálogo.
  - `visual.spec.ts` (opcional): capturas de landing, `/modelos`, cadastro, painel vazio, galeria (18 famílias), modal com acabamentos, editor (modelo/identidade/catálogo), painel com cartão, **diálogo de publicar, link publicado, página web no desktop e no celular (capa, catálogo, sumário e catálogo em colunas)**, conta e telas móveis (landing, painel, editor, prévia).

Artefatos dos testes de jornada: `test-results/artifacts/cartao-1-pagina.pdf`, `cartao-com-catalogo.pdf` e `og-studio-aurora.png` (prévia Open Graph gerada no fluxo web). Cópias de referência ficam versionadas em `docs/examples/` (incluindo `previa-whatsapp.png`) e as capturas de tela revisadas em `docs/screenshots/` (desktop e celular, incluindo o diálogo de publicar e as telas da página web em páginas).

### Checklist manual rápido (para repetir antes de lançar)

1. Criar conta em `/criar-conta` e confirmar que cai em `/cartoes`.
2. Criar um cartão, preencher identidade, enviar logo e foto de capa (JPG/PNG/WebP) — testar também o banco de fotos gratuitas, o ajuste de foco/zoom da capa, a frase de assinatura (no Apetite/Delicado/Café), os presets de texto e a descrição com 120 caracteres. Testar também um arquivo SVG ou maior que 5 MB e confirmar a recusa com mensagem clara.
3. Ativar 5 botões e tentar ativar o 6º: deve bloquear e avisar. Reordenar botões, adicionar dois links livres e, no Apetite, alternar entre 1 e 2 colunas (com número ímpar de botões, o último ocupa a linha inteira).
4. Ativar o catálogo com duas categorias, preços, item com descrição longa (até 160 caracteres), foto gratuita e reordenar itens/categorias. Trocar “Agendar” por “Pedir”. Conferir no Apetite o novo layout (descrição à esquerda; preço acima do botão, à direita).
5. Clicar em **Baixar PDF** com pendências e confirmar que o diálogo leva ao campo certo e explica que botões desligados não bloqueiam. Em Informações, testar “Ver no mapa” e “Abrir no Google Maps”.
6. Baixar o PDF e abri-lo no celular (Chrome Android, visualizador do WhatsApp, Arquivos do iOS): tocar em WhatsApp, Instagram, mapa e nos botões do catálogo; com 2+ categorias e mais de uma página, tocar no sumário.
7. Recarregar o editor e confirmar que tudo foi salvo. Trocar de família e de acabamento e confirmar que o conteúdo permanece. Testar a prévia em janela menor (botão “Prévia” abre em tela cheia) e o zoom (−/Ajustar/+).
8. Tocar em **Publicar** no editor: conferir o endereço sugerido, testar um slug já usado (deve bloquear), publicar, copiar o link e abri-lo no celular (sem login). Na página pública, navegar entre Capa → Sumário → Catálogo com Anterior/Próxima e chips, testar itens e links e conferir a prévia do link no WhatsApp (imagem OG).
9. Editar o nome do negócio e salvar: recarregar a página pública e confirmar que ainda mostra a versão anterior; voltar ao editor, tocar em **Link → Atualizar página publicada** e confirmar que a página muda.
10. Despublicar e confirmar que o link passa a mostrar a página 404 amigável. Conferir o selo `/c/<slug>` e o botão de copiar no painel.
11. Duplicar e excluir um cartão no painel (a publicação do cartão excluído sai em cascata).
12. Pedir redefinição de senha, abrir o link no e-mail e entrar com a nova senha.
13. Excluir a conta digitando `EXCLUIR` e confirmar que o login não funciona mais e que os links `/c/...` publicados deixaram de existir.

---

## 6. Arquitetura

```
Navegador
  ├─ Landing / Termos / Privacidade           (Server Components estáticos)
  ├─ /criar-conta, /entrar, /recuperar-senha  (Supabase Auth via @supabase/ssr + Server Actions)
  ├─ /c/[slug], /c/[slug]/opengraph-image  (página pública e prévia OG; leitura via admin no servidor)
  ├─ /cartoes, /cartoes/novo, /cartoes/[id]   (painel, galeria e editor)
  │     └─ Server Actions: create/save/duplicate/delete + publish/unpublish/checkSlug (sempre com verificação de dono)
  └─ /api/uploads, /api/cards/[id]/pdf        (Route Handlers autenticados)

Supabase local ou hospedado
  ├─ auth.users + public.profiles             (trigger cria o perfil)
  ├─ public.cards                             (RLS por auth.uid(), limite de 20 por trigger)
  ├─ public.card_publications                 (snapshot publicado, slug único, RLS por dono, cascade)
  └─ storage: card-assets (privado)           (paths usuário/cartão/arquivo.webp, políticas por pasta)

Publicação web (snapshot)
  Editor → “Publicar” → valida exportação → flush do autosave
    → publishCardAction({ cardId, slug }) → valida dono, formato/reservados, unicidade e assets do próprio cartão
    → grava em card_publications o snapshot (segmento, família, acabamento, conteúdo) + published_at
  GET /c/[slug]
    → getPublishedCard(slug) com client admin no servidor (nunca lê rascunhos)
    → assina URLs das imagens no máximo por 3600 s, restritas a `${userId}/${cardId}/`
    → buildWebCardModel + <WebCard> (mesmos tokens de acabamento e decoration do modelo)
    → generateMetadata + /c/[slug]/opengraph-image (ImageResponse 1200×630)
  Editar rascunho depois → nada muda no ar até “Atualizar página publicada” (novo upsert do snapshot)

Geração de PDF
  POST /api/cards/[id]/pdf
    → valida sessão, dono, modelo e regras de exportação
    → assina token JWT HS256 de curta duração (cardId + userId)
    → Chromium abre /render/[token]
        → valida token, busca o cartão com service role, assina URLs das imagens
        → renderiza <PrintDocument> com os mesmos componentes React da prévia
        → PdfReadySignal espera fontes + imagens + 2 frames
    → page.pdf({ preferCSSPageSize: true, printBackground: true })
    → resposta application/pdf com nome amigável
```

### Regras de planejamento do catálogo

`src/templates/layout-spec.ts` define o orçamento de layout compartilhado por todos os modelos:

- Página 1080×1920 px = 810×1440 pt.
- Cabeçalho do catálogo 160 px + respiro 24 px + área útil **1536 px** + respiro 16 px + rodapé 56 px + margens 72/56 px.
- Cabeçalho de categoria 92 px; continuação 56 px; a **altura de cada item é automática** conforme o conteúdo real (nome, descrição, foto, preço e botão), a variante visual (`linen`/`cards`/`menu`/`bold`), o preset (Amplo 1×, Maior 1,06×, Máximo 1,12×), as fontes/pesos do acabamento e o verbo do CTA.
- O estimador (`src/templates/layout-spec.ts`) usa as larguras reais dos glifos e o kerning de pares medidos das fontes (`src/templates/font-metrics.ts`) e simula a quebra de linha palavra a palavra, com 1 px de folga por item (ceil + 1). Assim o planejador só quebra a página quando o próximo bloco (cabeçalho + item) não cabe de fato, sem vão evitável e sem cortar/estourar.
- O conteúdo máximo do esquema (40 itens com descrição de 160 caracteres, nome 48, preço máximo e foto) ocupa cerca de 12–14 páginas no Amplo/Máximo conforme a variante; o catálogo do cartão tem teto de **24 páginas** (`LIMITS.maxPdfPages`). Cabeçalho de categoria nunca fica órfão.
- O sumário entra quando há 2+ categorias **e** mais de uma página; capa → sumário/catálogo e sumário → categoria são links internos reais do PDF.
- Regras do catálogo cobertas por testes: `tests/templates/planner.test.ts`, `tests/templates/catalog-fit.test.ts`, `e2e/catalog-fit.spec.ts` (72 modelos no padrão + estresse@Máximo contra quebra evitável) e `e2e/layout.spec.ts` (72 modelos × 3 presets, incluindo caixa alta, estresse e tetos de herói).

`src/templates/planner.ts` é uma função pura testada isoladamente (recebe o preset e o contexto de tipografia para escolher as alturas). `src/templates/render-model.ts` transforma `CardRecord + URLs assinadas` em um modelo pronto para desenhar (links resolvidos, monograma, preços, páginas numeradas).

### Grade de ações em 2 colunas (5 modelos)

- `src/templates/shared/action-grid.ts` centraliza a regra dos 5 modelos de grade (**Apetite, Pulso, Cuidado, Ateliê, Rota Móvel**): ações rápidas em pares, na ordem; quantidade ímpar → só a última rápida ocupa a linha inteira; o botão do catálogo ocupa sempre a linha inteira; o primário é uma célula normal.
- Em `packed`, em 1 coluna escolhida pelo usuário ou quando algum rótulo não cabe em 1 linha na meia-célula no tamanho de fonte efetivo (medido por fonte/peso/escala contra o chrome enxuto de 2 colunas do `density.css`), o cartão inteiro vira 1 coluna — sem fonte menor e sem quebra. Nunca sobra célula vazia.
- O seletor “Colunas dos botões” aparece só nos 5 modelos de grade e some nos 13 de coluna única. Testes: `tests/templates/action-grid.test.ts` e `e2e/action-grid.spec.ts` (5 modelos × 3 presets × fixtures, com verificação de linha 100% preenchida e rótulo em 1 linha).

### Legibilidade no celular (pesquisa e metas)

O cartão é uma página de 1080 px de largura que, na tela de um celular de ~390 CSS px, aparece com fator ≈0,361. As referências consultadas não fixam um tamanho mínimo de fonte em PDF, mas convergem para conforto de leitura:

- **WCAG 2.2:** contraste mínimo 4,5:1 para texto normal e 3:1 para texto grande (≥18pt ou ≥14pt em negrito) e componentes de interface; redimensionamento de texto sem perda de conteúdo (critério 1.4.4) e sem rolagem horizontal (1.4.10).
- **Apple Human Interface Guidelines:** corpo em torno de **17 pt** e mínimo de **11 pt** para textos auxiliares.
- **Material Design 3:** `bodyLarge` 16 sp, `bodyMedium` 14 sp, `bodySmall` 12 sp.
- **Canva (cardápios):** tipicamente **10–12 pt** (~13–16 px) para itens e descrições.

Na rodada anterior, o preset "Amplo" entregava no celular cerca de 10,7 px na descrição, 9,0 px nas informações, 8,5 px na descrição do item e 9,4 px no preço. O novo piso **Amplo** foi recalibrado para (em px do documento 1080×1920 e equivalente aproximado no celular a 390 CSS px):

| Elemento | Amplo | Maior (×1,12) | Máximo (×1,25) |
| --- | --- | --- | --- |
| Descrição da capa | 36 px (~13,0 px) | 40,3 px (~14,6 px) | 45 px (~16,2 px) |
| Informações (horário/endereço/observações) | 32 px (~11,6 px) | 35,8 px (~12,9 px) | 40 px (~14,4 px) |
| Rótulos de botões | 33 px (~11,9 px) | 37 px (~13,3 px) | 41,3 px (~14,9 px) |
| Nome do item / preço (catálogo) | 36 px / 34 px | ~38 px / ~36 px | ~40 px / ~38 px |
| Descrição do item / CTA | 32 px / 28 px | ~34 px / ~30 px | ~36 px / ~31 px |
| Rodapé / sobretítulo | 24 px | 27 px | 30 px |
| Logo quadrado / largo | ~100–104 px / ~92 px | idem | idem |

O catálogo usa uma escala própria mais contida (`--catalog-scale` 1 / 1,06 / 1,12) para manter descrições de 160 caracteres em até 10 linhas com a altura de item correspondente. Em modelos cuja fonte de corpo é **Sora** (mais larga), os acabamentos aplicam `--body-text-adjust: 0.94` à descrição e às informações — mantendo a hierarquia visual e evitando quebra extra de linha. Os heróis/fotos de capa foram reduzidos (por exemplo, a faixa da Confiança caiu de 560 px para 330 px, ~41%) e os logos ampliados para liberar espaço vertical. Os 72 acabamentos passam por um teste de contraste (textos ≥4,5:1; botões e `--accent-text` ≥3:1). A validação de layout roda a matriz completa 72 modelos × 3 presets com o cartão de estresse máximo e falha se qualquer página estourar, se o rodapé invadir a margem inferior ou se algum texto com `line-clamp` for cortado.

### Modelos

- `src/templates/families/<nome>/index.tsx`: tokens dos 4 acabamentos + componente de capa + uso dos shells compartilhados de sumário/catálogo.
- `src/templates/families/families.css`: estilos das 18 famílias originais com classes prefixadas (a Editorial usa CSS Module próprio).
- `src/templates/families/new-families.css`: estilos isolados das 6 famílias novas (Pulso, Estúdio, Assinatura, Cuidado, Ateliê, Rota Móvel), com densidade e escala de nome por conteúdo; nenhuma regra antiga é alterada.
- `src/templates/model-texts.ts`: catálogo de microtextos editáveis/ocultáveis por família e resolução tri-state (`null` = padrão, `""` = oculto, texto = customizado); os valores resolvidos chegam às capas em `cover.modelTexts`.
- `src/templates/styles/document.css`: página, utilidades de clamp, shells de sumário e catálogo (variantes `linen`, `cards`, `menu`, `bold`).
- `src/templates/registry.ts`: registro das famílias (18) e lista da galeria (72).
- `src/templates/catalog-data.ts`: espelho puro (sem React/CSS) usado por scripts e testes; um teste unitário garante que os dois estão em sincronia.
- `public/gallery/`: 72 miniaturas WebP geradas por `scripts/generate-gallery.ts` a partir das amostras reais.

Para adicionar uma família/modelo novo, siga a receita completa em [`docs/guia-criacao-modelos.md`](./docs/guia-criacao-modelos.md) (e a skill `.opencode/skills/criar-modelo/SKILL.md` para agentes): crie a pasta com tokens + capa + shells, registre em `registry.ts` **e** `catalog-data.ts`, implemente também o herói/decoração e os `modelTexts` na página web (`web-card.tsx`/`web-card.css`), crie a fixture de amostra e rode a matriz completa (`verify`, `build`, `layout.spec.ts`, `pdf-matrix.spec.ts`, `catalog-fit.spec.ts`, `action-grid.spec.ts` se grade, `web-layout.spec.ts`, `web-decoration.spec.ts`, `web-card.spec.ts`), `qa:visual` e `gallery:generate`.

### Segurança e privacidade

- RLS em `profiles` e `cards`; bucket privado com políticas por pasta; verificação de dono também em cada ação/rota.
- Upload: limite de 5 MB, verificação real do formato pelo `sharp` (não confia no MIME/extensão), limite de 40 MP, correção de orientação e reencodagem para WebP; SVG é recusado.
- Links: apenas `https`, `http`, `mailto`, `tel` e `wa.me`; `javascript:` e `data:` são rejeitados; botões inválidos não são renderizados.
- Rota de impressão: token JWT HS256 com audiência/emissor e validade de 240 s; não indexável.
- Publicações web: `card_publications` tem RLS por dono (ninguém lê/escreve a publicação de outro usuário); a leitura pública de `/c/[slug]` acontece somente no servidor com service role e consulta apenas a tabela de publicações (nunca `cards`), então rascunhos não vazam. Slug é normalizado (`[a-z0-9-]`, 3–40, sem hífen nas pontas, lista de reservados) e único globalmente; imagens no ar usam URLs assinadas de curta duração e restritas à pasta do cartão publicado; o `/c/[slug]` inexistente ou despublicado responde 404 (inclusive a imagem OG) e não é indexado. Páginas publicadas não permitem edição nem exibem dados privados da conta.
- Banco de fotos gratuitas: `POST /api/uploads/stock` exige sessão, valida a origem (mesmo host), aceita apenas capa/item e apenas ids da lista fixa de fotos livres; a cópia passa pelo mesmo processamento (`sharp`, tamanho máximo, WebP) e pela mesma verificação de dono do cartão do upload normal, indo para a pasta privada `${userId}/${cardId}/`. Novos campos de personalização (frase, escala de texto, foco/zoom, colunas de botões, links livres adicionais) ficam no JSONB `content` e passam pelo mesmo schema Zod/normalização — não houve migração SQL nesta rodada.
- Rate limiting de PDF: não implementado nesta fase (há limite de 20 cartões/conta, 40 itens, 24 páginas e tamanho de upload). Recomenda-se um limite por conta/IP antes de abrir ao público em massa (ex.: Vercel Firewall ou tabela de contagem).
- Dados: política de privacidade descreve coleta, finalidades, compartilhamento, retenção e direitos LGPD; exclusão de conta remove cartões, imagens e usuário.

---

## 7. O que falta para o lançamento em produção

Nada disso foi configurado porque depende de contas/credenciais externas e não havia acesso a elas:

1. **Supabase hospedado** (recomendado região `sa-east-1`, São Paulo): criar projeto, rodar `npx supabase link --project-ref <ref>` e `npx supabase db push` (aplica as duas migrações, inclusive `card_publications`), copiar URL/anon key/service role para as variáveis de ambiente.
2. **SMTP próprio** no Supabase Auth (Resend, Brevo etc.) com domínio verificado e templates de confirmação/recuperação apontando para `{{ .SiteURL }}/auth/confirm?next=/cartoes` (ou equivalente). Sem isso, o envio de e-mails fica limitado ao SMTP de teste do Supabase.
3. **`NEXT_PUBLIC_SITE_URL` com o domínio final:** usado nos links canônicos/OG, nos links de compartilhamento do diálogo de publicar e nos e-mails do Supabase. Sem ele, os links copiados usam `http://localhost:3000`. Ao trocar de domínio, links já publicados (`/c/<slug>`) continuam funcionando; apenas os links já copiados/enviados apontam para o endereço antigo.
4. **Login com Google (opcional):** ativar o provedor no Supabase, cadastrar as credenciais OAuth e definir `NEXT_PUBLIC_AUTH_GOOGLE_ENABLED=true`. O fluxo de código já está implementado em `/auth/callback`, mas não foi testado com credenciais reais.
5. **Vercel:** importar o repositório, definir as variáveis do `.env.example` (em especial `PDF_RENDER_SECRET` com 32 bytes aleatórios, `NEXT_PUBLIC_SITE_URL` com o domínio final e `ENABLE_SAMPLE_RENDER` vazio). O código já seleciona `@sparticuz/chromium` quando detecta Vercel/Lambda. **O empacotamento do Chromium na Vercel não pôde ser testado neste ambiente local** — faça um smoke test do download de PDF logo após o primeiro deploy. Se a função exceder limite de tamanho/tempo, a rota `/api/cards/[id]/pdf` pode ser movida para um contêiner pequeno (Fly.io/Railway/VPS) com `playwright-core` + Chromium, mantendo o mesmo contrato.
6. **Domínio e e-mail de suporte:** trocar `contato@cartaodobairro.com.br` em `src/config/brand.ts` pelo e-mail real e revisar as páginas legais com os dados empresariais definitivos (razão social, CNPJ, endereço e encarregado de dados).
7. **Marca:** quando a vitrine for batizada, atualizar `src/config/brand.ts`, o wordmark em `src/components/brand/logo.tsx`, `public/icon.svg` e os textos de marca nas páginas públicas. Os modelos não dependem da marca.
8. **Rate limiting e monitoramento:** adicionar limite de geração de PDF e de requisições à página pública por conta/IP e um serviço de logs/erros (ex.: Sentry) antes de divulgar em massa.
9. **Backups:** plano gratuito do Supabase não inclui backup de longo prazo; avaliar Pro ou rotina de `pg_dump` ao entrar em operação comercial.

---

## 8. Custos estimados (produção)

| Item | Faixa |
| --- | --- |
| Vercel | Hobby serve para desenvolvimento/validação; uso comercial exige Pro (~US$ 20/mês) ou equivalente |
| Supabase | Free atende o MVP (500 MB de banco, 1 GB de arquivos); Pro ~US$ 25/mês se precisar de backups/uso maior |
| Domínio `.com.br` | ~R$ 40–60/ano |
| E-mail transacional | Faixa gratuita do Resend/Brevo costuma bastar no início |
| Chromium | Incluído no pacote `@sparticuz/chromium` (sem custo por licença) |

---

## 9. Decisões e desvios do plano

- **Supabase local via Docker** em vez de nuvem para permitir testes reais de Auth, RLS, Storage e PDF sem credenciais externas.
- **Fotos de exemplo:** a geração de imagens por IA falhou por credencial; usei fotos livres do Unsplash, registradas em `public/samples/CREDITS.md`. As amostras de Café e Forno têm conteúdos próprios (cafeteria e pizzaria) para ilustrar melhor esses modelos.
- **Botões da capa:** todas as famílias usam uma coluna de botões, exceto Apetite (duas colunas), para evitar vãos vazios excessivos com poucos botões e ainda suportar 5 botões + catálogo sem estouro.
- **Catálogo:** as 18 famílias compartilham os shells de sumário/catálogo em quatro variantes visuais (`linen`, `cards`, `menu`, `bold`), garantindo paginação idêntica e testável; as capas são desenhos próprios por família.
- **`document.css` global:** importado no layout raiz para que a prévia no editor e as miniaturas usem exatamente as mesmas regras do PDF.
- **Links dentro da prévia:** `:where(.pdf-page) a` tem especificidade mínima para que as classes dos modelos definam cores; na prévia, cliques em links internos são bloqueados e, no painel, um overlay irmão (não ancestral) envolve a capa para evitar âncoras aninhadas.
- **Preço:** armazenado em centavos e digitado em reais de forma natural — `120`, `120,5` ou `120,00` viram R$ 120,00; `1.234,56` vira R$ 1.234,56. Enquanto o campo está em foco aparece o que foi digitado; ao sair, aparece formatado (`R$ 120,00`). A prévia e o salvamento acompanham a cada tecla.
- **Posse das imagens (revisão final):** todo caminho de asset referenciado precisa começar com `${userId}/${cardId}/`. A regra é aplicada em `updateCardRecord` (recusa edição com caminho externo) e repetida ao assinar URLs no editor, no painel e na rota de impressão (defesa em profundidade). A rota de render, que usa service role, só assina caminhos dentro da pasta do cartão.
- **Duplicação e exclusão:** um cartão duplicado compartilha os mesmos arquivos do original. A limpeza de storage é feita por caminho referenciado (e não apagando a pasta inteira): excluir o original mantém as imagens usadas pela cópia; excluir a última cópia que usa o arquivo remove o arquivo.
- **Galeria:** se a criação do cartão falhar (limite de 20, sessão expirada etc.), o modal mostra o erro, reabilita os acabamentos e o botão “Usar este modelo” e pode ser fechado normalmente.
- **Link de senha na conta:** o formulário de `/conta` redireciona para `/conta?senha=enviada` (ou `senha=erro`) e exibe a confirmação ali, já que o proxy mantém o usuário logado fora das telas de autenticação.
- **Versão web primeiro, PDF preservado:** a página pública foi adicionada sem alterar o fluxo do PDF. O botão “Baixar PDF” continua no editor e no painel, e a publicação é opcional e gratuita.
- **Publicação por snapshot manual:** `card_publications` guarda uma cópia do conteúdo (segmento, família, acabamento e `content`) no momento da publicação. Editar o rascunho não muda a página no ar; “Atualizar página publicada” regrava o snapshot. Vantagens: o que o cliente vê nunca fica pela metade, o link fica estável e não é preciso montar toda a página com dados vivos do cartão. O slug fica fixo depois de publicado; para trocar, despublica e publica de novo.
- **Por que a versão web:** ao testar no celular, o PDF baixado era aberto pelo **visualizador de PDF do navegador do Redmi Note 13**, e não pelo WhatsApp, fazendo os botões parecerem não funcionar. A página web elimina essa dependência: os botões são links HTML nativos que abrem direto no navegador, e o link pode ser enviado por qualquer app.
- **Reaproveitamento visual e páginas:** a página web usa os mesmos tokens de acabamento (`finishCssVars`), as 18 identidades `decoration` e a escala de texto do cartão, além das classes `wc-*` para páginas, sumário e categorias. O layout é uma coluna de até 600 px centralizada, mobile-first, com botões de área de toque ≥ 48 px, links HTML nativos e navegação em páginas responsivas (estado no cliente, sem mudar a URL; os dados continuam renderizados no servidor para SEO/metadados). A paginação web é própria: Capa → Sumário (2+ categorias) → uma página por categoria (o PDF pode ter outra quantidade de páginas e continuações). No celular os itens do catálogo empilham o botão abaixo da descrição; a partir de 560 px o preço e o botão vão para a coluna da direita.
- **Imagens e privacidade:** o bucket continua privado; a página pública assina as URLs no servidor a cada visita (validade de 1 h, restritas à pasta do cartão). A leitura pública passa por um client admin no servidor e consulta só `card_publications` — rascunhos não são expostos. Excluir o cartão ou a conta remove a publicação em cascata.
- **Prévia no WhatsApp:** `generateMetadata` gera título/descrição/canônico e `opengraph-image` (ImageResponse 1200×630) com monograma, nome, categoria e a paleta do acabamento. Sem cartão publicado, tanto a página quanto a imagem respondem 404.
- **Amostras de desenvolvimento:** `/web-sample/[family]/[finish]` (e `?fixture=stress`) segue a mesma trava de `ENABLE_SAMPLE_RENDER`/não-produção das amostras de PDF e serve à matriz E2E e às capturas de tela.
- **Rodada de ajustes de experiência (18/12/2026):**
  - **Navegação:** o logo do app continua apontando para `/cartoes` (início logado), decisão mantida; a landing segue como página de divulgação. A aba Informações passou para antes de Botões e a galeria mostra 18 famílias (acabamentos no modal).
  - **Validação do PDF:** cartão novo nasce só com WhatsApp ligado; botão ligado precisa estar válido, botão desligado não bloqueia. O diálogo de pendências explica isso.
  - **Acabamentos:** 4 paletas sem nome no painel (nome do selecionado no cabeçalho) e gradiente suave no lugar das paradas secas que pareciam cortes; lista de famílias em 2 colunas com `line-clamp-3`.
  - **Tipografia (atualizado na rodada F–I):** presets renomeados e recalibrados para **Amplo (1×, padrão/mínimo) / Maior (1,12×) / Máximo (1,25×)**, com uma escala própria mais contida no catálogo (`--catalog-scale` 1 / 1,06 / 1,12) e altura de item dinâmica. Cartões salvos com os presets antigos (`compacto`/`padrao`/`amplo` antigo) migram para **Amplo** na normalização. *Trocar a família de fonte não foi oferecido:* cada um dos 12 modelos tem tipografia curada que faz parte da identidade e do encaixe das linhas.
  - **Descrições:** a descrição da identidade (120 caracteres) usa `tp-desc` (até 3 linhas, sem cortar; 0,94 de ajuste em fontes de corpo mais largas); a descrição do item vai até 160 caracteres, sem corte, em até 10 linhas com altura automática (estimada por item).
  - **Logo e capa:** logos em quadros fixos usam **recorte central** (`object-fit: cover`, `width/height: 100%`, sem padding interno) nas 7 famílias com moldura quadrada/redonda, no medalhão do Editorial, no selo de sumário/catálogo, no thumbnail do editor e no topo da página web — um logo largo preenche o quadro sem distorcer (pode cortar bordas laterais, decisão consciente); logos em área livre (Noir, Delicado, topo do Editorial, Rota, pílula do Apetite) continuam proporcionais. A foto de capa tem foco (x/y) + zoom aplicados por `object-position`/`transform` em todos os modelos e na página web, agora com `overflow: hidden` garantindo contenção no quadro (inclusive Técnico); o ajuste é inline na Identidade (arrasto/setas + slider + preview compacto no celular) e o palco ao lado reflete ao vivo.
  - **Banco de imagens:** fotos livres do Unsplash já embarcadas (`public/samples`), copiadas para o bucket do cartão ao aplicar em capa ou item (não para logo).
  - **Acabamento web das 6 identidades novas (23/12/2026):** a página publicada agora tem heróis próprios (pulse/collage/crest/garden/stamp/hazard), molduras, overlays, fallbacks e `modelTexts` iguais aos modelos do PDF; o título da capa usa a fonte/peso do acabamento (removido o override da variante `cat-bold`) e nomes com espaço (`Baloo 2`, `Plus Jakarta Sans`) são citados com aspas **apenas na web** (Apetite/Bairro passam a usar Baloo 2 na página pública; o PDF permanece intacto). Detalhes na seção 21 do `RELATORIO.md`.
  - **Ajuste pós-P4 (23/12/2026):** o mini-builder da landing virou um **mockup de smartphone** com um único preview ao vivo (sem as capas de trás inclinadas que cortavam/sobrepunham conteúdo). No editor, a escolha explícita de **2 colunas** nos 5 modelos de grade é autoritativa: encolhe o rótulo em até 10% (`--action-label-scale`) e, se ainda não couber, permite 2 linhas (`tp-clamp-2`) sem voltar para 1 coluna (inclusive no modo `packed`); `1 coluna` força coluna única e o padrão `null` continua automático. Detalhes na seção 20 do `RELATORIO.md`.
  - **Botões:** vários links livres (`type: 'custom'` com `id` próprio) contam no limite de 5 ativos; o Apetite ganhou escolha 1/2 colunas e o último botão ímpar ocupa a linha inteira; o bloco de identidade foi aproximado dos botões (margem automática acima da identidade).
  - **Mapa:** “Ver no mapa” abre um iframe do Google Maps sob demanda (sem chave de API) e “Abrir no Google Maps” abre em nova aba; sem seletor de pin/geocodificação nesta rodada.
  - **Catálogo (atualizado na rodada F–I e na rodada de feedback visual):** linha do item com nome/descrição à esquerda e preço/botão à direita, descrição de até 160 caracteres sem corte (até 10 linhas). A altura fixa por preset (360/430/460 px) foi substituída por **altura automática do conteúdo real** (`height: auto`; padding enxuto; barras do variant `bold` acompanham o item; margem de 10px por cartão no `cards`), com o planejador estimando item a item (texto, foto, preço, variante, preset, fonte do acabamento, caixa do texto, verbo do botão e largura real da coluna lateral até 260px) de forma conservadora — cartões com 2–3 linhas não ficam mais altos do que o conteúdo; o espaço entre preço e botão é de 12px. Na página web, em telas ≥560 px o preço/botão ficam na coluna da direita; no celular o botão fica abaixo da descrição para não espremer o texto.
  - **Página pública em páginas (atualizado na rodada F–I):** `WebCard` é componente cliente e `web-model` tem paginação própria, desacoplada do PDF: Capa → Sumário (com 2+ categorias) → **uma página por categoria** com todos os itens. A navegação é por estado local (sem mudar a URL), com transição direcional slide+fade (~280 ms), Anterior/Próxima, indicador “Capa · 1 de N”, barra de progresso e pontos animados, setas ←/→, swipe, rolagem ao topo e `prefers-reduced-motion`; os chips pulam para a página de cada categoria e as âncoras `#wc-cat-...` são reais.
  - **Experiência mobile local:** para testar no celular sem deploy, use o modo dispositivo do navegador, o IP da máquina na mesma Wi‑Fi (a página pública funciona; login/upload exigem o Supabase acessível ao celular) ou `adb reverse tcp:3000 tcp:3000` e `adb reverse tcp:54321 tcp:54321` em Android com depuração USB.
  - **Rodada de polimento (18/12/2026) — checkpoints F a I:** editor compacto com dicas em popovers acessíveis, banco de 26 fotos livres em modal com filtro por tema, seção de Logo/Foto de capa compacta com modais, pílula das abas deslizando até o item clicado, catálogo recolhido por padrão com colapso animado e botão duplicar em categorias/itens, CTA do item na web visível só como “Pedir/Agendar” (aria-label mantém “pelo WhatsApp”), contraste corrigido (reset `:where(.wc)`, paletas dos 72 acabamentos e `--accent-text`), presets Amplo/Maior/Máximo com legibilidade no celular, heróis reduzidos e logos ampliados, stress test com todos os campos no limite nos 72 modelos × 3 presets, e página web em uma página por categoria com transições e teclado.
  - **Fora do escopo nesta rodada (deixado para depois):** famílias de fonte alternativas, seletor de mapa com geocodificação, QR Code, analytics e domínio próprio.
  - **Rodada de feedback visual (22/12/2026) — decisões e limites:** (1) **capas fluidas** — o herói de cada família usa `flex: 1 0 0` sobre um piso igual ao tamanho original (sem regressão no conteúdo máximo) e as formas crescem proporcionalmente até um teto dentro de uma figura centralizada; todas as famílias têm **teto de herói** (900px; 1000px na Confiança; 1150px no Apetite) e o bloco inferior usa `margin-top: auto` com `padding-top` como fallback quando sobra espaço (ex.: cartão mínimo); Apetite saiu da foto absoluta + `padding-top: 600px` para layout em fluxo (foto flexível, mín. 420px, fade encontrando o conteúdo; vale para 1 e 2 colunas — o antigo `:has(...--single)` foi removido); Confiança mantém o overlap intencional da foto (margem de 62px do corpo). Fixtures `?fixture=short&scale=maximo`, `?fixture=minimal&scale=maximo` e `?fixture=caps&scale=maximo` cobrem curto, mínimo e texto largo em caixa alta. (2) **catálogo** — a altura vem do conteúdo e o nome do item aceita até 3 linhas; a estimativa conservadora do planejador usa largura média de caractere 0,70 na descrição (cobre Sora em caixa alta), 0,68/0,70 no nome, coluna lateral sempre reservada em 260px e margem de 4px por item — pode gerar uma folga pequena no fim da página, nunca estouro; o teto continua em 20 páginas. (3) **foto de capa** — o modal ficou só para escolher/baixar foto; durante o upload, Fechar/Remover/banco/Esc ficam bloqueados e conclusões tardias são ignoradas (token de requisição); o ajuste é inline e o preview compacto aparece abaixo de `lg` (no desktop a prévia ao lado atualiza ao vivo). (4) **logo** — em quadros fixos o recorte é central (`cover`); um logo muito largo perde as laterais, como aprovado; monograma continua quando não há logo.
  - **Segunda rodada de feedback visual (22/12/2026):** (1) pills de categoria em `<p>` (Apetite, Delicado, Bairro, Confiança) recuperaram padding/margem próprios com especificidade maior que o reset `.pdf-page p` (Apetite `6px 18px`, Delicado `6px 20px` + `margin-top: 8px`, Bairro `6px 20px`, Confiança `6px 18px`); (2) título do Urbano com `margin-top: 24px` na identidade para compensar a sombra de 10px do herói; (3) gap preço→botão do catálogo de `8px` para `12px` (também no `CTA_GAP` do estimador); (4) estimativa do catálogo recalibrada por fonte/caixa: fatores medidos para Manrope/Sora/Plus Jakarta Sans (corpo) e Baloo 2/Fraunces/Manrope/Sora/Fredoka/Playfair/DM Serif/Barlow Condensed/Bebas Neue (títulos), coluna lateral calculada pelo preço formatado + CTA (“Pedir”/“Agendar” conforme o verbo) limitada a 260px, descrição até 10 linhas (`tp-clamp-10`, inicialmente 8) para cobrir 160 caracteres em caixa alta com Sora/foto 160px; a matriz `caps` passou a usar 24 itens com descrição de 160 caracteres (o caso de 40 itens extremos ultrapassaria o teto de páginas, hoje 24). O piso do herói do Delicado caiu de 340px para 314px para absorver o pill restaurado sem invadir a margem no estresse@Máximo.
  - **Correções pós-QA (22/12/2026):** densidade automática em 3 níveis (`normal/compact/packed`) para as 18 famílias, com o padrão tipográfico dos antigos como piso (descrição 36px, botões 33px, informações 32px, rodapé 24px no Amplo; nunca abaixo de 1× no denso), descrição até 5 linhas sem reticências, botões compactos/linha única no máximo, catálogo sempre em linha inteira e último botão ímpar inteiro, mídia cede espaço primeiro. Correções de UX: placeholders `Ex.:` claros, foco/erro inline em botão vazio, aviso de botões sem dados na prévia, mensagens de validação nomeando o botão, aviso do catálogo com foco no WhatsApp, colapso animado por altura (Radix) e mini-builder com miniaturas reais nas capas de trás. QA visual em `npm run qa:visual` (lâminas normal/max das 18 famílias em `docs/qa/`). Detalhes na seção 18 do `RELATORIO.md`.
  - **Nova identidade e modelos (P1/P2 — 22/12/2026):** direção “gráfica de bairro” (papel/tinta/vermelhão, carimbo, tipografia Manrope + Fraunces, sombras de impressão), landing com mini-builder ao vivo e galeria `/modelos`; 6 famílias novas (Pulso, Estúdio, Assinatura, Cuidado, Ateliê, Rota Móvel) e segmentos `digital`/`independent`; microtextos por família em `modelTexts` (tri-state padrão/oculto/customizado) com seção própria na Identidade; `data-density`/`data-name-size` adaptam os novos layouts a imagens + 5 botões + preset Máximo. Detalhes completos nas seções 16 e 17 do `RELATORIO.md`.
  - **Ajuste de catálogo (22/12/2026):** foto do item no PDF/prévia passou de 88×88 para **160×160 px** (`.tp-item__photo` e `.tp-cat-cards .tp-item__photo`; `PHOTO_SIZE` do planejador acompanhou para 160) e o item passou a alinhar tudo pelo topo (`.tp-item`, `.tp-item__main` e `.tp-item__left` com `flex-start`), deixando foto, nome/descrição e preço/botão na mesma linha superior. O preço/botão no topo é uma escolha visual fácil de reverter isoladamente (`.tp-item__main`/`.tp-item__side`) se não agradar. Com a foto maior, o estresse máximo (40 itens) passou a exigir até 22 páginas, então `LIMITS.maxPdfPages` subiu de 20 para 24; a descrição do item passou a aceitar até 10 linhas (`tp-clamp-10`) para 160 caracteres em caixa alta com Sora nos modelos mais estreitos (fator Sora caixa alta 0,80).
- **Nome do arquivo:** `cartao-<slug-do-negocio>.pdf`, com fallback `cartao.pdf`.

---

## 10. Estrutura de pastas

```
src/
  app/
    page.tsx                         landing
    (auth)/                          entrar, criar-conta, recuperar-senha, redefinir-senha
    (app)/cartoes/                   painel, novo, [id] (editor)
    (app)/conta/                     conta
    (legal)/                         termos, privacidade
    auth/confirm, auth/callback      troca de código/token do Supabase
    render/[token]/                  documento para o Chromium (token assinado)
    render-sample/[family]/[finish]/ amostras de PDF para galeria e testes
    web-sample/[family]/[finish]/    amostras da página web (matriz E2E e capturas)
    c/[slug]/                        página pública do cartão + opengraph-image
    api/uploads/                     upload + processamento de imagem
    api/uploads/stock/               copia foto do banco gratuito para o cartão
    api/cards/[id]/pdf/              geração e download do PDF
    sitemap.ts, robots.ts, not-found.tsx, layout.tsx, globals.css
  actions/                           auth.ts, cards.ts, publications.ts (Server Actions)
  components/                        UI (botões, inputs, dialog, switch…), marca, app shell, auth
  features/
    cards/                           schema, defaults, links, validate, format, data, assets, stock, server
    publications/                    slug, schema (snapshot), sync, data (DB), server (leitura pública)
    web-card/                        WebCard (página pública) + web-model (categorias/âncoras)
    account/                         formulários da conta
    dashboard/                       grade de cartões + ações (inclui selo do link publicado)
    editor/                          EditorApp, autosave, prévia com zoom, painéis, upload, banco de fotos, ajuste de capa, diálogos
    gallery/                         assistente de novo cartão (18 famílias)
    preview/                         ScaledPage (com zoom) + medição por ResizeObserver
  lib/                               Supabase (client/server/admin), auth, PDF (token, browser, render), conta, clipboard
  templates/                         layout-spec, planner, render-model, registry, catalog-data, fixtures, text-scale, signatures
    families/                        18 famílias + families.css
    shared/                          PageFrame, shells de índice/catálogo, ícones, capa
    styles/document.css              estilos do documento PDF
    web/web-card.css                 estilos da página pública (paleta, 12 identidades, slides e catálogo)
supabase/migrations/                 esquema, RLS, triggers, bucket + card_publications
public/{fonts,gallery,samples}       fontes OFL, miniaturas e fotos de exemplo/banco gratuito
tests/                               unitários, banco, publicações, página web, banco de imagens e stubs
e2e/                                 Playwright (público, jornada, senha, layout, PDF, web, editor, catálogo, visual)
scripts/                             fontes, galeria, smoke de PDF, inspeção de PDF
docs/superpowers/                    especificação e plano aprovados
docs/examples/                       PDFs de exemplo e prévia OG gerados pelos testes
docs/screenshots/                    capturas de tela desktop e celular
```

---

## 11. Créditos

- Fontes: ver `public/fonts/CREDITS.md` (SIL OFL 1.1).
- Fotos de exemplo: ver `public/samples/CREDITS.md` (Unsplash License).
- Ícones: Lucide (ISC) e glifo do WhatsApp via Simple Icons (CC0).
