import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Clock3,
  Layers,
  MousePointerClick,
  Palette,
  Share2,
  Sparkles,
  Store,
  UtensilsCrossed,
  WifiOff,
} from 'lucide-react';
import { Logo } from '@/components/brand/logo';
import { buttonVariants } from '@/components/ui/button';
import { brand } from '@/config/brand';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: `${brand.name} — cartões digitais em PDF para negócios do bairro`,
  description:
    'Escolha entre 48 modelos, monte seu cartão com contatos, catálogo e preços e baixe um PDF com botões clicáveis para compartilhar no WhatsApp. Grátis para começar.',
  alternates: { canonical: '/' },
  openGraph: {
    title: `${brand.name} — seu negócio na tela de quem importa`,
    description: 'Cartões digitais em PDF com botões para WhatsApp, mapa, Instagram e catálogo com preços. Grátis para começar.',
    url: '/',
    images: [{ url: '/gallery/editorial--marfim.webp', width: 540, height: 960, alt: 'Exemplo de cartão digital do Cartão do Bairro' }],
  },
};

const SHOWCASE = [
  {
    title: 'Beleza e estética',
    copy: 'Delicado, sofisticado ou moderno: o cartão acompanha o cuidado que você vende.',
    models: [
      { file: 'editorial--marfim', label: 'Editorial Marfim' },
      { file: 'noir--onyx', label: 'Noir Onyx' },
      { file: 'delicado--lilas', label: 'Delicado Lilás' },
      { file: 'cristal--lavanda', label: 'Cristal Lavanda' },
    ],
  },
  {
    title: 'Serviços do bairro',
    copy: 'Claro, direto e cheio de confiança para oficina, assistência técnica e o que mais você resolve.',
    models: [
      { file: 'confianca--marinheiro', label: 'Confiança Marinheiro' },
      { file: 'rota--laranja', label: 'Rota Laranja' },
      { file: 'bairro--amarelo', label: 'Bairro Amarelo' },
      { file: 'tecnico--petroleo', label: 'Técnico Petróleo' },
    ],
  },
  {
    title: 'Alimentação',
    copy: 'Dá fome só de olhar: foto em destaque, menu organizado e botão de pedido no WhatsApp.',
    models: [
      { file: 'urbano--mostarda', label: 'Urbano Mostarda' },
      { file: 'apetite--brasa', label: 'Apetite Brasa' },
      { file: 'cafe--coado', label: 'Café Coado' },
      { file: 'forno--terracota', label: 'Forno Terracota' },
    ],
  },
];

const FEATURES = [
  {
    icon: BookOpen,
    title: 'Catálogo com preços e fotos',
    text: 'Serviços, hambúrgueres, bebidas ou combos organizados em categorias. Cada item pode ter foto, descrição, preço e um botão de ação.',
  },
  {
    icon: MousePointerClick,
    title: 'Botões que funcionam de verdade',
    text: 'WhatsApp com mensagem pronta, ligação, Instagram, Google Maps, site, e-mail ou qualquer link. O cliente toca no PDF e acontece.',
  },
  {
    icon: Layers,
    title: 'Sumário clicável no PDF',
    text: 'Quando o catálogo tem várias categorias e passa de uma página, criamos um índice que leva direto a cada seção.',
  },
  {
    icon: WifiOff,
    title: 'Sem site, sem app, sem complicação',
    text: 'É um PDF leve, feito para abrir no celular. O cliente não instala nada e você não precisa manter página online.',
  },
];

const AUDIENCE = [
  'Manicure',
  'Barbearia',
  'Oficina',
  'Lanchonete',
  'Pizzaria',
  'Pet shop',
  'Cafeteria',
  'Eletricista',
  'Estúdio de estética',
  'Doceria',
  'Assistência técnica',
  'Delivery',
  'Salão de cabelo',
  'Serviços de limpeza',
];

