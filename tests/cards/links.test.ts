import { describe, expect, it } from 'vitest';
import {
  buildItemWhatsAppMessage,
  buildMainWhatsAppMessage,
  buildMapsHref,
  buildWhatsAppHref,
  formatBrPhone,
  normalizeBrPhone,
  normalizeEmail,
  normalizeHttpUrl,
  normalizeInstagram,
  resolveQuickAction,
} from '@/features/cards/links';
import { formatPrice, priceInputToCents, centsToPriceInput, buildPdfFilename, slugifyFilename } from '@/features/cards/format';
import { createEmptyContent, createItem } from '@/features/cards/defaults';

describe('normalizeBrPhone', () => {
  it('aceita celular com DDD e adiciona o DDI 55', () => {
    expect(normalizeBrPhone('(11) 91234-5678')).toEqual({ ok: true, digits: '5511912345678' });
  });

  it('aceita fixo de 10 dígitos', () => {
    expect(normalizeBrPhone('11 3456-7890')).toEqual({ ok: true, digits: '551134567890' });
  });

  it('aceita número já com +55', () => {
    expect(normalizeBrPhone('+55 (21) 99876-5432')).toEqual({ ok: true, digits: '5521998765432' });
  });

  it('recusa DDD começando em zero, celular sem nono dígito e curto demais', () => {
    expect(normalizeBrPhone('01 91234-5678').ok).toBe(false);
    expect(normalizeBrPhone('11 81234-5678').ok).toBe(false);
    expect(normalizeBrPhone('11 3456-789').ok).toBe(false);
    expect(normalizeBrPhone('').ok).toBe(false);
  });

  it('formata o número brasileiro para exibição', () => {
    expect(formatBrPhone('5511912345678')).toBe('+55 (11) 91234-5678');
  });
});

describe('links de ação', () => {
  it('monta WhatsApp com mensagem codificada', () => {
    const href = buildWhatsAppHref('5511912345678', 'Olá, quero agendar!');
    expect(href).toBe('https://wa.me/5511912345678?text=Ol%C3%A1%2C%20quero%20agendar!');
  });

  it('monta link do Google Maps a partir do endereço', () => {
    expect(buildMapsHref('Rua das Flores, 123 - Centro')).toBe(
      'https://www.google.com/maps/search/?api=1&query=Rua%20das%20Flores%2C%20123%20-%20Centro',
    );
  });

  it('normaliza Instagram com @, usuário ou URL', () => {
    expect(normalizeInstagram('@studio.iris')).toEqual({ ok: true, username: 'studio.iris', href: 'https://instagram.com/studio.iris' });
    expect(normalizeInstagram('https://www.instagram.com/studio_iris/?hl=pt')).toEqual({
      ok: true,
      username: 'studio_iris',
      href: 'https://instagram.com/studio_iris',
    });
    expect(normalizeInstagram('https://outro.site/studio').ok).toBe(false);
    expect(normalizeInstagram('nome com espaço').ok).toBe(false);
  });

  it('normaliza URLs http(s) e recusa esquemas perigosos', () => {
    expect(normalizeHttpUrl('www.exemplo.com.br')).toEqual({ ok: true, href: 'https://www.exemplo.com.br/' });
    expect(normalizeHttpUrl('https://exemplo.com/card?x=1')).toEqual({ ok: true, href: 'https://exemplo.com/card?x=1' });
    expect(normalizeHttpUrl('javascript:alert(1)').ok).toBe(false);
    expect(normalizeHttpUrl('data:text/html,oi').ok).toBe(false);
    expect(normalizeHttpUrl('sem-ponto').ok).toBe(false);
    expect(normalizeHttpUrl('').ok).toBe(false);
  });

  it('valida e-mail', () => {
    expect(normalizeEmail('contato@studio.com')).toEqual({ ok: true, email: 'contato@studio.com', href: 'mailto:contato@studio.com' });
    expect(normalizeEmail('invalido').ok).toBe(false);
    expect(normalizeEmail('a@b').ok).toBe(false);
  });
});

