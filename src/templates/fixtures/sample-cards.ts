import { createCategory, createDefaultActions, createEmptyContent, createItem } from '@/features/cards/defaults';
import { SEGMENTS, type ActionItem, type CardContent, type CardRecord, type Segment } from '@/features/cards/schema';
import type { Universe } from '../types';

const sampleAsset = (name: string, width: number, height: number) => ({
  ref: { path: `sample/${name}.jpg`, width, height },
  url: `/samples/${name}.jpg`,
});

const SAMPLES = {
  beautyCover: sampleAsset('beauty-cover', 1200, 1500),
  beautyHands: sampleAsset('beauty-hands', 700, 700),
  beautyNails: sampleAsset('beauty-nails', 700, 700),
  beautyMakeup: sampleAsset('beauty-makeup', 700, 700),
  servicesCover: sampleAsset('services-cover', 1200, 1500),
  servicesEngine: sampleAsset('services-engine', 700, 700),
  foodCover: sampleAsset('food-cover', 1200, 1100),
  foodBurger: sampleAsset('food-burger', 700, 700),
  foodPizza: sampleAsset('food-pizza', 700, 700),
  foodDrink: sampleAsset('food-drink', 700, 700),
  foodCoffee: sampleAsset('food-coffee', 700, 700),
  stockFlores: sampleAsset('stock-flores', 900, 600),
  stockModa: sampleAsset('stock-moda', 900, 601),
  stockBolo: sampleAsset('stock-bolo', 900, 662),
  stockOficina: sampleAsset('stock-oficina', 900, 600),
  stockLimpeza: sampleAsset('stock-limpeza', 900, 600),
  stockAcademia: sampleAsset('stock-academia', 900, 600),
} as const;

export const SAMPLE_ASSET_URLS: Record<string, string> = Object.fromEntries(
  Object.values(SAMPLES).map((sample) => [sample.ref.path, sample.url]),
);

function withActions(config: Partial<Record<ActionItem['type'], { enabled?: boolean; label?: string; value?: string }>>): ActionItem[] {
  return createDefaultActions().map((action) => {
    const override = config[action.type];
    if (!override) return { ...action, enabled: false };
    return {
      ...action,
      enabled: override.enabled ?? true,
      label: override.label ?? action.label,
      value: override.value ?? action.value,
    };
  });
}

export function buildBeautySampleContent(): CardContent {
  const content = createEmptyContent('beauty');
  content.businessName = 'Studio Íris';
  content.categoryLabel = 'Manicure & Estética';
  content.description = 'Unhas impecáveis, cílios leves e um cuidado de verdade com o seu tempo.';
  content.coverPhoto = SAMPLES.beautyCover.ref;
  content.hours = 'Seg a sáb · 9h às 19h';
  content.address = 'Rua das Acácias, 128 · Vila Nova';
  content.notes = 'Pix, débito e crédito em até 3x';
  content.actions = withActions({
    whatsapp: { label: 'Agendar no WhatsApp', value: '(11) 98765-4321' },
    instagram: { label: 'Ver Instagram', value: '@studio.iris' },
    location: { label: 'Como chegar' },
  });
  content.catalog = {
    enabled: true,
    title: 'Serviços',
    verb: 'agendar',
    categories: [
      createCategory({
        id: 'beauty-unhas',
        name: 'Unhas',
        items: [
          createItem({
            id: 'beauty-1',
            name: 'Alongamento em gel',
            description: 'Fibra de vidro, formato amendoado e acabamento impecável.',
            priceCents: 12000,
            photo: SAMPLES.beautyHands.ref,
          }),
          createItem({
            id: 'beauty-2',
            name: 'Esmaltação em gel',
            description: 'Cor lisa, brilho de salão e durabilidade de até 3 semanas.',
            priceCents: 7000,
          }),
          createItem({
            id: 'beauty-3',
            name: 'Manutenção de alongamento',
            description: 'Preenchimento completo com revisão de formato.',
            priceCents: 8500,
          }),
          createItem({
            id: 'beauty-4',
            name: 'Blindagem das unhas',
            description: 'Proteção para unhas naturais que estão crescendo.',
            priceCents: 6500,
            photo: SAMPLES.beautyNails.ref,
          }),
        ],
      }),
      createCategory({
        id: 'beauty-cilios',
        name: 'Cílios & Sobrancelhas',
        items: [
          createItem({
            id: 'beauty-5',
            name: 'Volume brasileiro',
            description: 'Fios leves, efeito preenchido e natural.',
            priceCents: 13000,
          }),
          createItem({
            id: 'beauty-6',
            name: 'Design com henna',
            description: 'Sobrancelhas desenhadas sob medida para o seu rosto.',
            priceCents: 5500,
            photo: SAMPLES.beautyMakeup.ref,
          }),
          createItem({
            id: 'beauty-7',
            name: 'Lash lifting',
            description: 'Curvatura duradoura sem alongamento.',
            priceCents: 9000,
          }),
        ],
      }),
      createCategory({
        id: 'beauty-combos',
        name: 'Combos',
        items: [
          createItem({
            id: 'beauty-8',
            name: 'Combo mãos + pés',
            description: 'Esmaltação em gel nas mãos e nos pés com desconto.',
            priceCents: 15000,
          }),
          createItem({
            id: 'beauty-9',
            name: 'Combo noiva',
            description: 'Alongamento, cílios e teste de unhas agendados juntos.',
            priceCents: 32000,
          }),
        ],
      }),
    ],
  };
  return content;
}

