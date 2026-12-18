# Relatório de entrega — Cartão do Bairro

**Data:** 18 de dezembro de 2026
**Pasta:** `C:\Users\Usuario\Desktop\virtual card`
**Repositório:** Git local (branch `main`), commits de base + revisão final + **rodada da versão web** em 3 checkpoints (`0764cd3`, `6903506`, `418d1bf`) + documentação
**Estado:** aplicação local completa, testada e com **build de produção validado** (incluindo a nova página web pública). Configurações externas (Supabase hospedado, Vercel, SMTP, domínio) ficaram documentadas e prontas para serem feitas quando você tiver as contas.

---

## 1. Resumo

Construí a ferramenta web **Cartão do Bairro** (nome provisório) do zero: um lojista cria uma conta gratuita, escolhe entre **48 modelos** (12 famílias visuais × 4 acabamentos), monta o cartão com logo/foto, botões de contato, catálogo com preços, horário e endereço, vê a prévia ao vivo e baixa um **PDF vertical 9:16 com botões e links internos clicáveis** para compartilhar no WhatsApp.

**Rodada de 18/12/2026 — versão web:** ao testar o PDF no celular, os botões não abriam: o arquivo estava sendo aberto pelo **visualizador de PDF do navegador do Redmi Note 13**, e não pelo WhatsApp. Como correção, foi adicionada uma **página web pública `/c/<slug>`** para cada cartão, com publicação manual por snapshot pelo editor, botões HTML nativos que abrem direto no navegador do celular, catálogo com âncoras, imagem de prévia para WhatsApp (Open Graph) e fluxo de atualizar/despublicar — mantendo o PDF exatamente como estava.

Tudo o que dependia de infraestrutura local foi feito de verdade: banco Postgres com RLS, autenticação, armazenamento privado de imagens, envio de e-mail de recuperação (Mailpit), geração de PDF com Chromium e inspeção dos arquivos gerados.

---

## 2. O que foi entregue

### Produto
- **Landing page** completa e responsiva, com hero, explicação, vitrine de 12 modelos, recursos, públicos, FAQ e chamadas para cadastro.
- **Cadastro e login** por e-mail/senha; confirmação de e-mail e recuperação/redefinição de senha; login com Google pronto para ser ligado por variável de ambiente; página de conta com alteração de nome e **exclusão definitiva**.
- **Painel “Meus cartões”** com miniaturas reais das capas, editar, baixar PDF, duplicar, excluir e estado vazio ilustrado; para cartões publicados, selo com `/c/<slug>`, abrir página e copiar link.
- **Galeria de criação** em duas etapas (ramo → 48 modelos → modal com prévia e troca de acabamento).
- **Editor guiado** com cinco abas (Modelo, Identidade, Botões, Catálogo, Informações), prévia ao vivo paginada, prévia em tela cheia no celular e salvamento automático. No topo, botão **Publicar / Link** que abre o diálogo de compartilhar: sugere o endereço pelo nome do negócio, verifica disponibilidade em tempo real, avisa quando o slug está em uso, publica o snapshot, copia o link, abre a página, compartilha no WhatsApp, sinaliza alterações feitas depois de publicar, oferece “Atualizar página publicada” e permite despublicar com confirmação.
- **Página web pública `/c/<slug>`** (sem login, mobile-first, coluna central de até 600 px): reaproveita a identidade visual do modelo (paleta, fontes e as 12 identidades `decoration`), traz botões nativos de WhatsApp, telefone, Instagram, Google Maps, site, e-mail e link livre, informações (horário/endereço/observações), catálogo com chips por categoria, âncoras reais, preço e botão “Pedir/Agendar no WhatsApp” por item. Publicação é um retrato do cartão: editar o rascunho não muda a página no ar. Inclui metadados canônicos, imagem Open Graph 1200×630 gerada no servidor (`next/og`) e página 404 amigável para links inexistentes ou despublicados.
- **48 modelos reais** (não é só troca de cor): 12 famílias com capas próprias e 4 acabamentos cada, capas, sumário clicável e catálogo paginado.
- **PDF de verdade:** 810×1440 pt, fontes incorporadas, imagens otimizadas, links de WhatsApp com mensagem pronta, telefone, Instagram, Google Maps, site, e-mail e link livre; sumário e botões internos que pulam para a categoria certa; paginação sem cortar itens nem deixar cabeçalho órfão.
- **Páginas legais** (Termos de Uso e Política de Privacidade) em português, com observação transparente sobre o nome provisório e os dados empresariais a completar.