describe('mensagens prontas', () => {
  it('monta a mensagem principal sem depender de artigo de gênero', () => {
    expect(buildMainWhatsAppMessage('Studio Íris')).toBe(
      'Olá! Vim pelo cartão digital — Studio Íris. Gostaria de mais informações.',
    );
  });

  it('monta a mensagem do item com verbo e preço', () => {
    const item = createItem({ name: 'Alongamento em gel', priceCents: 12000 });
    expect(
      buildItemWhatsAppMessage({ businessName: 'Studio Íris', verb: 'agendar', item }),
    ).toBe('Olá! Vim pelo cartão digital — Studio Íris. Gostaria de agendar: Alongamento em gel (R$ 120,00).');
  });

  it('monta a mensagem de pedido sem preço quando o preço é opcional', () => {
    const item = createItem({ name: 'Pizza calabresa', priceCents: null });
    expect(
      buildItemWhatsAppMessage({ businessName: 'Forno da Praça', verb: 'pedir', item }),
    ).toBe('Olá! Vim pelo cartão digital — Forno da Praça. Gostaria de pedir: Pizza calabresa.');
  });
});

describe('resolveQuickAction', () => {
  const base = { ...createEmptyContent('beauty'), businessName: 'Studio Íris', address: 'Rua A, 10' };

  it('resolve WhatsApp, telefone, Instagram, localização, site, e-mail e link livre', () => {
    const cases = [
      ['whatsapp', '11 91234-5678', 'https://wa.me/5511912345678?text='],
      ['phone', '11 3456-7890', 'tel:+551134567890'],
      ['instagram', '@studio.iris', 'https://instagram.com/studio.iris'],
      ['location', '', 'https://www.google.com/maps/search/?api=1&query=Rua%20A%2C%2010'],
      ['website', 'studio.com', 'https://studio.com/'],
      ['email', 'oi@studio.com', 'mailto:oi@studio.com'],
      ['custom', 'linktr.ee/studio', 'https://linktr.ee/studio'],
    ] as const;

    for (const [type, value, expected] of cases) {
      const result = resolveQuickAction({ type, enabled: true, label: 'Botão', value }, base);
      expect(result.ok, type).toBe(true);
      if (result.ok) expect(result.href.startsWith(expected)).toBe(true);
    }
  });

  it('usa o rótulo padrão quando o rótulo está vazio', () => {
    const result = resolveQuickAction({ type: 'phone', enabled: true, label: '  ', value: '11 3456-7890' }, base);
    expect(result.ok && result.label).toBe('Ligar agora');
  });

  it('explica o erro de localização sem endereço', () => {
    const result = resolveQuickAction({ type: 'location', enabled: true, label: 'Como chegar', value: '' }, { ...base, address: '' });
    expect(result).toEqual({ ok: false, error: 'Informe o endereço para o botão de localização abrir o mapa.' });
  });

  it('recusa link livre com esquema perigoso', () => {
    const result = resolveQuickAction({ type: 'custom', enabled: true, label: 'Abrir', value: 'javascript:alert(1)' }, base);
    expect(result.ok).toBe(false);
  });
});

describe('formatação', () => {
  it('formata centavos em reais com espaço comum', () => {
    expect(formatPrice(12000)).toBe('R$ 120,00');
    expect(formatPrice(0)).toBe('R$ 0,00');
  });

  it('converte entrada mascarada em centavos e volta para o campo', () => {
    expect(priceInputToCents('R$ 1.234,56')).toBe(123456);
    expect(priceInputToCents('29,90')).toBe(2990);
    expect(priceInputToCents('')).toBeNull();
    expect(priceInputToCents('abc')).toBeNull();
    expect(centsToPriceInput(2990)).toBe('R$ 29,90');
    expect(centsToPriceInput(null)).toBe('');
  });

  it('gera nome de arquivo seguro', () => {
    expect(slugifyFilename('  Studio Íris — Unhas & Cia! ')).toBe('studio-iris-unhas-cia');
    expect(buildPdfFilename('Studio Íris')).toBe('cartao-studio-iris.pdf');
    expect(buildPdfFilename('')).toBe('cartao.pdf');
  });
});