export function buildServicesSampleContent(): CardContent {
  const content = createEmptyContent('services');
  content.businessName = 'Oficina do Zé';
  content.categoryLabel = 'Mecânica & Revisão';
  content.description = 'Carro revisado, sem susto no bolso e atendimento de quem é do bairro.';
  content.coverPhoto = SAMPLES.servicesCover.ref;
  content.hours = 'Seg a sex · 8h às 18h · Sáb até 12h';
  content.address = 'Av. Central, 452 · Centro';
  content.notes = 'Orçamento na hora · Busca e entrega no bairro';
  content.actions = withActions({
    whatsapp: { label: 'Chamar no WhatsApp', value: '(11) 3456-7890' },
    phone: { label: 'Ligar agora', value: '(11) 3456-7890' },
    location: { label: 'Como chegar' },
  });
  content.catalog = {
    enabled: true,
    title: 'Serviços',
    verb: 'agendar',
    categories: [
      createCategory({
        id: 'services-revisao',
        name: 'Revisão & Manutenção',
        items: [
          createItem({
            id: 'services-1',
            name: 'Revisão completa',
            description: 'Troca de óleo, filtros e 32 pontos de verificação.',
            priceCents: 29000,
            photo: SAMPLES.servicesEngine.ref,
          }),
          createItem({ id: 'services-2', name: 'Troca de óleo e filtro', description: 'Óleo conforme o manual e filtro novo.', priceCents: 18000 }),
          createItem({ id: 'services-3', name: 'Alinhamento e balanceamento', description: 'As quatro rodas, com teste na pista.', priceCents: 12000 }),
          createItem({ id: 'services-4', name: 'Correia dentada', description: 'Serviço completo com peças originais e garantia de 6 meses.', priceCents: 45000 }),
          createItem({ id: 'services-5', name: 'Velas e cabos', description: 'Troca das velas e cabos de ignição.', priceCents: 16000 }),
        ],
      }),
      createCategory({
        id: 'services-freios',
        name: 'Freios & Suspensão',
        items: [
          createItem({ id: 'services-6', name: 'Pastilhas de freio', description: 'Instalação inclusa, dianteiras ou traseiras.', priceCents: 22000 }),
          createItem({ id: 'services-7', name: 'Discos de freio', description: 'Par dianteiro, com mão de obra inclusa.', priceCents: 38000 }),
          createItem({ id: 'services-8', name: 'Amortecedores', description: 'Par dianteiro com garantia de 12 meses.', priceCents: 52000 }),
          createItem({ id: 'services-9', name: 'Revisão de suspensão', description: 'Buchas, pivôs e terminais verificados um a um.', priceCents: 15000 }),
        ],
      }),
      createCategory({
        id: 'services-diagnostico',
        name: 'Diagnóstico',
        items: [
          createItem({ id: 'services-10', name: 'Scanner automotivo', description: 'Leitura completa de falhas com relatório.', priceCents: 9000 }),
          createItem({ id: 'services-11', name: 'Orçamento detalhado', description: 'Visita técnica sem compromisso.', priceCents: null }),
        ],
      }),
    ],
  };
  return content;
}

export function buildFoodSampleContent(): CardContent {
  const content = createEmptyContent('food');
  content.businessName = 'Burger da Praça';
  content.categoryLabel = 'Hambúrgueres & pizzas';
  content.description = 'Carne na chapa, pão brioche e aquele lanche que junta a família toda.';
  content.coverPhoto = SAMPLES.foodCover.ref;
  content.hours = 'Ter a dom · 18h às 23h';
  content.address = 'Praça das Palmeiras, 12 · Centro';
  content.notes = 'Entrega no bairro · Pix, débito e crédito';
  content.actions = withActions({
    whatsapp: { label: 'Pedir no WhatsApp', value: '(11) 91234-5678' },
    instagram: { label: 'Ver Instagram', value: '@burgerdapraca' },
    location: { label: 'Como chegar' },
    custom: { label: 'Ver delivery', value: 'www.burgerdapraca.com.br' },
  });
  content.catalog = {
    enabled: true,
    title: 'Menu',
    verb: 'pedir',
    categories: [
      createCategory({
        id: 'food-burgers',
        name: 'Hambúrgueres',
        items: [
          createItem({
            id: 'food-1',
            name: 'Clássico da Praça',
            description: 'Blend 160g, cheddar, alface, tomate e maionese da casa.',
            priceCents: 2890,
            photo: SAMPLES.foodBurger.ref,
          }),
          createItem({
            id: 'food-2',
            name: 'Bacon Selvagem',
            description: 'Blend 180g, cheddar duplo, bacon crocante e cebola caramelizada.',
            priceCents: 3490,
          }),
          createItem({ id: 'food-3', name: 'Smash Duplo', description: 'Dois discos de 90g, queijo prato e picles.', priceCents: 2690 }),
          createItem({ id: 'food-4', name: 'Veggie da Horta', description: 'Burger de grão-de-bico, rúcula e maionese de ervas.', priceCents: 2790 }),
        ],
      }),
      createCategory({
        id: 'food-pizzas',
        name: 'Pizzas',
        items: [
          createItem({ id: 'food-5', name: 'Margherita', description: 'Molho de tomate italiano, muçarela e manjericão fresco.', priceCents: 4800 }),
          createItem({
            id: 'food-6',
            name: 'Calabresa defumada',
            description: 'Calabresa artesanal, cebola roxa e orégano.',
            priceCents: 5200,
            photo: SAMPLES.foodPizza.ref,
          }),
          createItem({ id: 'food-7', name: 'Quatro queijos', description: 'Muçarela, gorgonzola, parmesão e catupiry.', priceCents: 5600 }),
          createItem({ id: 'food-8', name: 'Portuguesa da casa', description: 'Presunto, ovos, cebola, azeitona e pimentão.', priceCents: 5400 }),
        ],
      }),
      createCategory({
        id: 'food-drinks',
        name: 'Bebidas',
        items: [
          createItem({
            id: 'food-9',
            name: 'Soda de limão siciliano',
            description: 'Feita na hora, com hortelã e gelo.',
            priceCents: 1200,
            photo: SAMPLES.foodDrink.ref,
          }),
          createItem({ id: 'food-10', name: 'Refrigerante lata', description: 'Coca-Cola, Guaraná ou Sprite.', priceCents: 700 }),
          createItem({ id: 'food-11', name: 'Suco natural de laranja', description: '300 ml, sem açúcar.', priceCents: 1000 }),
          createItem({ id: 'food-12', name: 'Café expresso', description: 'Grãos torrados na semana.', priceCents: 800, photo: SAMPLES.foodCoffee.ref }),
        ],
      }),
    ],
  };
  return content;
}

