import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { FaqAccordion } from '@/components/site/faq-accordion';
import { AudienceStrip } from '@/components/site/audience-strip';
import { FeaturesSpread } from '@/components/site/features-spread';
import { FinalCta } from '@/components/site/final-cta';
import { HeroLiveBuilder } from '@/components/site/hero-live-builder';
import { LandingHeader } from '@/components/site/landing-header';
import { NicheRail } from '@/components/site/niche-rail';
import { Reveal } from '@/components/site/reveal';
import { SiteFooter } from '@/components/site/site-footer';
import { Stamp } from '@/components/site/stamp';
import { StepsBand } from '@/components/site/steps-band';
import { buttonVariants } from '@/components/ui/button';
import { brand } from '@/config/brand';
import { FAMILY_COUNT, FINISHES_PER_FAMILY, MODEL_COUNT } from '@/config/site';

export const metadata: Metadata = {
  title: `${brand.name} — cartões digitais em PDF para negócios do bairro`,
  description: `Escolha entre ${MODEL_COUNT} modelos, monte seu cartão com contatos, catálogo e preços e baixe um PDF com botões clicáveis para compartilhar no WhatsApp. Grátis para começar.`,
  alternates: { canonical: '/' },
  openGraph: {
    title: `${brand.name} — seu negócio na tela de quem importa`,
    description: 'Cartões digitais em PDF com botões para WhatsApp, mapa, Instagram e catálogo com preços. Grátis para começar.',
    url: '/',
    images: [{ url: '/gallery/editorial--marfim.webp', width: 540, height: 960, alt: 'Exemplo de cartão digital do Cartão do Bairro' }],
  },
};