### Qualidade e infraestrutura
- **Testes unitários:** 94 (em 13 arquivos), incluindo slugs, snapshot/sincronização da publicação, registro de acabamentos com 12 `decoration` e modelo da página web.
- **Testes de banco/RLS/Storage:** 18 (em 3 arquivos): dois usuários reais no Supabase local provam isolamento de cartões, limite de 20 cartões/conta, bucket privado, limpeza de imagens compartilhadas entre cartões duplicados, bloqueio de referências de imagem de outro cartão e, na nova tabela `card_publications`, RLS por dono, slug único global, validação de formato, preservação do snapshot e exclusão em cascata com cartão/usuário.
- **Testes E2E (Playwright):** 20 (+1 de captura visual opcional), incluindo jornada completa com download e inspeção de PDF, upload real de imagens, limite de cartões, recuperação de senha via e-mail local, **matriz de layout dos 48 modelos**, **matriz de PDF dos 48 modelos**, **fluxo completo de publicar/editar rascunho/atualizar/despublicar** e **matriz da página web nas 48 combinações no celular** (além de conteúdo de estresse e checagem de desktop).
- **Build de produção** (`next build`) e suíte E2E completa rodando contra `next start` na porta 3000.
- **Miniaturas** dos 48 modelos geradas automaticamente a partir das amostras reais.
- **Documentação:** `README.md` (instalação, testes, arquitetura da página web, produção, custos), créditos de fontes/fotos, PDFs de exemplo, imagem OG de exemplo e capturas de tela desktop/celular (incluindo diálogo de publicar e página web).

---

## 3. Evidências dos testes

| Verificação | Resultado |
| --- | --- |
| `npm run verify` (lint + typecheck + testes unitários) | ✅ 13 arquivos, **94 testes** passando, sem erros de lint/tipo |
| `npm run test:db` (RLS, limite de 20 cartões, bucket privado, limpeza de cópias, posse de imagens, publicações) | ✅ 3 arquivos, **18 testes** passando |
| `npm run build` | ✅ compilado sem erros; rotas novas `/c/[slug]`, `/c/[slug]/opengraph-image` e `/web-sample/[family]/[finish]` no build |
| `npx playwright test` contra `next start` (produção) | ✅ **20 passando, 1 pulado** (captura visual opcional), em ~2,5 min |
| Matriz de layout dos 48 modelos (PDF) | ✅ 48/48 sem estouro de página ou de catálogo (amostra padrão + estresse) |
| Matriz de PDF: 48 modelos com conteúdo de estresse | ✅ 48/48 PDFs válidos; maior arquivo 0,80 MB; formato, texto, links e âncoras conferidos |
| Matriz da página web: 48 modelos no celular (390×844) | ✅ 48/48 sem rolagem horizontal, botões/ícones tocáveis, 3 chips com âncoras válidas, itens e fontes carregados; estresse (6 categorias, 40 itens) ok; desktop centralizado |
| Fluxo web E2E (`web-card.spec.ts`) | ✅ slug em uso bloqueado → publicar → copiar link/WhatsApp → página sem login com metadados/OG PNG → selo no painel → rascunho não altera o ar → “Atualizar página publicada” → despublicar remove página e OG (404) |
| Jornada do lojista (PDF) | ✅ cadastro → galeria → editor → autosave → validação → PDF 1 página → catálogo → PDF 2 páginas → painel → conta/exclusão |
| Recuperação de senha | ✅ pedido → e-mail no Mailpit → nova senha → login com a nova senha |
| Build de produção / captura visual | ✅ 17 páginas estáticas geradas sem erros; capturas revisadas em `docs/screenshots/` |