export function buildCafeSampleContent(): CardContent {
  const content = buildFoodSampleContent();
  content.businessName = 'Café da Esquina';
  content.categoryLabel = 'Café & padaria artesanal';
  content.description = 'Café coado na hora, pães de fermentação natural e doces feitos pela manhã.';
  content.coverPhoto = SAMPLES.foodCoffee.ref;
  content.hours = 'Seg a sáb · 7h às 18h';
  content.address = 'Rua do Mercado, 34 · Centro';
  content.notes = 'Abre todo dia · Wi-Fi e espaço para ler';
  content.actions = withActions({
    whatsapp: { label: 'Encomendar no WhatsApp', value: '(11) 98765-4321' },
    instagram: { label: 'Ver Instagram', value: '@cafedaesquina' },
    location: { label: 'Como chegar' },
  });
  content.catalog = {
    enabled: true,
    title: 'Cardápio',
    verb: 'pedir',
    categories: [
      createCategory({
        id: 'cafe-bebidas',
        name: 'Cafés',
        items: [
          createItem({ id: 'cafe-1', name: 'Espresso da casa', description: 'Blend próprio, torra média e corpo aveludado.', priceCents: 800 }),
          createItem({ id: 'cafe-2', name: 'Cappuccino cremoso', description: 'Espresso duplo, leite vaporizado e canela.', priceCents: 1200, photo: SAMPLES.foodCoffee.ref }),
          createItem({ id: 'cafe-3', name: 'Coado V60', description: 'Preparado na hora, grãos de origem mineira.', priceCents: 1400 }),
        ],
      }),
      createCategory({
        id: 'cafe-comidas',
        name: 'Para acompanhar',
        items: [
          createItem({ id: 'cafe-4', name: 'Pão de queijo', description: 'Quentinho, com queijo canastra.', priceCents: 900 }),
          createItem({ id: 'cafe-5', name: 'Croissant de manteiga', description: 'Folhado, assado durante a manhã.', priceCents: 1400 }),
          createItem({ id: 'cafe-6', name: 'Bolo de cenoura', description: 'Fatia generosa com cobertura de chocolate.', priceCents: 1100 }),
        ],
      }),
      createCategory({
        id: 'cafe-levar',
        name: 'Para levar',
        items: [
          createItem({ id: 'cafe-7', name: 'Café em grãos 250g', description: 'Nosso blend da casa, moído na hora.', priceCents: 4200 }),
          createItem({ id: 'cafe-8', name: 'Kit presente', description: 'Caneca, café 250g e biscoitos artesanais.', priceCents: 8900 }),
        ],
      }),
    ],
  };
  return content;
}

export function buildFornoSampleContent(): CardContent {
  const content = buildFoodSampleContent();
  content.businessName = 'Forno da Vila';
  content.categoryLabel = 'Pizzaria & forno a lenha';
  content.description = 'Massa de fermentação natural, molho da casa e pizza saída do forno na hora.';
  content.coverPhoto = SAMPLES.foodPizza.ref;
  content.hours = 'Qua a dom · 18h às 23h30';
  content.address = 'Rua das Oliveiras, 210 · Vila Nova';
  content.notes = 'Pedidos para viagem e entrega no bairro';
  content.actions = withActions({
    whatsapp: { label: 'Pedir no WhatsApp', value: '(11) 91234-5678' },
    instagram: { label: 'Ver Instagram', value: '@fornodavila' },
    location: { label: 'Como chegar' },
    custom: { label: 'Reservar mesa', value: 'www.fornodavila.com.br/reservas' },
  });
  content.catalog = {
    enabled: true,
    title: 'Menu',
    verb: 'pedir',
    categories: [
      createCategory({
        id: 'forno-salgadas',
        name: 'Pizzas salgadas',
        items: [
          createItem({ id: 'forno-1', name: 'Margherita', description: 'Molho de tomate italiano, muçarela e manjericão fresco.', priceCents: 4800, photo: SAMPLES.foodPizza.ref }),
          createItem({ id: 'forno-2', name: 'Calabresa artesanal', description: 'Calabresa defumada, cebola roxa e orégano.', priceCents: 5200 }),
          createItem({ id: 'forno-3', name: 'Quatro queijos', description: 'Muçarela, gorgonzola, parmesão e catupiry.', priceCents: 5600 }),
          createItem({ id: 'forno-4', name: 'Portuguesa da casa', description: 'Presunto, ovos, cebola, azeitona e pimentão.', priceCents: 5400 }),
          createItem({ id: 'forno-5', name: 'Rúcula com parma', description: 'Muçarela, presunto de parma e rúcula fresca.', priceCents: 6200 }),
          createItem({ id: 'forno-6', name: 'Vegetariana', description: 'Abobrinha, berinjela, pimentões e tomate confit.', priceCents: 5100 }),
        ],
      }),
      createCategory({
        id: 'forno-doces',
        name: 'Pizzas doces',
        items: [
          createItem({ id: 'forno-7', name: 'Chocolate com morango', description: 'Chocolate ao leite, morangos frescos e leite condensado.', priceCents: 4600 }),
          createItem({ id: 'forno-8', name: 'Romeu e Julieta', description: 'Goiabada cremosa e queijo minas.', priceCents: 4200 }),
        ],
      }),
      createCategory({
        id: 'forno-bebidas',
        name: 'Bebidas',
        items: [
          createItem({ id: 'forno-9', name: 'Soda italiana de limão', description: 'Feita na hora, com hortelã e gelo.', priceCents: 1200 }),
          createItem({ id: 'forno-10', name: 'Vinho tinto da casa', description: 'Taça de um encorpado argentino.', priceCents: 2200 }),
        ],
      }),
    ],
  };
  return content;
}

