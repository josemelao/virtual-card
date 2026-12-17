export const brand = {
  name: 'Cartão do Bairro',
  shortName: 'Cartão do Bairro',
  tagline: 'Seu negócio na tela de quem importa.',
  description:
    'Crie um cartão digital bonito, com seus contatos, serviços e cardápio, e compartilhe em PDF direto no celular do seu cliente.',
  supportEmail: 'contato@cartaodobairro.com.br',
  locale: 'pt-BR',
  /** Marca provisória: quando a vitrine for batizada, basta trocar estes valores. */
  provisional: true,
} as const;

export function getSiteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
}
