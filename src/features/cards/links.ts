import { DEFAULT_ACTION_LABELS } from './defaults';
import { formatPrice } from './format';
import type { ActionItem, ActionType, CardContent, CatalogItem, CatalogVerb } from './schema';

type Result<T> = ({ ok: true } & T) | { ok: false; error: string };

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

/**
 * Normaliza telefones brasileiros (fixo de 10 ou celular de 11 dígitos, com DDD)
 * e devolve sempre com o DDI 55. Aceita entrada com ou sem +55.
 */
export function normalizeBrPhone(input: string): Result<{ digits: string }> {
  const digits = onlyDigits(input);
  if (!digits) return { ok: false, error: 'Informe um número de telefone com DDD.' };

  let local: string;
  if (digits.length === 12 || digits.length === 13) {
    if (!digits.startsWith('55')) {
      return { ok: false, error: 'Informe um número brasileiro válido com DDD (ex.: 11 91234-5678).' };
    }
    local = digits.slice(2);
  } else {
    local = digits;
  }

  if (local.length !== 10 && local.length !== 11) {
    return { ok: false, error: 'Informe um número brasileiro válido com DDD (ex.: 11 91234-5678).' };
  }

  const ddd = Number.parseInt(local.slice(0, 2), 10);
  if (Number.isNaN(ddd) || ddd < 11 || ddd > 99) {
    return { ok: false, error: 'Informe um DDD válido (ex.: 11, 21, 31).' };
  }

  const subscriberFirst = local[2];
  if (local.length === 11 && subscriberFirst !== '9') {
    return { ok: false, error: 'Celulares precisam ter 9 dígitos começando por 9 (ex.: 11 91234-5678).' };
  }
  if (local.length === 10 && (subscriberFirst < '2' || subscriberFirst > '5')) {
    return { ok: false, error: 'Telefones fixos precisam ter 8 dígitos começando por 2 a 5.' };
  }

  return { ok: true, digits: `55${local}` };
}

/** Formata um número já normalizado (com DDI 55) para exibição. */
export function formatBrPhone(digits: string): string {
  const local = digits.startsWith('55') ? digits.slice(2) : digits;
  const ddd = local.slice(0, 2);
  const rest = local.slice(2);
  if (rest.length === 9) {
    return `+55 (${ddd}) ${rest.slice(0, 5)}-${rest.slice(5)}`;
  }
  if (rest.length === 8) {
    return `+55 (${ddd}) ${rest.slice(0, 4)}-${rest.slice(4)}`;
  }
  return `+${digits}`;
}

export function buildWhatsAppHref(phoneDigits: string, message: string): string {
  return `https://wa.me/${phoneDigits}?text=${encodeURIComponent(message)}`;
}

export function buildMainWhatsAppMessage(businessName: string): string {
  const name = businessName.trim() || 'seu negócio';
  return `Olá! Vim pelo cartão digital — ${name}. Gostaria de mais informações.`;
}

export function buildItemWhatsAppMessage(input: {
  businessName: string;
  verb: CatalogVerb;
  item: Pick<CatalogItem, 'name' | 'priceCents'>;
}): string {
  const name = input.businessName.trim() || 'seu negócio';
  const itemName = input.item.name.trim() || 'um item';
  const price = input.item.priceCents !== null ? ` (${formatPrice(input.item.priceCents)})` : '';
  const action = input.verb === 'pedir' ? 'pedir' : 'agendar';
  return `Olá! Vim pelo cartão digital — ${name}. Gostaria de ${action}: ${itemName}${price}.`;
}

export function normalizeInstagram(input: string): Result<{ username: string; href: string }> {
  let raw = input.trim();
  if (!raw) return { ok: false, error: 'Informe o @ ou o link do Instagram (ex.: @seunegocio).' };

  if (/instagram\.com/i.test(raw) || /^https?:\/\//i.test(raw)) {
    let candidate = raw;
    if (!/^https?:\/\//i.test(candidate)) candidate = `https://${candidate}`;
    try {
      const url = new URL(candidate);
      const host = url.hostname.toLowerCase();
      if (host !== 'instagram.com' && host !== 'www.instagram.com' && host !== 'm.instagram.com') {
        return { ok: false, error: 'Use um link do Instagram (instagram.com/seunegocio) ou apenas o @.' };
      }
      raw = url.pathname.split('/').filter(Boolean)[0] ?? '';
    } catch {
      return { ok: false, error: 'Link do Instagram inválido.' };
    }
  } else {
    raw = raw.replace(/^@+/, '').replace(/\/+$/, '');
  }

  const username = raw.replace(/^@+/, '');
  if (!/^[A-Za-z0-9._]{1,30}$/.test(username) || /^\.+$/.test(username)) {
    return { ok: false, error: 'Informe o @ ou o link do Instagram (ex.: @seunegocio).' };
  }
  return { ok: true, username, href: `https://instagram.com/${username}` };
}

export function normalizeHttpUrl(input: string): Result<{ href: string }> {
  const raw = input.trim();
  if (!raw) return { ok: false, error: 'Informe um endereço da web (ex.: www.seunegocio.com).' };
  if (raw.length > 300) return { ok: false, error: 'O endereço é longo demais.' };

  let candidate = raw;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(candidate)) {
    candidate = `https://${candidate.replace(/^\/+/, '')}`;
  }

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return { ok: false, error: 'Endereço inválido. Use algo como www.seunegocio.com.' };
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    return { ok: false, error: 'Só aceitamos links que começam com http:// ou https://.' };
  }
  if (url.username || url.password) {
    return { ok: false, error: 'O endereço não pode conter usuário e senha.' };
  }
  const host = url.hostname;
  if (!host.includes('.') || host.startsWith('.') || host.endsWith('.') || /\s/.test(host) || host.includes('..')) {
    return { ok: false, error: 'Endereço inválido. Use algo como www.seunegocio.com.' };
  }
  return { ok: true, href: url.toString() };
}

