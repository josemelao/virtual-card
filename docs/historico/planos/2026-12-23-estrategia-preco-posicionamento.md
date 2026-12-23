# Estratégia de preço, posicionamento e decisões de produto (23/12/2026)

**Status:** registro de brainstorming/decisões — **nada aqui está implementado** além do que já existe no produto.  
**Contexto:** consolidação das análises do DeepSeek (inventário + primeira proposta), Claude e Muse, mais as decisões já tomadas com o usuário (botão rápido de atualizar, Destaques no MVP) e as ideias deixadas para debate futuro.

---

## 1. Decisões de produto já tomadas com o usuário

### 1.1 Foco principal do produto
- **Dor central:** manter o cardápio/catálogo **atualizado e fácil de alterar** (preços e sabores mudam; evitar pagar designer, reenviar print/PDF ou responder “não trabalhamos mais com isso”).
- **Promessa:** vitrine viva do pequeno negócio — o dono atualiza em minutos e compartilha link/QR; o visual já vem pronto pelo builder.
- **Pedido no WhatsApp (carrinho → texto formatado):** evolução natural posterior, **não** é o foco inicial.
- **Exemplos de cliente:** pizzaria com delivery próprio e manicure/estética com preços fixos.
- **Referência de mercado confirmada (iFood Parceiros):** Plano Básico (entrega própria) 12% de comissão + 3,2% em pagamento online, mensalidade R$ 110 acima de R$ 1.800/mês; Plano Entrega 23% + 3,2%, mensalidade R$ 150 acima de R$ 1.800/mês.

### 1.2 Atualização da página publicada
- **Manter** o botão “Link” e a funcionalidade atual de “Atualizar página publicada” (snapshot manual).
- **Adicionar** um botão à esquerda do “Link”, com ícone de **duas setas em círculo (atualizar)**: ao clicar, salva as alterações pendentes e atualiza a página publicada existente na hora, sem abrir diálogo, mantendo o mesmo slug/QR.
- Sugestão a validar na implementação: o botão aparece só quando o cartão está publicado e habilita quando há alterações não publicadas; feedback “Página atualizada” e limpa o indicador de pendência.

### 1.3 Promoções/destaques — MVP decidido
- **Escolhido:** toggle **“Destacar”** por item; itens destacados vão para uma seção **“Destaques” no topo**, **saindo temporariamente da categoria original** e voltando ao desmarcar. Sem duplicidade, sem contagem dupla, sem página extra no PDF.
- **Ideias registradas para debate futuro (não implementar agora):**
  - **B. Promoção “De/Por” no item:** preço promocional opcional + selo automático/etiqueta curta; preço antigo riscado; possibilidade de combinar com “Destacar”. Implica schema/normalize, editor, layout do item PDF + estimador/paginação, web, testes e preço no futuro pedido.
  - **C. Combo como item próprio:** produto combo em categoria “Promoções” (já possível manualmente hoje; limitação de duplicar atualização).
  - **“Esgotado hoje”:** pausar/ocultar item sem apagá-lo.
  - **Carrinho/pedido no WhatsApp:** cliente seleciona itens no catálogo web → texto formatado no WhatsApp da loja.

---

## 2. Análise do Claude (resumo)

### 2.1 Recomendação principal do Claude
- Criar de graça e cobrar para **manter no ar**: um único plano pago de **R$ 149/ano ou R$ 19,90/mês**, mais montagem opcional de **R$ 97**.
- Começar por **beleza e serviços do bairro**, não por pizzarias: em comida já há opções grátis/baratas que recebem pedido, e o Cartão do Bairro ainda não recebe pedidos.

### 2.2 Críticas do Claude à primeira proposta do DeepSeek
| Ponto | Crítica | Correção indicada |
|---|---|---|
| Concorrência | Faltavam WhatsApp Business (catálogo grátis), cardápios grátis ou ~R$ 29 e gráficas | Comparar com o que o cliente já usa de graça |
| Pro a R$ 29,90 | É preço de cardápio que já recebe pedido | Entrar mais baixo enquanto não houver pedido |
| Argumento iFood | O produto não recebe pedido nem entrega | Vender “cardápio bonito e sempre atualizado” |
| Business/white-label/multi-clientes | Nada disso existe | Deixar fora da oferta |
| Grátis com 6 modelos / 1 categoria | Exige várias travas novas antes da primeira venda | Travar só a publicação online e o rodapé de marca |
| Founder vitalício | Recebe uma vez e hospeda para sempre | Founder anual com preço travado |
| Carrinho → WhatsApp | O WhatsApp já permite carrinho | Construir só se os clientes pedirem |
| Estatísticas de conversão | Não conferidas; pesam pouco nos primeiros 10 clientes | Focar em validação com 10 clientes |