export function buildPulsoSampleContent(): CardContent {
  const content = createEmptyContent('digital');
  content.businessName = 'Lia Marques';
  content.categoryLabel = 'Design & Social Media';
  content.description = 'Identidade visual, conteúdo e landing pages para marcas que querem crescer no digital.';
  content.coverPhoto = SAMPLES.stockModa.ref;
  content.hours = 'Atendimento online · Seg a sex, 9h às 18h';
  content.address = 'Atendimento remoto para todo o Brasil';
  content.notes = 'Orçamento sem compromisso pelo WhatsApp';
  content.actions = withActions({
    whatsapp: { label: 'Chamar no WhatsApp', value: '(11) 98765-4321' },
    instagram: { label: 'Ver portfólio', value: '@liamarques.design' },
    website: { label: 'Visitar site', value: 'www.liamarques.design' },
    email: { label: 'Enviar briefing', value: 'oi@liamarques.design' },
  });
  content.catalog = {
    enabled: true,
    title: 'Serviços',
    verb: 'agendar',
    categories: [
      createCategory({
        id: 'pulso-marca',
        name: 'Identidade visual',
        items: [
          createItem({ id: 'pulso-1', name: 'Logo + manual de marca', description: 'Símbolo, tipografia, cores e aplicações prontas para usar.', priceCents: 280000, photo: SAMPLES.stockModa.ref }),
          createItem({ id: 'pulso-2', name: 'Redesign de marca', description: 'Atualização de identidade sem perder o reconhecimento.', priceCents: 220000 }),
        ],
      }),
      createCategory({
        id: 'pulso-social',
        name: 'Social media',
        items: [
          createItem({ id: 'pulso-3', name: 'Gestão mensal de conteúdo', description: 'Planejamento, 12 posts e relatório de resultados.', priceCents: 120000, photo: SAMPLES.stockFlores.ref }),
          createItem({ id: 'pulso-4', name: 'Pacote de 6 criativos', description: 'Artes avulsas para campanhas e lançamentos.', priceCents: 68000 }),
        ],
      }),
      createCategory({
        id: 'pulso-sites',
        name: 'Sites & landing pages',
        items: [
          createItem({ id: 'pulso-5', name: 'Landing page de conversão', description: 'Página rápida, responsiva e pronta para anúncios.', priceCents: 240000 }),
        ],
      }),
    ],
  };
  return content;
}

export function buildEstudioSampleContent(): CardContent {
  const content = createEmptyContent('digital');
  content.businessName = 'Estúdio Aurora';
  content.categoryLabel = 'Fotografia & Direção de arte';
  content.description = 'Ensaios, campanhas e projetos autorais com olhar editorial e luz natural.';
  content.coverPhoto = SAMPLES.stockFlores.ref;
  content.hours = 'Seg a sex · 9h às 18h';
  content.address = 'Rua das Palmeiras, 42 · Vila Nova';
  content.notes = 'Projetos autorais e comerciais · Orçamento sob medida';
  content.actions = withActions({
    whatsapp: { label: 'Solicitar orçamento', value: '(11) 98765-4321' },
    instagram: { label: 'Ver Instagram', value: '@estudioaurora' },
    website: { label: 'Ver portfólio completo', value: 'www.estudioaurora.com.br' },
    email: { label: 'Falar por e-mail', value: 'contato@estudioaurora.com.br' },
  });
  content.catalog = {
    enabled: true,
    title: 'Portfólio',
    verb: 'agendar',
    categories: [
      createCategory({
        id: 'estudio-ensaios',
        name: 'Ensaios',
        items: [
          createItem({ id: 'estudio-1', name: 'Ensaio editorial', description: 'Direção de arte, 2 horas de sessão e 20 fotos tratadas.', priceCents: 180000, photo: SAMPLES.stockModa.ref }),
          createItem({ id: 'estudio-2', name: 'Ensaio pessoal', description: 'Sessão de 1 hora em estúdio ou locação externa.', priceCents: 95000 }),
        ],
      }),
      createCategory({
        id: 'estudio-campanhas',
        name: 'Campanhas',
        items: [
          createItem({ id: 'estudio-3', name: 'Campanha de produto', description: 'Fotos de catálogo, redes sociais e anúncios.', priceCents: 320000, photo: SAMPLES.stockFlores.ref }),
        ],
      }),
      createCategory({
        id: 'estudio-autoral',
        name: 'Projetos autorais',
        items: [
          createItem({ id: 'estudio-4', name: 'Série documental', description: 'Projeto de 12 imagens com tratamento autoral.', priceCents: 260000 }),
        ],
      }),
    ],
  };
  return content;
}

