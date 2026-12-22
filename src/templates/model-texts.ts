import type { ModelTexts } from '@/features/cards/schema';

export type ModelTextKey = keyof ModelTexts;

export interface ModelTextField {
  label: string;
  hint: string;
  placeholder?: string;
  limit: number;
  default: string | null;
}

/**
 * Microtextos editáveis/ocultáveis por família (novas famílias).
 * Tri-state igual à frase de assinatura: null = padrão da família; "" = oculto; texto = customizado.
 * Nenhuma família atual (as 12 originais) aparece aqui — elas continuam sem a seção.
 */
export const MODEL_TEXT_CONFIG: Partial<Record<string, Partial<Record<ModelTextKey, ModelTextField>>>> = {
  pulso: {
    badge: {
      label: 'Selo de status',
      hint: 'Aparece no topo da capa. Apague o texto para ocultar.',
      placeholder: 'Disponível para projetos',
      limit: 32,
      default: 'Disponível para projetos',
    },
    highlight: {
      label: 'Destaque',
      hint: 'Ex.: seu @ ou uma chamada curta. Deixe vazio para não mostrar.',
      placeholder: '@seu.usuario',
      limit: 40,
      default: null,
    },
  },
  estudio: {
    kicker: {
      label: 'Linha superior',
      hint: 'Fica no topo da capa, ao lado do monograma. Apague para ocultar.',
      placeholder: 'Portfólio · 2026',
      limit: 40,
      default: 'Portfólio',
    },
    tag: {
      label: 'Etiqueta da foto',
      hint: 'Aparece sobre o herói. Apague para ocultar.',
      placeholder: 'Direção de arte',
      limit: 32,
      default: 'Direção de arte',
    },
  },
  assinatura: {
    kicker: {
      label: 'Linha do brasão',
      hint: 'Frase curta acima do nome. Apague para ocultar.',
      placeholder: 'Consultoria estratégica',
      limit: 40,
      default: 'Consultoria estratégica',
    },
    credential: {
      label: 'Registro profissional',
      hint: 'Opcional (ex.: OAB, CRC, CRM). Deixe vazio para não mostrar.',
      placeholder: 'Ex.: OAB 00.000',
      limit: 40,
      default: null,
    },
  },
  cuidado: {
    badge: {
      label: 'Selo de status',
      hint: 'Aparece no topo da capa. Apague para ocultar.',
      placeholder: 'Agendamento online',
      limit: 32,
      default: 'Agendamento online',
    },
    credential: {
      label: 'Registro profissional',
      hint: 'Opcional (ex.: CRP, CRM, CREF). Deixe vazio para não mostrar.',
      placeholder: 'Ex.: CRP 00/00000',
      limit: 40,
      default: null,
    },
    tag: {
      label: 'Etiqueta',
      hint: 'Opcional, ao lado do nome. Deixe vazio para não mostrar.',
      placeholder: 'Atendimento online',
      limit: 32,
      default: null,
    },
  },
  atelie: {
    tag: {
      label: 'Selo redondo',
      hint: 'Texto curto no selo do topo. Apague para ocultar.',
      placeholder: 'Feito à mão',
      limit: 32,
      default: 'Feito à mão',
    },
  },
  'rota-movel': {
    badge: {
      label: 'Selo de atendimento',
      hint: 'Aparece no topo da capa. Apague para ocultar.',
      placeholder: 'Atende em domicílio',
      limit: 32,
      default: 'Atende em domicílio',
    },
  },
};

export interface ResolvedModelTexts {
  badge: string | null;
  kicker: string | null;
  tag: string | null;
  credential: string | null;
  highlight: string | null;
}

const EMPTY: ResolvedModelTexts = { badge: null, kicker: null, tag: null, credential: null, highlight: null };

export function resolveModelTexts(familyKey: string, texts: Partial<ModelTexts> | null | undefined): ResolvedModelTexts {
  const config = MODEL_TEXT_CONFIG[familyKey];
  if (!config) return { ...EMPTY };
  const out: ResolvedModelTexts = { ...EMPTY };
  for (const key of Object.keys(EMPTY) as ModelTextKey[]) {
    const field = config[key];
    if (!field) continue;
    const raw = texts ? texts[key] : null;
    if (raw === null || raw === undefined) {
      out[key] = field.default;
    } else {
      const trimmed = raw.trim();
      out[key] = trimmed === '' ? null : trimmed.slice(0, field.limit);
    }
  }
  return out;
}

/** Lista de campos configurados para a família, na ordem do editor. */
export function modelTextFieldsFor(familyKey: string): { key: ModelTextKey; field: ModelTextField }[] {
  const config = MODEL_TEXT_CONFIG[familyKey];
  if (!config) return [];
  return (Object.keys(EMPTY) as ModelTextKey[])
    .filter((key) => Boolean(config[key]))
    .map((key) => ({ key, field: config[key]! }));
}