const FAQ = [
  {
    q: 'O cartão é um site ou um PDF?',
    a: 'É um PDF vertical, do tamanho da tela de um celular. Você baixa o arquivo e compartilha no WhatsApp, no Direct, por e-mail ou onde quiser. Os botões e o sumário do catálogo são links clicáveis de verdade dentro do PDF.',
  },
  {
    q: 'Meu cliente precisa instalar algum aplicativo?',
    a: 'Não. Ele abre o PDF no celular ou no computador e toca nos botões. Para pedir ou agendar, o WhatsApp abre com uma mensagem pronta citando o item que ele escolheu.',
  },
  {
    q: 'Preciso ter logo ou fotos profissionais?',
    a: 'Não. Se você não enviar logo, criamos um monograma com as iniciais do seu negócio. Sem foto de capa, o modelo usa uma arte gráfica própria. O cartão fica bonito mesmo começando do zero.',
  },
  {
    q: 'Consigo trocar de modelo depois de pronto?',
    a: 'Sim. O conteúdo (textos, botões, catálogo e informações) fica guardado. Você pode trocar a família de layout ou o acabamento quantas vezes quiser e baixar o PDF de novo.',
  },
  {
    q: 'Como funciona o catálogo com pedidos?',
    a: 'Você cadastra categorias e itens, com preço e foto opcionais. Em cada item, o botão “Pedir” ou “Agendar” abre o seu WhatsApp com uma mensagem que já cita o nome e o preço do item. O pedido chega como uma conversa normal, do jeito que você já atende.',
  },
  {
    q: 'Quanto custa?',
    a: 'Nesta fase, criar cartões é gratuito. Você cria sua conta, monta quantos cartões quiser dentro do limite da conta e baixa os PDFs sem pagar nada. Quando a vitrine do bairro for lançada, o Cartão do Bairro passa a ser um benefício para quem assinar o plano.',
  },
];

const STEPS = [
  {
    icon: Store,
    title: 'Escolha o modelo',
    text: 'Diga o seu ramo e veja os modelos sugeridos. São 12 famílias com 4 acabamentos cada, todas editáveis depois.',
  },
  {
    icon: Palette,
    title: 'Conte sobre o seu negócio',
    text: 'Preencha nome, logo ou foto, botões de contato, catálogo com preços e horário. A prévia mostra tudo acontecendo em tempo real.',
  },
  {
    icon: Share2,
    title: 'Baixe e compartilhe',
    text: 'Baixe o PDF e envie para os seus clientes. O arquivo sai com letras nítidas, links clicáveis e páginas no formato 9:16.',
  },
];