### 2.3 Mercado citado pelo Claude (preços consultados em 23/12/2026 — confirmar nos sites oficiais)
| Alternativa | Preço citado |
|---|---|
| WhatsApp Business | Grátis (catálogo/carrinho; ferramentas de gestão de pedidos saíram do app em 15/11/2026) |
| InfinitePay Loja Online | Link grátis, com carrinho e pagamento |
| Cardápio anunciado (TabNews) | Grátis até 20 itens; R$ 29/mês |
| Cardápio na Hora | R$ 29,90/mês |
| Goomer | Grátis até 30 pedidos/mês; R$ 99,90 ou 12x R$ 59,94 |
| Linktree | Grátis; ~R$ 10, 22 ou 65/mês no anual |

### 2.4 Custos calculados pelo Claude
- Vercel Pro (uso comercial não permitido no Hobby): a partir de US$ 20/mês.
- Supabase Pro (free pausa após 1 semana sem uso): a partir de US$ 25/mês.
- Total ≈ US$ 45 ≈ **R$ 257/mês** sem impostos/domínio/consumo extra.
- Taxas Asaas citadas: Pix R$ 1,59; cartão R$ 0,49 + 2,99%.
- Tabela de cobertura citada (hospedagem + ~R$ 200/mês):
  - R$ 149/ano (Pix) → sobra R$ 12,28/mês por cliente → **38 clientes**;
  - R$ 19,90/mês (cartão) → sobra R$ 18,82 → **25 clientes**;
  - R$ 29,90/mês (cartão) → sobra R$ 28,52 → **17 clientes**.
- **Formalização:** desenvolvimento de software não entra no MEI (citado); ME tem contador/impostos; consultar contador antes de recorrer; servidor público deve conferir estatuto.

### 2.5 Oferta proposta pelo Claude
| Item | Grátis | No Ar (R$ 149/ano ou R$ 19,90/mês) |
|---|---|---|
| 72 modelos e editor completo | Sim | Sim |
| Catálogo (6 categorias, 40 itens) | Sim | Sim |
| PDF | Com “Feito com Cartão do Bairro” | Sem a marca |
| Página web `/c/slug` | 14 dias de teste | Enquanto o plano estiver ativo |
| QR Code e botão de atualizar (a construir) | Não | Sim |
| Cartões publicados | 1 no teste | 1 (cartão extra à parte) |

- Montagem feita por você (R$ 97, uma vez), opcional.
- Anual primeiro (Pix) para dispensar módulo de assinaturas no começo; controle manual.
- Todos os modelos grátis para não enfraquecer a vitrine.
- Preço por cliente para agências só quando alguém pedir.

### 2.6 Teste proposto pelo Claude
- Vender para 10 negócios antes de pagar hospedagem/construir cobrança (PDF pode ser gerado localmente).
- Listar 10 negócios (7 beleza/serviços, 3 comida), montar o cartão de cada um, mostrar pessoalmente/WhatsApp, perguntar o que usam e com que frequência mudam preços.
- Oferecer anual fundador R$ 149, página no ar em até 30 dias, devolução se não sair.
- Critério: **3+ pagamentos em 10** vale publicar e construir QR/atualizar; 0–1 mudar oferta/nicho. Três vendas mostram interesse mas não pagam a conta: um ano de hospedagem ≈ R$ 3.100 (21 planos anuais).

---

## 3. Análise do Muse (resumo)

### 3.1 Veredito do Muse sobre o DeepSeek
- Acertou a direção (freemium com catálogo limitado + Pro), mas errou em três pontos que mudam o preço:
  1. **Preços desatualizados:** Goomer hoje é grátis até 30 pedidos/mês e Básico R$ 99,90/mês ou 12x R$ 59,94; Anota AI a partir de R$ 99,99; Cardápio Web a partir de R$ 169,99.
  2. **Ignorou o concorrente mais perigoso: o grátis.** Catálogo do WhatsApp Business é grátis e aceita até 500 itens; não se vende “catálogo”, vende apresentação bonita fora do WhatsApp, link para Instagram/Google, PDF clicável e atualização fácil.
  3. **Business R$ 79,90–99,90 é vapor:** white-label, analytics, domínio e multi-clientes não existem; não lançar tier que ainda precisa construir/suportar sozinho.