const FEATURES = [
  {
    title: 'Catálogo com preços e fotos',
    text: 'Serviços, hambúrgueres, bebidas ou combos organizados em categorias. Cada item pode ter foto, descrição, preço e um botão de ação.',
  },
  {
    title: 'Botões que funcionam de verdade',
    text: 'WhatsApp com mensagem pronta, ligação, Instagram, Google Maps, site, e-mail ou qualquer link. O cliente toca no PDF e acontece.',
  },
  {
    title: 'Sumário clicável no PDF',
    text: 'Quando o catálogo tem várias categorias e passa de uma página, criamos um índice que leva direto a cada seção.',
  },
  {
    title: 'Sem site, sem app, sem complicação',
    text: 'É um PDF leve, feito para abrir no celular. O cliente não instala nada e você não precisa manter página online para compartilhar.',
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
  'Serviços digitais',
  'Atende em domicílio',
  'Serviços de limpeza',
];

const FAQ = [
  {
    q: 'O cartão é um site ou um PDF?',
    a: 'É um PDF vertical, do tamanho da tela de um celular. Você baixa o arquivo e compartilha no WhatsApp, no Direct, por e-mail ou onde quiser. Os botões e o sumário do catálogo são links clicáveis de verdade dentro do PDF. Se quiser, também publica uma página web com o mesmo conteúdo.',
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
    title: 'Escolha o modelo',
    text: `Diga o seu ramo e veja os modelos sugeridos. São ${FAMILY_COUNT} famílias com ${FINISHES_PER_FAMILY} acabamentos cada, todas editáveis depois.`,
  },
  {
    title: 'Conte sobre o seu negócio',
    text: 'Preencha nome, logo ou foto, botões de contato, catálogo com preços e horário. A prévia mostra tudo acontecendo em tempo real.',
  },
  {
    title: 'Baixe e compartilhe',
    text: 'Baixe o PDF e envie para os seus clientes. O arquivo sai com letras nítidas, links clicáveis e páginas no formato 9:16.',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-dvh overflow-x-hidden bg-paper text-ink">
      <LandingHeader />

      <main>
        {/* HERO */}
        <section className="relative border-b-2 border-ink">
          <div className="container-page grid gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] lg:items-center lg:gap-12 lg:py-16">
            <div className="relative">
              <div className="flex flex-wrap items-center gap-3">
                <Stamp label="Cartão digital do bairro" tone="vermilion" />
                <span className="text-[12px] font-bold uppercase tracking-[0.14em] text-muted">
                  {FAMILY_COUNT} famílias · {MODEL_COUNT} modelos
                </span>
              </div>

              <h1 className="mt-5 font-display text-[46px] font-semibold leading-[0.96] tracking-[-0.04em] text-ink text-balance sm:text-[62px] lg:text-[68px]">
                Seu negócio na tela de{' '}
                <span className="relative inline-block text-accent">
                  quem importa.
                  <svg
                    className="absolute -bottom-2 left-0 h-3 w-full text-vermilion"
                    viewBox="0 0 240 12"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path d="M2 8C60 2 160 2 238 6" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                  </svg>
                </span>
              </h1>

              <p className="mt-7 max-w-[48ch] text-[17px] leading-relaxed text-muted sm:text-[18px]">
                Escolha entre {MODEL_COUNT} modelos, monte seu cartão com contatos, catálogo e preços e baixe um PDF com botões clicáveis para compartilhar no WhatsApp. Grátis para começar.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link href="/criar-conta" className={buttonVariants({ size: 'lg' })}>
                  Criar meu cartão grátis <ArrowRight aria-hidden="true" />
                </Link>
                <Link
                  href="/modelos"
                  className="inline-flex h-13 items-center justify-center rounded-xl border-2 border-ink bg-surface px-5 text-[15px] font-extrabold text-ink shadow-[3px_3px_0_var(--color-ink)] transition hover:bg-paper-strong active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
                >
                  Ver os {MODEL_COUNT} modelos
                </Link>
              </div>

              <p className="mt-5 text-[13px] font-semibold text-muted">
                Sem cartão de crédito · PDF 9:16 com links · Página web inclusa
              </p>
            </div>

            <HeroLiveBuilder />
          </div>
        </section>

        <StepsBand steps={STEPS} />

        {/* VITRINE */}
        <section id="modelos" className="scroll-mt-24 border-y-2 border-ink bg-surface py-16 sm:py-20">
          <div className="container-page">
            <div className="grid gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-end">
              <div>
                <p className="text-[12px] font-extrabold uppercase tracking-[0.18em] text-vermilion">Vitrine de modelos</p>
                <h2 className="mt-3 font-display text-[38px] font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-[46px]">
                  {FAMILY_COUNT} estilos diferentes. {MODEL_COUNT} cartões.
                </h2>
              </div>
              <p className="max-w-[52ch] text-[15.5px] leading-relaxed text-muted lg:pb-1">
                Capas reais geradas pelos próprios modelos. Escolha um nicho para filtrar a vitrine e leve o modelo direto para o seu cadastro.
              </p>
            </div>

            <div className="mt-8">
              <NicheRail />
            </div>
          </div>
        </section>

        <FeaturesSpread features={FEATURES} />

        <AudienceStrip items={AUDIENCE} />

        {/* DÚVIDAS */}
        <section id="duvidas" className="scroll-mt-24 py-16 sm:py-20">
          <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div>
              <p className="text-[12px] font-extrabold uppercase tracking-[0.18em] text-vermilion">Perguntas frequentes</p>
              <h2 className="mt-3 font-display text-[38px] font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-[44px]">
                Tudo o que você precisa saber antes de montar.
              </h2>
              <p className="mt-4 max-w-[36ch] text-[15px] leading-relaxed text-muted">
                Ficou alguma dúvida?{' '}
                <a href={`mailto:${brand.supportEmail}`} className="font-bold text-accent underline decoration-accent/40 underline-offset-4">
                  Fale com a gente
                </a>
                .
              </p>
            </div>
            <Reveal>
              <FaqAccordion items={FAQ} />
            </Reveal>
          </div>
        </section>

        <FinalCta />
      </main>

      <SiteFooter />
    </div>
  );
}
