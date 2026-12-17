# Relatório de entrega — Cartão do Bairro

**Data:** 17 de dezembro de 2026
**Pasta:** `C:\Users\Usuario\Desktop\virtual card`
**Repositório:** Git local (branch `main`), 3 commits de base + revisão final
**Estado:** aplicação local completa, testada e com build de produção validado. Configurações externas (Supabase hospedado, Vercel, SMTP, domínio) ficaram documentadas e prontas para serem feitas quando você tiver as contas.

---

## 1. Resumo

Construí a ferramenta web **Cartão do Bairro** (nome provisório) do zero: um lojista cria uma conta gratuita, escolhe entre **48 modelos** (12 famílias visuais × 4 acabamentos), monta o cartão com logo/foto, botões de contato, catálogo com preços, horário e endereço, vê a prévia ao vivo e baixa um **PDF vertical 9:16 com botões e links internos clicáveis** para compartilhar no WhatsApp.

Tudo o que dependia de infraestrutura local foi feito de verdade: banco Postgres com RLS, autenticação, armazenamento privado de imagens, envio de e-mail de recuperação (Mailpit), geração de PDF com Chromium e inspeção dos arquivos gerados.

---

## 2. O que foi entregue

### Produto
- **Landing page** completa e responsiva, com hero, explicação, vitrine de 12 modelos, recursos, públicos, FAQ e chamadas para cadastro.
- **Cadastro e login** por e-mail/senha; confirmação de e-mail e recuperação/redefinição de senha; login com Google pronto para ser ligado por variável de ambiente; página de conta com alteração de nome e **exclusão definitiva**.
- **Painel “Meus cartões”** com miniaturas reais das capas, editar, baixar PDF, duplicar, excluir e estado vazio ilustrado.
- **Galeria de criação** em duas etapas (ramo → 48 modelos → modal com prévia e troca de acabamento).
- **Editor guiado** com cinco abas (Modelo, Identidade, Botões, Catálogo, Informações), prévia ao vivo paginada, prévia em tela cheia no celular e salvamento automático.
- **48 modelos reais** (não é só troca de cor): 12 famílias com capas próprias e 4 acabamentos cada, capas, sumário clicável e catálogo paginado.
- **PDF de verdade:** 810×1440 pt, fontes incorporadas, imagens otimizadas, links de WhatsApp com mensagem pronta, telefone, Instagram, Google Maps, site, e-mail e link livre; sumário e botões internos que pulam para a categoria certa; paginação sem cortar itens nem deixar cabeçalho órfão.
- **Páginas legais** (Termos de Uso e Política de Privacidade) em português, com observação transparente sobre o nome provisório e os dados empresariais a completar.

### Qualidade e infraestrutura
- **Testes unitários:** 77.
- **Testes de banco/RLS/Storage:** 10 (dois usuários reais no Supabase local, incluindo limpeza de imagens compartilhadas entre cartões duplicados e bloqueio de referências de imagem de outro cartão).
- **Testes E2E (Playwright):** 16 (+1 de captura visual opcional), incluindo jornada completa com download e inspeção de PDF, upload real de imagens, limite de cartões, recuperação de senha via e-mail local, **matriz de layout dos 48 modelos** e **matriz de PDF dos 48 modelos**.
- **Build de produção** (`next build`) e suíte E2E rodando contra `next start`.
- **Miniaturas** dos 48 modelos geradas automaticamente a partir das amostras reais.
- **Documentação:** `README.md` (instalação, testes, arquitetura, produção, custos) e créditos de fontes/fotos.

---

## 3. Evidências dos testes