function SectionEyebrow({ children, tone = 'accent' }: { children: React.ReactNode; tone?: 'accent' | 'light' }) {
  return (
    <p className={cn('text-[12px] font-bold uppercase tracking-[0.16em]', tone === 'light' ? 'text-sun' : 'text-accent')}>{children}</p>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-dvh overflow-x-clip bg-paper">
      <header className="sticky top-0 z-40 border-b border-line/60 bg-paper/85 backdrop-blur-xl">
        <div className="container-page flex h-[72px] items-center justify-between gap-4">
          <Logo />
          <nav aria-label="Navegação da página inicial" className="hidden items-center gap-7 md:flex">
            <a href="#como-funciona" className="text-sm font-semibold text-muted transition hover:text-ink">
              Como funciona
            </a>
            <a href="#modelos" className="text-sm font-semibold text-muted transition hover:text-ink">
              Modelos
            </a>
            <a href="#recursos" className="text-sm font-semibold text-muted transition hover:text-ink">
              O que tem no cartão
            </a>
            <a href="#duvidas" className="text-sm font-semibold text-muted transition hover:text-ink">
              Dúvidas
            </a>
          </nav>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link href="/entrar" className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'hidden sm:inline-flex')}>
              Entrar
            </Link>
            <Link href="/criar-conta" className={buttonVariants({ size: 'sm' })}>
              Criar cartão grátis
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="absolute -right-40 -top-36 size-[620px] rounded-full bg-accent-soft/70 blur-3xl" />
            <div className="absolute -left-48 top-64 size-[420px] rounded-full bg-sun/20 blur-3xl" />
            <div
              className="absolute inset-0 opacity-[0.45] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]"
              style={{ backgroundImage: 'radial-gradient(rgba(30,27,23,0.11) 1px, transparent 1.2px)', backgroundSize: '22px 22px' }}
            />
          </div>

          <div className="container-page relative grid items-center gap-12 pb-14 pt-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8 lg:pb-24 lg:pt-20">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-accent/15 bg-surface/80 px-3.5 py-2 text-[12.5px] font-semibold text-accent-strong shadow-sm backdrop-blur">
                <Sparkles className="size-4 text-sun" aria-hidden="true" />
                Cartões digitais para negócios do bairro
              </span>
              <h1 className="mt-6 font-display text-[46px] font-semibold leading-[0.98] tracking-[-0.035em] text-ink text-balance sm:text-[62px] lg:text-[72px]">
                Seu negócio na tela de quem{' '}
                <span className="relative inline-block whitespace-nowrap text-accent">
                  importa.
                  <svg className="absolute -bottom-2 left-0 h-3 w-full text-sun" viewBox="0 0 220 14" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M4 9C48 3 120 2 216 7" stroke="currentColor" strokeWidth="5" strokeLinecap="round" fill="none" />
                  </svg>
                </span>
              </h1>
              <p className="mt-7 max-w-[50ch] text-[17px] leading-relaxed text-muted sm:text-[18px]">
                Monte um cartão digital bonito com seus contatos, serviços e menu. Baixe em PDF e compartilhe no WhatsApp — com botões que abrem a conversa, o mapa e o seu catálogo.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link href="/criar-conta" className={buttonVariants({ size: 'lg' })}>
                  Criar meu cartão grátis <ArrowRight aria-hidden="true" />
                </Link>
                <a href="#modelos" className={buttonVariants({ variant: 'secondary', size: 'lg' })}>
                  Ver os 48 modelos
                </a>
              </div>

              <ul className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium text-muted">
                {['Grátis para começar', 'Sem cartão de crédito', 'Pronto em minutos'].map((item) => (
                  <li key={item} className="flex items-center gap-1.5">
                    <Check className="size-4 text-accent" aria-hidden="true" /> {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mx-auto h-[440px] w-full max-w-[540px] sm:h-[520px] lg:h-[590px]" aria-hidden="true">
              <div className="absolute left-1/2 top-1/2 size-[390px] -translate-x-1/2 -translate-y-1/2 rounded-full border-[56px] border-accent-soft/60 sm:size-[470px]" />
              <img
                src="/gallery/bairro--amarelo.webp"
                alt=""
                className="absolute left-[1%] top-[15%] w-[41%] -rotate-[9deg] rounded-[20px] shadow-[0_30px_50px_-28px_rgba(30,27,23,0.55)] sm:left-[3%] lg:left-[2%]"
              />
              <img
                src="/gallery/forno--terracota.webp"
                alt=""
                className="absolute right-[0%] top-[18%] w-[41%] rotate-[8deg] rounded-[20px] shadow-[0_30px_50px_-28px_rgba(30,27,23,0.55)] sm:right-[2%]"
              />
              <img
                src="/gallery/editorial--marfim.webp"
                alt="Exemplo de cartão digital do Studio Íris, modelo Editorial Marfim"
                className="absolute left-1/2 top-1/2 z-10 w-[49%] -translate-x-1/2 -translate-y-1/2 rotate-[2deg] rounded-[24px] shadow-[0_44px_70px_-30px_rgba(30,27,23,0.65)]"
              />

              <div className="absolute left-[2%] top-[4%] z-20 flex -rotate-2 items-center gap-2.5 rounded-2xl border border-line bg-surface px-3.5 py-2.5 shadow-card sm:left-[0%]">
                <span className="flex size-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <MousePointerClick className="size-4" aria-hidden="true" />
                </span>
                <span className="text-[12px] font-bold leading-tight text-ink">
                  PDF com botões
                  <span className="block text-[11px] font-medium text-muted">clicáveis de verdade</span>
                </span>
              </div>
              <div className="absolute bottom-[4%] right-[0%] z-20 flex rotate-2 items-center gap-2.5 rounded-2xl border border-line bg-surface px-3.5 py-2.5 shadow-card sm:right-[1%]">
                <span className="flex size-9 items-center justify-center rounded-xl bg-sun/30 text-[#7a560c]">
                  <BookOpen className="size-4" aria-hidden="true" />
                </span>
                <span className="text-[12px] font-bold leading-tight text-ink">
                  Catálogo com preços
                  <span className="block text-[11px] font-medium text-muted">e pedido no WhatsApp</span>
                </span>
              </div>
            </div>
          </div>

          <div className="container-page relative pb-12">
            <dl className="grid grid-cols-3 divide-x divide-line rounded-[26px] border border-line bg-surface/80 px-2 py-5 shadow-card backdrop-blur sm:px-4">
              {[
                { value: '48', label: 'modelos prontos' },
                { value: '12', label: 'famílias visuais' },
                { value: 'R$ 0', label: 'para começar' },
              ].map((stat) => (
                <div key={stat.label} className="px-3 text-center sm:px-6">
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="font-display text-[32px] font-semibold leading-none tracking-[-0.03em] text-ink sm:text-[40px]">{stat.value}</dd>
                  <dd className="mt-1.5 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted sm:text-[12.5px]">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* COMO FUNCIONA */}
        <section id="como-funciona" className="scroll-mt-24 py-16 sm:py-20">
          <div className="container-page">
            <div className="max-w-2xl">
              <SectionEyebrow>Do zero ao PDF em três passos</SectionEyebrow>
              <h2 className="mt-3 font-display text-[36px] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[46px]">
                Você não precisa saber design. Só precisa contar o que faz.
              </h2>
              <p className="mt-4 text-[16px] leading-relaxed text-muted">
                Os modelos já foram desenhados por gente que entende de tipografia, cor e hierarquia. O seu trabalho é escolher um com a sua cara e preencher os campos.
              </p>
            </div>

            <ol className="mt-10 grid gap-5 md:grid-cols-3">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <li key={step.title} className="relative flex flex-col rounded-[28px] border border-line bg-surface p-6 shadow-card sm:p-7">
                    <div className="flex items-center justify-between">
                      <span className="flex size-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <span className="font-display text-[44px] font-semibold leading-none tracking-[-0.04em] text-ink/10">0{index + 1}</span>
                    </div>
                    <h3 className="mt-5 font-display text-[24px] font-semibold leading-tight tracking-[-0.015em] text-ink">{step.title}</h3>
                    <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{step.text}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        {/* MODELOS */}
        <section id="modelos" className="relative scroll-mt-24 overflow-hidden bg-ink py-16 text-paper sm:py-20">
          <div
            className="pointer-events-none absolute inset-0 opacity-30"
            aria-hidden="true"
            style={{ backgroundImage: 'radial-gradient(rgba(245,240,231,0.2) 1px, transparent 1.2px)', backgroundSize: '24px 24px' }}
          />
          <div className="pointer-events-none absolute -right-40 top-10 size-[460px] rounded-full bg-accent/50 blur-3xl" aria-hidden="true" />

          <div className="container-page relative">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <SectionEyebrow tone="light">Escolha e exclusividade de verdade</SectionEyebrow>
                <h2 className="mt-3 font-display text-[36px] font-semibold leading-[1.05] tracking-[-0.03em] text-paper sm:text-[46px]">
                  Doze estilos diferentes. Quatro acabamentos para cada um.
                </h2>
                <p className="mt-4 text-[16px] leading-relaxed text-paper/70">
                  Cada família tem estrutura própria — foto, tipografia e composição mudam de verdade. O acabamento troca a paleta, as fontes e os detalhes. Dá para chegar perto de 50 combinações únicas.
                </p>
              </div>
              <Link href="/criar-conta" className={cn(buttonVariants({ variant: 'sun', size: 'lg' }), 'shrink-0')}>
                Escolher o meu modelo <ArrowRight aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-12 space-y-12">
              {SHOWCASE.map((group) => (
                <div key={group.title}>
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                    <h3 className="font-display text-[24px] font-semibold tracking-[-0.015em] text-paper">{group.title}</h3>
                    <p className="max-w-xl text-[13.5px] leading-relaxed text-paper/60">{group.copy}</p>
                  </div>
                  <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
                    {group.models.map((model) => (
                      <li key={model.file}>
                        <Link href="/criar-conta" className="group block" aria-label={`Usar o modelo ${model.label}`}>
                          <span className="block overflow-hidden rounded-[20px] border border-white/10 bg-white/5 shadow-[0_24px_44px_-26px_rgba(0,0,0,0.8)]">
                            <img
                              src={`/gallery/${model.file}.webp`}
                              alt={`Modelo ${model.label}`}
                              width={540}
                              height={960}
                              loading="lazy"
                              className="aspect-[9/16] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                            />
                          </span>
                          <span className="mt-2.5 flex items-center justify-between gap-2 px-0.5 text-[13px] font-semibold text-paper/85">
                            {model.label}
                            <ArrowRight className="size-3.5 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-60" aria-hidden="true" />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <p className="mt-10 text-center text-[13px] text-paper/55">
              Estes são só 12 dos 48 modelos. Todos ficam liberados para você escolher na galeria.
            </p>
          </div>
        </section>

        {/* RECURSOS */}
        <section id="recursos" className="scroll-mt-24 py-16 sm:py-20">
          <div className="container-page grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="relative mx-auto w-full max-w-[380px]">
              <div className="absolute -inset-6 -z-10 rounded-[48px] bg-accent-soft/70 blur-2xl" aria-hidden="true" />
              <img
                src="/gallery/apetite--brasa.webp"
                alt="Exemplo de cartão com foto de hambúrguer, botões de contato e menu"
                className="w-full rotate-[-2deg] rounded-[28px] shadow-float"
              />
              <div className="absolute -bottom-5 -right-4 flex rotate-2 items-center gap-2.5 rounded-2xl border border-line bg-surface px-3.5 py-3 shadow-card sm:-right-8">
                <span className="flex size-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <UtensilsCrossed className="size-4" aria-hidden="true" />
                </span>
                <span className="text-[12px] font-bold leading-tight text-ink">
                  Menu completo
                  <span className="block text-[11px] font-medium text-muted">Cada item pede no WhatsApp</span>
                </span>
              </div>
            </div>

            <div>
              <SectionEyebrow>Muito além de um cartão de visitas</SectionEyebrow>
              <h2 className="mt-3 font-display text-[36px] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[46px]">
                Um PDF leve. Muita coisa acontecendo.
              </h2>
              <p className="mt-4 max-w-[52ch] text-[16px] leading-relaxed text-muted">
                O cliente abre no celular e resolve tudo sem sair do arquivo: fala com você, vê onde fica e escolhe o que quer pedir.
              </p>

              <ul className="mt-8 space-y-6">
                {FEATURES.map((feature) => {
                  const Icon = feature.icon;
                  return (
                    <li key={feature.title} className="flex gap-4">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-surface text-accent shadow-card">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <span>
                        <span className="block font-display text-[21px] font-semibold leading-tight tracking-[-0.01em] text-ink">{feature.title}</span>
                        <span className="mt-1 block max-w-[56ch] text-[14px] leading-relaxed text-muted">{feature.text}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>

        {/* PARA QUEM É */}
        <section className="border-y border-line bg-surface/60 py-14">
          <div className="container-page">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-md">
                <SectionEyebrow>Feito para quem vive do bairro</SectionEyebrow>
                <h2 className="mt-2 font-display text-[30px] font-semibold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[34px]">
                  Se o seu negócio atende gente perto, o cartão fala a língua.
                </h2>
              </div>
              <ul className="flex max-w-2xl flex-wrap gap-2">
                {AUDIENCE.map((item) => (
                  <li key={item} className="rounded-full border border-line bg-paper px-3.5 py-2 text-[13px] font-semibold text-ink/80">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="duvidas" className="scroll-mt-24 py-16 sm:py-20">
          <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <SectionEyebrow>Perguntas frequentes</SectionEyebrow>
              <h2 className="mt-3 font-display text-[36px] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[42px]">
                Ainda com uma dúvida? A gente responde.
              </h2>
              <p className="mt-4 max-w-[36ch] text-[15px] leading-relaxed text-muted">
                E se faltar alguma coisa, é só chamar no e-mail{' '}
                <a href={`mailto:${brand.supportEmail}`} className="font-semibold text-accent underline decoration-accent/30 underline-offset-4">
                  {brand.supportEmail}
                </a>
                .
              </p>
              <Link href="/criar-conta" className={cn(buttonVariants({ size: 'lg' }), 'mt-7')}>
                Criar meu cartão grátis <ArrowRight aria-hidden="true" />
              </Link>
            </div>

            <div className="space-y-3">
              {FAQ.map((item, index) => (
                <details
                  key={item.q}
                  className="group rounded-[22px] border border-line bg-surface px-5 shadow-[0_10px_24px_-22px_rgba(30,27,23,0.4)] open:shadow-card sm:px-6"
                  open={index === 0}
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left font-display text-[20px] font-semibold leading-snug tracking-[-0.01em] text-ink [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-paper text-muted transition group-open:rotate-180 group-open:bg-accent-soft group-open:text-accent">
                      <ChevronDown className="size-4" aria-hidden="true" />
                    </span>
                  </summary>
                  <p className="pb-5 pr-10 text-[14.5px] leading-relaxed text-muted">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="pb-16 sm:pb-20">
          <div className="container-page">
            <div className="relative overflow-hidden rounded-[36px] bg-accent-strong px-6 py-12 text-white sm:px-12 sm:py-16">
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                <div className="absolute -right-24 -top-24 size-[380px] rounded-full bg-[#2f7f68] opacity-60 blur-3xl" />
                <div className="absolute -bottom-28 left-1/3 size-[320px] rounded-full bg-sun/25 blur-3xl" />
                <div className="absolute right-10 top-1/2 hidden -translate-y-1/2 rotate-6 items-center gap-6 lg:flex">
                  <img src="/gallery/editorial--rosa.webp" alt="" className="w-44 rounded-2xl opacity-90 shadow-2xl" />
                  <img src="/gallery/confianca--marinheiro.webp" alt="" className="-mt-16 w-48 -rotate-6 rounded-2xl shadow-2xl" />
                </div>
              </div>

              <div className="relative max-w-xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[12px] font-semibold text-white/85">
                  <Clock3 className="size-3.5 text-sun" aria-hidden="true" /> Leva menos tempo que preparar um story
                </span>
                <h2 className="mt-5 font-display text-[36px] font-semibold leading-[1.03] tracking-[-0.03em] text-balance sm:text-[46px]">
                  Seu próximo cliente pode estar a um toque de distância.
                </h2>
                <p className="mt-4 max-w-[46ch] text-[15.5px] leading-relaxed text-white/75">
                  Crie sua conta grátis, escolha um modelo e tenha o seu cartão digital pronto para compartilhar hoje mesmo.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link href="/criar-conta" className={buttonVariants({ variant: 'sun', size: 'lg' })}>
                    Criar meu cartão grátis <ArrowRight aria-hidden="true" />
                  </Link>
                  <Link href="/entrar" className="inline-flex h-13 items-center justify-center rounded-full border border-white/25 px-6 text-[15px] font-semibold text-white transition hover:bg-white/10">
                    Já tenho conta
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface/60">
        <div className="container-page flex flex-col gap-8 py-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-3 text-[13.5px] leading-relaxed text-muted">
              Cartões digitais em PDF para negócios do bairro. Simples de montar, bonito de compartilhar.
            </p>
          </div>
          <nav aria-label="Links do rodapé" className="grid grid-cols-2 gap-x-12 gap-y-2.5 text-sm sm:grid-cols-3">
            <div className="flex flex-col gap-2.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted/70">Produto</span>
              <Link href="/criar-conta" className="font-medium text-ink/80 hover:text-accent">
                Criar conta grátis
              </Link>
              <Link href="/entrar" className="font-medium text-ink/80 hover:text-accent">
                Entrar
              </Link>
              <a href="#modelos" className="font-medium text-ink/80 hover:text-accent">
                Modelos
              </a>
            </div>
            <div className="flex flex-col gap-2.5">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted/70">Legal</span>
              <Link href="/termos" className="font-medium text-ink/80 hover:text-accent">
                Termos de uso
              </Link>
              <Link href="/privacidade" className="font-medium text-ink/80 hover:text-accent">
                Privacidade
              </Link>
              <a href={`mailto:${brand.supportEmail}`} className="font-medium text-ink/80 hover:text-accent">
                Falar com a gente
              </a>
            </div>
          </nav>
        </div>
        <div className="border-t border-line/70">
          <div className="container-page flex flex-col gap-2 py-5 text-[12px] text-muted sm:flex-row sm:items-center sm:justify-between">
            <span>© {new Date().getFullYear()} {brand.name}. Feito para negócios do bairro.</span>
            <span>Um serviço oferecido pela sua vitrine do bairro.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