export function buildAssinaturaSampleContent(): CardContent {
  const content = createEmptyContent('digital');
  content.businessName = 'Marina Costa';
  content.categoryLabel = 'Consultoria estratégica';
  content.description = 'Planejamento financeiro e posicionamento para pequenos negócios que querem crescer com clareza.';
  content.coverPhoto = SAMPLES.stockOficina.ref;
  content.hours = 'Seg a sex · 9h às 18h';
  content.address = 'Atendimento online e presencial · São Paulo';
  content.notes = 'Diagnóstico inicial gratuito · Agenda com hora marcada';
  content.actions = withActions({
    whatsapp: { label: 'Agendar conversa', value: '(11) 98765-4321' },
    instagram: { label: 'Ver conteúdo', value: '@marinacosta.consulta' },
    website: { label: 'Conhecer o método', value: 'www.marinacosta.com.br' },
    email: { label: 'Enviar e-mail', value: 'contato@marinacosta.com.br' },
    custom: { label: 'Baixar apresentação', value: 'www.marinacosta.com.br/apresentacao' },
  });
  content.catalog = {
    enabled: true,
    title: 'Serviços',
    verb: 'agendar',
    categories: [
      createCategory({
        id: 'assinatura-consultoria',
        name: 'Consultoria',
        items: [
          createItem({ id: 'assinatura-1', name: 'Diagnóstico de negócio', description: 'Sessão de 2 horas com plano de ação priorizado.', priceCents: 150000, photo: SAMPLES.stockOficina.ref }),
          createItem({ id: 'assinatura-2', name: 'Planejamento financeiro', description: 'Fluxo de caixa, precificação e metas para 12 meses.', priceCents: 320000, photo: SAMPLES.stockAcademia.ref }),
        ],
      }),
      createCategory({
        id: 'assinatura-acompanhamento',
        name: 'Acompanhamento',
        items: [
          createItem({ id: 'assinatura-3', name: 'Mentoria mensal', description: 'Dois encontros por mês e suporte por WhatsApp.', priceCents: 180000 }),
          createItem({ id: 'assinatura-4', name: 'Comitê de crescimento', description: 'Reunião trimestral com indicadores e metas.', priceCents: 240000 }),
        ],
      }),
    ],
  };
  return content;
}

export function buildCuidadoSampleContent(): CardContent {
  const content = createEmptyContent('independent');
  content.businessName = 'Clínica Sereno';
  content.categoryLabel = 'Psicologia & Bem-estar';
  content.description = 'Atendimento acolhedor para ansiedade, autoestima e momentos de transição.';
  content.coverPhoto = SAMPLES.stockFlores.ref;
  content.hours = 'Seg a sex · 8h às 19h · Online e presencial';
  content.address = 'Rua das Acácias, 128 · Vila Nova';
  content.notes = 'Agendamento pelo WhatsApp · Convênios e particular';
  content.actions = withActions({
    whatsapp: { label: 'Agendar consulta', value: '(11) 98765-4321' },
    instagram: { label: 'Ver Instagram', value: '@clinicasereno' },
    location: { label: 'Como chegar' },
    website: { label: 'Agendar online', value: 'www.clinicasereno.com.br' },
  });
  content.catalog = {
    enabled: true,
    title: 'Atendimentos',
    verb: 'agendar',
    categories: [
      createCategory({
        id: 'cuidado-terapia',
        name: 'Psicoterapia',
        items: [
          createItem({ id: 'cuidado-1', name: 'Sessão individual', description: 'Encontro de 50 minutos, online ou presencial.', priceCents: 18000, photo: SAMPLES.stockFlores.ref }),
          createItem({ id: 'cuidado-2', name: 'Acompanhamento mensal', description: 'Quatro sessões com horário fixo na semana.', priceCents: 64000 }),
        ],
      }),
      createCategory({
        id: 'cuidado-avaliacao',
        name: 'Avaliações',
        items: [
          createItem({ id: 'cuidado-3', name: 'Avaliação inicial', description: 'Escuta inicial e orientação de próximos passos.', priceCents: 22000, photo: SAMPLES.stockAcademia.ref }),
        ],
      }),
    ],
  };
  return content;
}