Os PDFs de exemplo da jornada ficam em `test-results/artifacts/cartao-1-pagina.pdf` e `cartao-com-catalogo.pdf` após rodar `npm run test:e2e`; a imagem Open Graph gerada fica em `test-results/artifacts/og-studio-aurora.png`. Cópias de referência estão versionadas em `docs/examples/` (incluindo `previa-whatsapp.png`), e as capturas de tela em `docs/screenshots/` (incluindo `16`–`20`, com o diálogo de publicar e a página web no desktop e no celular).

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
- **Página web — decisões:** snapshot em tabela própria (`card_publications`) para o link no ar nunca mostrar edição pela metade; leitura pública somente no servidor via service role e apenas da tabela de publicações; imagens seguem no bucket privado com URLs assinadas de 1 h e restritas à pasta do cartão; slug normalizado (`[a-z0-9-]`, 3–40 caracteres, sem hífen nas pontas, com lista de reservados) e único globalmente; visual reaproveita os tokens de acabamento e as 12 identidades `decoration` de cada família; `<WebCard>` renderiza links HTML nativos, sem JavaScript obrigatório.
- **Preço:** digitado em reais de forma natural (`120`, `120,5`, `120,00`, `1.234,56`); o valor é guardado em centavos e a prévia atualiza a cada tecla. Ao sair do campo, o valor aparece formatado (`R$ 120,00`). Coberto por testes unitários e E2E.
- **Lixeira de imagens:** ao trocar uma logo/foto, o arquivo antigo pode ficar órfão no bucket até o cartão/conta ser excluído (a limpeza definitiva ocorre ao excluir o cartão ou a conta). Não afeta o PDF.
- **Imagens grandes:** o upload aceita até 5 MB e reencoda para WebP; limites de 40 MP e formato real validado pelo `sharp`.
- **Marca provisória:** “Cartão do Bairro” é um nome de trabalho.

---

## 7. Rodada da versão web (18/12/2026)

### Diagnóstico
Os botões do PDF “não abriam” no celular do teste porque o arquivo estava sendo aberto pelo **leitor de PDF do navegador do Redmi Note 13** (não pelo WhatsApp). O PDF em si está correto (links reais, cobertos por testes de matriz); o problema é o ambiente em que ele é aberto. A página web resolve isso eliminando o intermediário: são links HTML que o navegador do celular abre diretamente.

### Entregue nesta rodada
1. **Checkpoint 1 — `0764cd3`**: migração `supabase/migrations/20261218000001_card_publications.sql` (tabela com RLS por dono, slug único, `CHECK` de formato, cascade e trigger de `user_id`); helpers de slug (`src/features/publications/slug.ts`); snapshot e sincronização (`schema.ts`, `sync.ts`); acesso a dados (`data.ts`); leitura pública no servidor (`server.ts`); Server Actions `publishCardAction`, `unpublishCardAction`, `checkSlugAvailabilityAction` (`src/actions/publications.ts`); registro de acabamentos com `FINISH_TOKENS`/`getFinishDefinition` e testes.
2. **Checkpoint 2 — `6903506`**: modelo e componente da página pública (`src/features/web-card/web-model.ts`, `web-card.tsx`), estilos completos em `src/templates/web/web-card.css` com as 12 identidades, rota `/c/[slug]` com metadados canônicos/OG e 404, rota `/c/[slug]/opengraph-image` (ImageResponse 1200×630), rota de amostra `/web-sample/[family]/[finish]`, testes unitários e `e2e/web-layout.spec.ts`.
3. **Checkpoint 3 — `418d1bf`**: integração no app — `loadEditorCard`/`loadDashboardCards` trazem a publicação; diálogo `ShareCardDialog` (slug sugerido/editável, verificação com debounce, publicar, copiar, abrir, WhatsApp, atualizar, despublicar), botão no topo do editor com indicador de alterações não publicadas, selo/cópia no painel (`cards-grid.tsx`), utilitário de clipboard e `e2e/web-card.spec.ts`.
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

## 8. Revisão final independente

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
