# Cartão do Bairro — desenho aprovado (2026-12-17)

## Intenção
Ferramenta web própria, oferecida como brinde pela futura vitrine de bairro, onde qualquer lojista cria uma conta gratuita, monta cartões digitais e baixa PDFs verticais para compartilhar no celular. O cartão é um PDF (não página online, não sistema de pedidos). Contas e marca ficam preparadas para futura integração com a vitrine.

## Escopo aprovado
- PDF vertical 9:16 (1080×1920; 810×1440 pt), capa + catálogo paginado, botões e links clicáveis, sumário interno clicável, sem QR Code.
- 12 famílias de layout × 4 acabamentos curados = 48 modelos; 4 famílias por universo (beleza, serviços, alimentação); qualquer família serve qualquer ramo.
- Personalização simples: modelo, acabamento, logo/monograma, foto de capa, textos, botões (até 5 + catálogo), catálogo (até 6 categorias/40 itens), horário, endereço e observações. Sem arrastar, sem cores/fontes livres.
- Botões: WhatsApp, ligar, Instagram, localização (endereço → Google Maps), site, e-mail e link livre. Itens do catálogo têm “Pedir” ou “Agendar” abrindo WhatsApp com mensagem pronta citando o item e o preço.
- Conta gratuita e aberta (e-mail/senha ou Google). “Meus cartões” com editar, baixar, duplicar, excluir. Autosave.
- Fora do MVP: QR, página pública do cartão, carrinho/pagamentos, editor livre, A4/impressão, funções da vitrine, cobrança.

## Decisões técnicas
- Next.js 16 (App Router) + TypeScript + Tailwind v4; Supabase (Auth, Postgres/RLS, Storage privado); deploy Vercel.
- PDF via Chromium sobre rota de impressão tokenizada, renderizando os mesmos componentes React da prévia; `playwright-core` local (Edge/Chrome) e `@sparticuz/chromium` em serverless.
- Conteúdo do cartão em JSON validado por zod; regras de exportação separadas para permitir rascunho incompleto.
- Planejador de paginação puro com orçamento de layout compartilhado entre famílias.
- Imagens reencodadas para WebP no servidor (logo 640 px, capa 1600 px, item 640 px), bucket privado com URLs assinadas.
- Nome provisório “Cartão do Bairro”, marca centralizada em `src/config/brand.ts`.

## Critérios de sucesso
Um lojista sem experiência em design cria e baixa um cartão bonito em cerca de 10 minutos; os 48 modelos geram PDFs válidos mesmo com textos longos, sem foto ou catálogo cheio.