export function buildAtelieSampleContent(): CardContent {
  const content = createEmptyContent('independent');
  content.businessName = 'Ateliê Barro & Fio';
  content.categoryLabel = 'Cerâmica & Encomendas';
  content.description = 'Peças feitas à mão, com tempo e afeto, para presentear ou decorar a sua casa.';
  content.coverPhoto = SAMPLES.stockModa.ref;
  content.hours = 'Ter a sáb · 10h às 18h · Encomendas pelo WhatsApp';
  content.address = 'Rua do Mercado, 34 · Centro';
  content.notes = 'Feito sob encomenda · Entrega no bairro';
  content.actions = withActions({
    whatsapp: { label: 'Encomendar no WhatsApp', value: '(11) 98765-4321' },
    instagram: { label: 'Ver o ateliê', value: '@barroefio' },
    location: { label: 'Visitar o ateliê' },
    custom: { label: 'Ver catálogo em PDF', value: 'www.barroefio.com.br/catalogo' },
  });
  content.catalog = {
    enabled: true,
    title: 'Encomendas',
    verb: 'pedir',
    categories: [
      createCategory({
        id: 'atelie-ceramica',
        name: 'Cerâmica',
        items: [
          createItem({ id: 'atelie-1', name: 'Jogo de xícaras', description: 'Duas xícaras esmaltadas, feitas no torno.', priceCents: 14000, photo: SAMPLES.stockBolo.ref }),
          createItem({ id: 'atelie-2', name: 'Vaso orgânico', description: 'Peça única em grês, altura de 24 cm.', priceCents: 9500 }),
        ],
      }),
      createCategory({
        id: 'atelie-presentes',
        name: 'Presentes',
        items: [
          createItem({ id: 'atelie-3', name: 'Kit presente', description: 'Caneca, pratinho e cartão escrito à mão.', priceCents: 12000, photo: SAMPLES.stockFlores.ref }),
        ],
      }),
    ],
  };
  return content;
}

export function buildRotaMovelSampleContent(): CardContent {
  const content = createEmptyContent('independent');
  content.businessName = 'Eletro Rápido 24h';
  content.categoryLabel = 'Eletricista & Reparos';
  content.description = 'Atendimento em domicílio com hora marcada para instalações, reparos e emergências.';
  content.coverPhoto = SAMPLES.stockOficina.ref;
  content.hours = 'Todos os dias · 7h às 22h';
  content.address = 'Atende em domicílio · Zona Sul e Centro';
  content.notes = 'Orçamento na hora · Pix e cartão';
  content.actions = withActions({
    whatsapp: { label: 'Chamar no WhatsApp', value: '(11) 98765-4321' },
    phone: { label: 'Ligar agora', value: '(11) 3456-7890' },
    location: { label: 'Ver área de atendimento' },
    custom: { label: 'Tabela de serviços', value: 'www.eletrorapido.com.br/servicos' },
  });
  content.catalog = {
    enabled: true,
    title: 'Serviços',
    verb: 'agendar',
    categories: [
      createCategory({
        id: 'rota-eletrica',
        name: 'Elétrica',
        items: [
          createItem({ id: 'rota-1', name: 'Instalação de chuveiro', description: 'Troca ou instalação nova com teste de segurança.', priceCents: 12000, photo: SAMPLES.stockOficina.ref }),
          createItem({ id: 'rota-2', name: 'Revisão de tomadas', description: 'Até 6 pontos revisados e identificados.', priceCents: 18000 }),
        ],
      }),
      createCategory({
        id: 'rota-reparos',
        name: 'Montagem & Reparos',
        items: [
          createItem({ id: 'rota-3', name: 'Montagem de móveis', description: 'Guarda-roupa, cômoda ou estante, com ferramentas inclusas.', priceCents: 15000, photo: SAMPLES.stockLimpeza.ref }),
          createItem({ id: 'rota-4', name: 'Pequenos reparos', description: 'Prateleiras, quadros, fechaduras e ajustes do dia a dia.', priceCents: 9000 }),
        ],
      }),
    ],
  };
  return content;
}

export function buildDigitalSampleContent(): CardContent {
  return buildPulsoSampleContent();
}

export function buildIndependentSampleContent(): CardContent {
  return buildCuidadoSampleContent();
}

export function buildSampleContent(universe: Universe, familyKey?: string): CardContent {
  if (universe === 'services') return buildServicesSampleContent();
  if (universe === 'food') {
    if (familyKey === 'cafe') return buildCafeSampleContent();
    if (familyKey === 'forno') return buildFornoSampleContent();
    return buildFoodSampleContent();
  }
  if (universe === 'digital') {
    if (familyKey === 'estudio') return buildEstudioSampleContent();
    if (familyKey === 'assinatura') return buildAssinaturaSampleContent();
    return buildPulsoSampleContent();
  }
  if (universe === 'independent') {
    if (familyKey === 'atelie') return buildAtelieSampleContent();
    if (familyKey === 'rota-movel') return buildRotaMovelSampleContent();
    return buildCuidadoSampleContent();
  }
  return buildBeautySampleContent();
}

export function buildSampleRecord(universe: Universe, familyKey: string, finishKey: string): CardRecord {
  const now = new Date().toISOString();
  return {
    id: `sample-${universe}-${familyKey}`,
    userId: 'sample',
    segment: universe,
    familyKey,
    finishKey,
    content: buildSampleContent(universe, familyKey),
    createdAt: now,
    updatedAt: now,
  };
}

/** Descrição de item com exatamente 160 caracteres (limite do esquema). */
function maxItemDescription(seed: number): string {
  const base =
    'Feito com ingredientes selecionados e cuidado em cada detalhe pra você aproveitar o melhor do bairro, com opções pra todos e um atendimento que acolhe.';
  return `${base} Opção ${String(seed).padStart(2, '0')}`;
}

const STRESS_CATEGORY_NAMES = [
  'Categoria 1: unhas e pés', // 24
  'Categoria 2: cor e corte', // 24
  'Categoria 3: maquiagens!', // 24
  'Categoria 4: combos plus', // 24
  'Categoria 5: autocuidado', // 24
  'Categoria 6: recordações', // 24
];