| Verificação | Resultado |
| --- | --- |
| `npm run verify` (lint + typecheck + 77 testes) | ✅ 10 arquivos, 77 testes passando, sem erros de lint/tipo |
| `npm run test:db` (RLS, limite de 20 cartões, bucket privado, limpeza de cópias, posse de imagens) | ✅ 10 testes passando |
| `npx playwright test` | ✅ 16 passando, 1 pulado (captura visual opcional) |
| Matriz de layout: 48 modelos × amostra padrão + estresse (capa + 6 categorias + 40 itens) | ✅ 48/48 sem estouro de página ou de catálogo |
| Matriz de PDF: 48 modelos com conteúdo de estresse | ✅ 48/48 PDFs válidos; maior arquivo 0,80 MB; formato, texto, links e âncoras conferidos |
| Jornada do lojista | ✅ cadastro → galeria → editor → autosave → validação → PDF 1 página → catálogo → PDF 2 páginas → painel → conta/exclusão |
| Recuperação de senha | ✅ pedido → e-mail no Mailpit → nova senha → login com a nova senha |
| Build de produção | ✅ 17 rotas geradas, sem erros de tipo |

Os PDFs de exemplo da jornada ficam em `test-results/artifacts/cartao-1-pagina.pdf` e `cartao-com-catalogo.pdf` após rodar `npm run test:e2e`. Cópias de referência estão versionadas em `docs/examples/`, e as capturas de tela (landing, cadastro, painel, galeria, editor, conta e telas móveis) em `docs/screenshots/`.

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

1. **Supabase hospedado** (região São Paulo): criar projeto, rodar as migrações (`npx supabase db push`) e copiar URL/anon key/service role.
2. **SMTP próprio** no Supabase Auth (Resend, Brevo…) com domínio verificado — sem isso, os e-mails de confirmação/recuperação ficam no limite do SMTP de teste.
3. **Vercel** (ou equivalente): importar o repositório, cadastrar as variáveis do `.env.example` (principalmente `PDF_RENDER_SECRET` e `NEXT_PUBLIC_SITE_URL`) e fazer um teste de download de PDF no primeiro deploy. O código já troca para `@sparticuz/chromium` na Vercel, mas esse empacotamento não pôde ser testado localmente; há um plano B documentado (contêiner pequeno com Chromium).
4. **Google OAuth (opcional):** ativar o provedor no Supabase e ligar `NEXT_PUBLIC_AUTH_GOOGLE_ENABLED=true`.
5. **Domínio, e-mail de suporte e dados legais:** trocar o e-mail provisório em `src/config/brand.ts` e preencher razão social/CNPJ/endereço/encarregado nas páginas de Termos e Privacidade.
6. **Marca definitiva:** quando a vitrine for batizada, trocar nome, wordmark e ícone (tudo centralizado; os modelos não dependem da marca).
7. **Antes de divulgar em massa:** rate limiting por conta/IP na rota de PDF e monitoramento de erros.

---

## 6. Limitações conhecidas e decisões

- **Fotos de exemplo:** a geração de imagens por IA falhou por credencial; usei fotos do Unsplash (licença livre, créditos em `public/samples/CREDITS.md`). Todas as amostras são apenas ilustrativas.
- **O que ficou fora de propósito:** QR Code, página pública do cartão, carrinho/pagamento, editor livre estilo Canva, formatos A4/impressão, cobrança e funções da vitrine.
- **Preço:** digitado em reais de forma natural (`120`, `120,5`, `120,00`, `1.234,56`); o valor é guardado em centavos e a prévia atualiza a cada tecla. Ao sair do campo, o valor aparece formatado (`R$ 120,00`). Coberto por testes unitários e E2E.
- **Lixeira de imagens:** ao trocar uma logo/foto, o arquivo antigo pode ficar órfão no bucket até o cartão/conta ser excluído (a limpeza definitiva ocorre ao excluir o cartão ou a conta). Não afeta o PDF.
- **Imagens grandes:** o upload aceita até 5 MB e reencoda para WebP; limites de 40 MP e formato real validado pelo `sharp`.
- **Marca provisória:** “Cartão do Bairro” é um nome de trabalho.

---

## 7. Revisão final independente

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
