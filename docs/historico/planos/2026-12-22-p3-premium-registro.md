# P3 — Registro de ideias: plano Premium (NÃO implementar agora)

**Status:** backlog/brainstorm registrado em 22/12/2026 a pedido do usuário. **Não faz parte da implementação atual** — será o último bloco a ser priorizado. Nada neste arquivo deve ser codado sem um novo plano aprovado.

## Ideias de valor premium (por área)
- **Design/status:** acabamentos e famílias exclusivas; cor de acento personalizada / paleta custom; escolha de pares de fonte; texturas especiais no PDF (papel escuro, dourado, relevo, hot stamping); remover/alterar assinatura de rodapé; capas decorativas extras.
- **Experiência web:** página pública com animações/parallax e temas; domínio próprio ou slug personalizado; QR Code (PNG/SVG) + kit de compartilhamento; exportações extras (PNG story, A4, assinatura de e-mail); portfólio/galeria de fotos; múltiplos catálogos/menus; mais categorias/itens; PIX copia-e-cola; formulário de captura de leads; analytics de visualizações/cliques; página com senha/expiração.
- **Negócio/agência:** workspace com vários clientes/marcas; white-label (“sem marca”); agendamento; prioridade de geração de PDF.
- **Inteligência/assistência:** sugestão de textos/ofertas, limpeza de logo, legendas — avaliar custo/privacidade.

## Esboço técnico futuro (não executar)
- **Dados:** `public.profiles` ganha `plan text not null default 'free' check (plan in ('free','premium'))` ou tabela `subscriptions` (`user_id`, `plan`, `status`, `provider`, `provider_customer_id`, `provider_subscription_id`, `current_period_end`, timestamps) com RLS de leitura pelo dono e escrita só service role; migração default free para usuários existentes.
- **Entitlements:** módulo puro `src/features/billing/entitlements.ts` com `PLANS`/`FEATURES` e `can(userPlan, feature)`; limites dinâmicos derivados de plano (ex.: categorias/itens/fotos/PDF pages/exportações) sem quebrar `LIMITS` atuais do plano free.
- **Templates:** `tier: 'free' | 'premium'` em `FamilyDefinition`/`TemplateFinish` (e/ou `premium` em `CatalogVariant`/recursos especiais); validação server-side em `createCardAction`/`saveCardAction`/`publishCardAction` além de `isValidModel`; cartões criados no premium precisam de regra de downgrade (ex.: mantém visual/PDF mas bloqueia novos downloads/edição de recursos premium — definir).
- **UI:** selo/cadeado “Premium” na galeria/wizard/model panel, modal de upgrade com preview do benefício, página `/precos`, rota de checkout e portal do cliente.
- **Pagamento:** Stripe ou Mercado Pago/Pagar.me (Pix/cartão), webhook idempotente `POST /api/billing/webhook`, variáveis de ambiente novas documentadas no `.env.example` (sem segredos no repo), testes de assinatura/eventos.
- **Testes:** unitários de entitlements; testes de ações bloqueando modelo premium para free; E2E de vitrine premium bloqueada/desbloqueada com fixture de plano; RLS de subscriptions; regressão dos planos free (tudo atual continua gratuito e funcionando).

## Critérios para sair do backlog
1. P0/P1/P2 concluídos e estáveis em produção.
2. Definição comercial de preço, provedor de pagamento e o que é grátis × premium.
3. Novo plano detalhado aprovado pelo usuário antes de qualquer código.