/**
 * Cartão de estresse com todos os campos no limite do esquema:
 * nome 40, categoria 28, descrição 120, assinatura 40, horário 80, endereço 120,
 * observações 100, 5 botões com rótulos de 24 caracteres + botão do catálogo,
 * título do catálogo 24, 6 categorias com nomes de até 24, 40 itens com nome 48,
 * descrição 160, preço máximo e foto.
 * Usado nos testes de layout para garantir que nada estoura em nenhum dos modelos do catálogo.
 */
export function buildStressContent(segment: Segment = 'beauty'): CardContent {
  const content = createEmptyContent(segment);
  content.businessName = 'Studio de Beleza e Estética Bela Vida ME'; // 40
  content.categoryLabel = 'Beleza, estética & bem-estar'; // 28
  // Texto largo/repetido no limite (120): pior caso real de quebra em linhas na capa.
  content.description =
    'Design de sites, criação de marcas, publicações de instagram, Design sites, criação de marcas, publicações de instagram!'; // 120
  content.signature = 'Feito com carinho, do jeitinho daqui né?'; // 40
  content.logo = SAMPLES.beautyMakeup.ref;
  content.coverPhoto = SAMPLES.beautyCover.ref;
  content.hours = 'De segunda a sábado das 9h às 20h, domingos com agendamento e feriados especiais'; // 80
  content.address =
    'Avenida das Palmeiras, 12345, Sala 12B, Bloco B2, Centro, Cidade Exemplo, CEP 00000-000, bem ao lado da praça principal!'; // 120
  content.notes = 'Pix, débito e crédito em 6x, estacionamento na porta, entrega no bairro e agendamento pelo WhatsApp.'; // 100
  content.actions = withActions({
    whatsapp: { label: 'Agendar pelo WhatsApp já', value: '(11) 98765-4321' }, // 24
    phone: { label: 'Ligar para a nossa loja!', value: '(11) 3456-7890' }, // 24
    instagram: { label: 'Ver nosso Instagram hoje', value: '@studio.belavida' }, // 24
    location: { label: 'Como chegar à nossa loja' }, // 24
    custom: { label: 'Tabela de preços da casa', value: 'www.studio-belavida.com.br/tabela' }, // 24
  });

  const verb = segment === 'food' ? 'pedir' : 'agendar';
  const categories = Array.from({ length: 6 }, (_, categoryIndex) => {
    const count = categoryIndex < 4 ? 7 : 6; // 7*4 + 6*2 = 40
    return createCategory({
      id: `stress-cat-${categoryIndex}`,
      name: STRESS_CATEGORY_NAMES[categoryIndex],
      items: Array.from({ length: count }, (_, itemIndex) => {
        const n = categoryIndex * 7 + itemIndex + 1;
        return createItem({
          id: `stress-item-${categoryIndex}-${itemIndex}`,
          name: `Item de exemplo ${String(n).padStart(2, '0')} bem comprido para o catálogo!`, // 48
          description: maxItemDescription(n), // 160
          priceCents: 9_999_999,
          photo: n % 2 === 0 ? SAMPLES.beautyHands.ref : SAMPLES.beautyNails.ref,
        });
      }),
    });
  });

  content.catalog = { enabled: true, title: 'Serviços, combos e mais!', verb, categories }; // 24
  return content;
}