export function normalizeEmail(input: string): Result<{ email: string; href: string }> {
  const email = input.trim();
  if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { ok: false, error: 'Informe um e-mail válido (ex.: contato@seunegocio.com).' };
  }
  return { ok: true, email, href: `mailto:${email}` };
}

export function buildMapsHref(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address.trim())}`;
}

export interface ResolvedAction {
  type: ActionType;
  label: string;
  href: string;
}

export function resolveQuickAction(
  action: ActionItem,
  content: Pick<CardContent, 'businessName' | 'address'>,
): Result<ResolvedAction> {
  const label = action.label.trim() || DEFAULT_ACTION_LABELS[action.type];

  switch (action.type) {
    case 'whatsapp': {
      const phone = normalizeBrPhone(action.value);
      if (!phone.ok) return { ok: false, error: phone.error };
      return {
        ok: true,
        type: action.type,
        label,
        href: buildWhatsAppHref(phone.digits, buildMainWhatsAppMessage(content.businessName)),
      };
    }
    case 'phone': {
      const phone = normalizeBrPhone(action.value);
      if (!phone.ok) return { ok: false, error: phone.error };
      return { ok: true, type: action.type, label, href: `tel:+${phone.digits}` };
    }
    case 'instagram': {
      const instagram = normalizeInstagram(action.value);
      if (!instagram.ok) return { ok: false, error: instagram.error };
      return { ok: true, type: action.type, label, href: instagram.href };
    }
    case 'location': {
      if (!content.address.trim()) {
        return { ok: false, error: 'Informe o endereço para o botão de localização abrir o mapa.' };
      }
      return { ok: true, type: action.type, label, href: buildMapsHref(content.address) };
    }
    case 'website':
    case 'custom': {
      const url = normalizeHttpUrl(action.value);
      if (!url.ok) return { ok: false, error: url.error };
      return { ok: true, type: action.type, label, href: url.href };
    }
    case 'email': {
      const email = normalizeEmail(action.value);
      if (!email.ok) return { ok: false, error: email.error };
      return { ok: true, type: action.type, label, href: email.href };
    }
    default: {
      const exhaustive: never = action.type;
      return { ok: false, error: `Botão desconhecido: ${String(exhaustive)}` };
    }
  }
}

export const ACTION_VALUE_PLACEHOLDERS: Record<ActionType, string> = {
  whatsapp: 'Ex.: (11) 91234-5678',
  phone: 'Ex.: (11) 3456-7890',
  instagram: 'Ex.: @seunegocio',
  location: '',
  website: 'Ex.: www.seunegocio.com',
  email: 'Ex.: contato@seunegocio.com',
  custom: 'Ex.: linktr.ee/seunegocio',
};

export const ACTION_VALUE_HINTS: Record<ActionType, string> = {
  whatsapp: 'Com DDD. Também é o número que recebe os pedidos e agendamentos do catálogo.',
  phone: 'Com DDD. O cliente toca e o telefone disca.',
  instagram: 'Pode colar o link do perfil ou digitar só o @.',
  location: 'Usa o endereço preenchido em Informações para abrir o Google Maps.',
  website: 'Pode digitar sem https://.',
  email: 'O cliente toca e o aplicativo de e-mail abre.',
  custom: 'Qualquer link: iFood, catálogo, tabela de preços, PIX, formulário…',
};

export const ACTION_INPUT_LABELS: Record<ActionType, string> = {
  whatsapp: 'Número do WhatsApp',
  phone: 'Telefone',
  instagram: 'Instagram',
  location: 'Endereço em Informações',
  website: 'Endereço do site',
  email: 'E-mail',
  custom: 'Link',
};