### 3.2 Âncoras de preço (três mercados)
| Como o cliente enxerga | Âncoras citadas | Implicação |
|---|---|---|
| Cartão digital / link na bio | ClickCard grátis com 2 cartões, Pro R$ 6,99/mês ou R$ 69,99/ano; gráficas vendem cartão digital R$ 49,90 único sem mensalidade; Linktree Starter US$ 7–9/mês e Pro US$ 14–17/mês | Se posicionar como “cartão”, R$ 29,90/mês parece caro |
| Catálogo/cardápio que gera pedido | Cardapio.ai a partir de R$ 49,90/mês; Goomer/Anota AI ~R$ 99,90/mês | Se posicionar como “catálogo que vende e atualiza”, R$ 34,90–49,90 é barato |
| Sistema de gestão/agenda | Booksy R$ 99,99/mês + R$ 20 por agenda extra; Trinks R$ 76–110/mês para 1–2 profissionais | Beleza paga caro por agenda/gestão, não por vitrine |

**Conclusão do Muse:** o nome “cartão” puxa o preço para baixo; o que se vende é **“catálogo do seu negócio, sempre atualizado, com pedido direto no WhatsApp”**. O PDF e os 72 modelos são o encantamento inicial, não o motivo da renovação — renova por preço/promoção atualizados, item esgotado, clique no WhatsApp e pedido montado.

### 3.3 Modelo recomendado pelo Muse
#### Grátis para sempre — aquisição e vitrine
- 1 cartão publicado, com rodapé “Feito com Cartão do Bairro”.
- **Todos os modelos liberados** (limitar a 6 enfraquece o diferencial visual; o cliente quer 1 modelo bonito do nicho, não 72).
- Catálogo limitado: **2 categorias / 12 itens** (1 categoria/10 itens quebra a demonstração de manicure mãos/pés ou lanchonete lanches/bebidas).
- Botões, **QR Code e PDF incluídos** (QR é commodity gratuita; cobrar por ele parece mesquinho e mata o compartilhamento).

#### Pro — R$ 34,90/mês ou R$ 299/ano
- Catálogo completo: 6 categorias / 40 itens.
- Destaques, promoção “De/Por” e “esgotado hoje”.
- Pedido montado no WhatsApp, quando existir (não vender antes de entregar).
- Sem rodapé, até 3 cartões ativos.
- Analytics simples: visualizações e cliques no WhatsApp (prova valor na renovação).

#### Feito para você — R$ 149–249 único, opcional
- Monta cartão + catálogo inicial + QR e entrega pronto, com 1 mês de Pro incluso; limitar oferta para não virar suporte infinito.

#### Founder — R$ 197 pelo primeiro ano, primeiros 20
- Não fazer vitalício.

### 3.4 Matemática e ordem de construção do Muse
- Freemium bom converte 3–5% dos cadastros gratuitos em pagantes.
- Para R$ 1.000/mês a R$ 34,90: 29 pagantes; a 4% de conversão, ~725 cadastros ativos.
- Para R$ 3.000/mês: 86 pagantes → ~2.150 cadastros ativos.
- **Preço não é o gargalo, canal é.** Sem tráfego orgânico ou venda presencial/parcerias com gráficas, freemium vira custo de infra.
- Experimento: um nicho âncora (alimentação pequena que vive de WhatsApp/Instagram e não usa Goomer/iFood), 20 negócios abordados já com o cartão montado (concierge, não link de cadastro); oferta R$ 197 no primeiro ano ou R$ 34,90/mês, setup grátis para os 5 primeiros em troca de feedback/depoimento; critério: **5 pagantes no Pix**.
- Primeiros 10 clientes: Pix manual + controle manual de plano; billing/entitlements/portal só depois.
- Ordem de construção: **atualizar rápido + Destaques + analytics de cliques** → promoção/esgotado → pedido montado no WhatsApp (o pedido autoriza subir o Pro de food para R$ 49,90 depois).