export function buildStressRecord(segment: Segment = 'beauty', familyKey = 'editorial', finishKey = 'marfim'): CardRecord {
  const now = new Date().toISOString();
  return {
    id: 'stress-card',
    userId: 'sample',
    segment,
    familyKey,
    finishKey,
    content: buildStressContent(segment),
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Cartão curto no espírito do uso real: descrição de uma linha, informações curtas,
 * 4 botões + botão do catálogo (5 no total) e um catálogo enxuto (2 categorias).
 * Serve para conferir que a capa ocupa o espaço sem vão entre identidade e ações.
 */
export function buildShortContent(segment: Segment = 'food'): CardContent {
  const content = buildSampleContent(segmentUniverse(segment));
  content.businessName = 'Lanchonete do Gordão';
  content.categoryLabel = 'Lanchonete';
  content.description = 'Lanches artesanais feitos na hora, com ingredientes fresquinhos do bairro.';
  content.signature = null;
  content.logo = SAMPLES.beautyMakeup.ref;
  content.coverPhoto = segment === 'food' ? SAMPLES.foodCover.ref : SAMPLES.beautyCover.ref;
  content.hours = 'Seg a sáb · 18h às 23h';
  content.address = 'Rua do Bairro, 100 · Centro';
  content.notes = 'Delivery e retirada no balcão';
  content.actions = withActions({
    whatsapp: { label: 'Pedir no WhatsApp', value: '(11) 98765-4321' },
    instagram: { label: 'Ver Instagram', value: '@lanchonetedogordao' },
    location: { label: 'Como chegar' },
    custom: { label: 'Cardápio em PDF', value: 'www.lanchonetedogordao.com.br/menu' },
  });
  content.catalog = {
    enabled: true,
    title: 'Cardápio',
    verb: 'pedir',
    categories: [
      createCategory({
        id: 'short-lanches',
        name: 'Lanches',
        items: [
          createItem({
            id: 'short-1',
            name: 'X-Burguer do Gordão',
            description: 'Pão brioche, dois blends de 150g, queijo cheddar e molho da casa.',
            priceCents: 3290,
            photo: SAMPLES.foodBurger.ref,
          }),
          createItem({
            id: 'short-2',
            name: 'X-Salada',
            description: 'Blend de 150g, queijo, alface, tomate e maionese verde.',
            priceCents: 2890,
          }),
          createItem({
            id: 'short-3',
            name: 'Misto quente',
            description: 'Presunto e queijo na chapa.',
            priceCents: 1490,
          }),
        ],
      }),
      createCategory({
        id: 'short-bebidas',
        name: 'Bebidas',
        items: [
          createItem({
            id: 'short-4',
            name: 'Refrigerante lata',
            description: 'Coca-Cola, Guaraná ou Fanta laranja.',
            priceCents: 690,
          }),
          createItem({
            id: 'short-5',
            name: 'Suco de laranja',
            description: 'Feito na hora, 400 ml.',
            priceCents: 1290,
          }),
        ],
      }),
    ],
  };
  return content;
}

export function buildShortRecord(segment: Segment = 'food', familyKey = 'apetite', finishKey = 'brasa'): CardRecord {
  const now = new Date().toISOString();
  return {
    id: 'short-card',
    userId: 'sample',
    segment,
    familyKey,
    finishKey,
    content: buildShortContent(segment),
    createdAt: now,
    updatedAt: now,
  };
}

const CAPS_NAME = 'ITEM DE EXEMPLO BEM COMPRIDO PARA O CATÁLOGO!';
const CAPS_DESC_BASE =
  'FEITO COM INGREDIENTES SELECIONADOS E CUIDADO EM CADA DETALHE PRA VOCÊ APROVEITAR O MELHOR DO BAIRRO, COM OPÇÕES PRA TODOS E ATENDIMENTO QUE ACOLHE. ';

/**
 * Cartão de catálogo com texto largo em caixa alta (fonte de corpo pesada, ex.: Sora):
 * 4 categorias × 6 itens = 24 itens, nome 48, descrição 160 em maiúsculas, preço máximo e foto.
 * Pega subestimativas de altura e cortes no limite de linhas do catálogo sem estourar o teto de 24 páginas.
 */
export function buildCapsContent(segment: Segment = 'beauty'): CardContent {
  const content = createEmptyContent(segment);
  content.businessName = 'Studio Caixa Alta';
  content.categoryLabel = 'Beleza';
  content.description = 'Teste de texto largo no catálogo.';
  content.coverPhoto = SAMPLES.beautyCover.ref;
  content.logo = SAMPLES.beautyMakeup.ref;
  content.actions = withActions({ whatsapp: { label: 'Falar no WhatsApp', value: '(11) 98765-4321' } });
  // 160 caracteres (limite do esquema) em caixa alta: pior caso de quebra/linhas no catálogo.
  const description = `${CAPS_DESC_BASE}${CAPS_DESC_BASE}`.slice(0, 160);
  const categories = Array.from({ length: 4 }, (_, categoryIndex) =>
    createCategory({
      id: `caps-cat-${categoryIndex}`,
      name: `CATEGORIA ${categoryIndex + 1}`,
      items: Array.from({ length: 6 }, (_, itemIndex) => {
        const n = categoryIndex * 6 + itemIndex + 1;
        return createItem({
          id: `caps-item-${categoryIndex}-${itemIndex}`,
          name: CAPS_NAME.slice(0, 48),
          description,
          priceCents: 9_999_999,
          photo: n % 2 === 0 ? SAMPLES.beautyHands.ref : SAMPLES.beautyNails.ref,
        });
      }),
    }),
  );
  content.catalog = { enabled: true, title: 'CATÁLOGO', verb: segment === 'food' ? 'pedir' : 'agendar', categories };
  return content;
}

export function buildCapsRecord(segment: Segment = 'beauty', familyKey = 'editorial', finishKey = 'oliva'): CardRecord {
  const now = new Date().toISOString();
  return {
    id: 'caps-card',
    userId: 'sample',
    segment,
    familyKey,
    finishKey,
    content: buildCapsContent(segment),
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Cartão mínimo: só WhatsApp válido, sem informações e sem catálogo, descrição curta.
 * Serve para conferir que o herói não estica até quase a página inteira quando sobra muito espaço.
 */
export function buildMinimalContent(segment: Segment = 'beauty'): CardContent {
  const content = createEmptyContent(segment);
  content.businessName = 'Studio Íris';
  content.categoryLabel = 'Beleza';
  content.description = 'Cuidado de verdade para o seu dia a dia.';
  content.coverPhoto = segment === 'food' ? SAMPLES.foodCover.ref : SAMPLES.beautyCover.ref;
  content.logo = SAMPLES.beautyMakeup.ref;
  content.actions = withActions({ whatsapp: { label: 'Falar no WhatsApp', value: '(11) 98765-4321' } });
  return content;
}

export function buildMinimalRecord(segment: Segment = 'beauty', familyKey = 'editorial', finishKey = 'marfim'): CardRecord {
  const now = new Date().toISOString();
  return {
    id: 'minimal-card',
    userId: 'sample',
    segment,
    familyKey,
    finishKey,
    content: buildMinimalContent(segment),
    createdAt: now,
    updatedAt: now,
  };
}

export function segmentUniverse(segment: Segment): Universe {
  if (segment === 'food') return 'food';
  if (segment === 'services') return 'services';
  if (segment === 'digital') return 'digital';
  if (segment === 'independent') return 'independent';
  return 'beauty';
}

export const SAMPLE_SEGMENTS = SEGMENTS;