---

## 4. Comparativo e síntese adotada

### 4.1 Onde a primeira análise do DeepSeek errou (aceito)
1. Esqueceu WhatsApp Business grátis e concorrentes gratuitos/~R$ 29/mês.
2. Usou a comissão do iFood como se o produto já fechasse pedido/entrega.
3. Propôs plano Business/white-label/multi-cliente sem existir.
4. Free com 1 cartão/6 modelos/1 categoria/10 itens: trava complexa e corta o “uau”.
5. Sugeriu founder/lifetime vitalício (armadilha de custo recorrente).
6. Não calculou custo real de Vercel Pro + Supabase Pro, taxas de pagamento nem formalização.

### 4.2 Onde Claude e Muse se complementam
- **Claude:** mais forte em economia unitária, custo de infra, formalização, simplicidade de trava (“grátis com marca; pago para ficar no ar”) e em lembrar que canal/tráfego é o gargalo.
- **Muse:** mais forte em posicionamento (“catálogo sempre atualizado” em vez de “cartão”), ancoragem em três mercados, Free generoso no visual com teto de catálogo, QR grátis e renovação por atualização/cliques/pedido.
- **Divergência principal:** nicho inicial (Claude: beleza/serviços; Muse: alimentação/pequeno delivery) e preço (Claude: R$ 19,90/mês ou R$ 149/ano; Muse: R$ 34,90/mês ou R$ 299/ano, + founder R$ 197/ano).

### 4.3 Síntese recomendada (hipótese a validar com dados)
1. **Posicionamento:** “Catálogo do seu negócio sempre atualizado — link/QR bonito, PDF clicável e, em breve, pedido montado no WhatsApp.” Evitar vender como “só um cartão”.
2. **Free (aquisição):** todos os 72 modelos + editor + PDF com rodapé “Feito com Cartão do Bairro”; 1 cartão publicado; catálogo limitado a **2 categorias / 12 itens**; QR Code incluído.
3. **Pro (quando validado):** catálogo completo 6/40, **Destaques**, promoção “De/Por”, “Esgotado hoje”, pedido montado no WhatsApp (quando existir), sem rodapé, até 3 cartões ativos, analytics simples de visualizações/cliques. Faixa inicial sugerida: **R$ 29,90–34,90/mês ou R$ 249–299/ano**.
4. **Founder anual:** **R$ 197/ano via Pix** para os primeiros 20 (nunca vitalício).
5. **Serviço “Feito para você”:** R$ 149–249 único, opcional; grátis para os 5 primeiros pagantes em troca de feedback/depoimento.
6. **Nada de Business/white-label/lifetime agora.**
7. **Validação primeiro:** 20 abordagens concierge com o cartão já montado; critério de sucesso **5 pagantes no Pix**; sem construir billing/entitlements antes da validação (ver roteiro em [`2026-12-23-roteiro-validacao-pre-venda.md`](./2026-12-23-roteiro-validacao-pre-venda.md)).
8. **Ordem de construção após validação:** botão rápido de atualizar + Destaques + QR/analytics de cliques → promoção “De/Por” + “esgotado” → pedido montado no WhatsApp (e só então subir preço/posicionamento para “cardápio que vende”).

---

## 5. Pesquisa web de referência (links citados)

- Conversão/ freemium:
  - https://chartmogul.com/reports/saas-conversion-report
  - https://digitalapplied.com/blog/freemium-vs-free-trial-decision-matrix-2026-saas
  - https://artisangrowthstrategies.com/blog/state-of-freemium-2026-conversion-rates-revenue-share-failure-modes
- Preço de referência:
  - https://linktr.ee/pricing
  - https://goomer.com.br/planos
  - https://nacao.digital/blog/cardapio-digital
  - https://negocionoautomaticobr.com.br/blog/ferramentas/cardapio-digital-delivery-anota-ai-goomer-saipos-cardapio-web-2026
- Micro-SaaS / pricing:
  - https://freemius.com/blog/micro-saas-pricing-strategies/
  - https://www.artisangrowthstrategies.com/blog/b2b-saas-pricing-models-complete-2025-guide

> **Aviso:** valores de concorrentes mudam; confirmar nas páginas oficiais antes de usar em material de venda. Nada neste documento substitui validação com clientes reais nem orientação contábil/jurídica.
