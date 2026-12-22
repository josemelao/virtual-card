/**
 * Catálogo puro (sem React/CSS) para scripts, testes de layout e geração de miniaturas.
 * Mantenha em sincronia com registry.ts — um teste unitário garante a correspondência.
 */
export interface CatalogFamily {
  key: string;
  name: string;
  universe: 'beauty' | 'services' | 'food' | 'digital' | 'independent';
  finishes: { key: string; name: string }[];
}

export const CATALOG_FAMILIES: CatalogFamily[] = [
  {
    key: 'editorial',
    name: 'Editorial',
    universe: 'beauty',
    finishes: [
      { key: 'marfim', name: 'Marfim' },
      { key: 'rosa', name: 'Rosé' },
      { key: 'oliva', name: 'Oliva' },
      { key: 'cacau', name: 'Cacau' },
    ],
  },
  {
    key: 'noir',
    name: 'Noir',
    universe: 'beauty',
    finishes: [
      { key: 'onyx', name: 'Onyx' },
      { key: 'bordeaux', name: 'Bordeaux' },
      { key: 'esmeralda', name: 'Esmeralda' },
      { key: 'meia-noite', name: 'Meia-noite' },
    ],
  },
  {
    key: 'delicado',
    name: 'Delicado',
    universe: 'beauty',
    finishes: [
      { key: 'lilas', name: 'Lilás' },
      { key: 'menta', name: 'Menta' },
      { key: 'pessego', name: 'Pêssego' },
      { key: 'ceu', name: 'Céu' },
    ],
  },
  {
    key: 'cristal',
    name: 'Cristal',
    universe: 'beauty',
    finishes: [
      { key: 'lavanda', name: 'Lavanda' },
      { key: 'terracota', name: 'Terracota' },
      { key: 'areia', name: 'Areia' },
      { key: 'grafite', name: 'Grafite' },
    ],
  },
  {
    key: 'confianca',
    name: 'Confiança',
    universe: 'services',
    finishes: [
      { key: 'marinheiro', name: 'Marinheiro' },
      { key: 'ardosia', name: 'Ardósia' },
      { key: 'verde', name: 'Verde' },
      { key: 'tijolo', name: 'Tijolo' },
    ],
  },
  {
    key: 'rota',
    name: 'Rota',
    universe: 'services',
    finishes: [
      { key: 'laranja', name: 'Laranja' },
      { key: 'eletrico', name: 'Elétrico' },
      { key: 'limao', name: 'Limão' },
      { key: 'vermelho', name: 'Vermelho' },
    ],
  },
  {
    key: 'bairro',
    name: 'Bairro',
    universe: 'services',
    finishes: [
      { key: 'amarelo', name: 'Amarelo' },
      { key: 'laranja', name: 'Laranja' },
      { key: 'azul', name: 'Azul' },
      { key: 'rosa', name: 'Rosa' },
    ],
  },
  {
    key: 'tecnico',
    name: 'Técnico',
    universe: 'services',
    finishes: [
      { key: 'petroleo', name: 'Petróleo' },
      { key: 'aco', name: 'Aço' },
      { key: 'cobre', name: 'Cobre' },
      { key: 'musgo', name: 'Musgo' },
    ],
  },
  {
    key: 'apetite',
    name: 'Apetite',
    universe: 'food',
    finishes: [
      { key: 'brasa', name: 'Brasa' },
      { key: 'mostarda', name: 'Mostarda' },
      { key: 'pesto', name: 'Pesto' },
      { key: 'vinho', name: 'Vinho' },
    ],
  },
  {
    key: 'urbano',
    name: 'Urbano',
    universe: 'food',
    finishes: [
      { key: 'mostarda', name: 'Mostarda' },
      { key: 'ketchup', name: 'Ketchup' },
      { key: 'carvao', name: 'Carvão' },
      { key: 'creme', name: 'Creme' },
    ],
  },
  {
    key: 'cafe',
    name: 'Café',
    universe: 'food',
    finishes: [
      { key: 'coado', name: 'Coado' },
      { key: 'oliva', name: 'Oliva' },
      { key: 'rosa', name: 'Rosé' },
      { key: 'noite', name: 'Noite' },
    ],
  },
  {
    key: 'forno',
    name: 'Forno',
    universe: 'food',
    finishes: [
      { key: 'terracota', name: 'Terracota' },
      { key: 'azeitona', name: 'Azeitona' },
      { key: 'vinho', name: 'Vinho' },
      { key: 'creme', name: 'Creme' },
    ],
  },
  {
    key: 'pulso',
    name: 'Pulso',
    universe: 'digital',
    finishes: [
      { key: 'neon', name: 'Neon' },
      { key: 'chrom', name: 'Chrom' },
      { key: 'sunset', name: 'Sunset' },
      { key: 'menta', name: 'Menta' },
    ],
  },
  {
    key: 'estudio',
    name: 'Estúdio',
    universe: 'digital',
    finishes: [
      { key: 'galeria', name: 'Galeria' },
      { key: 'carvao', name: 'Carvão' },
      { key: 'salvia', name: 'Sálvia' },
      { key: 'areia', name: 'Areia' },
    ],
  },
  {
    key: 'assinatura',
    name: 'Assinatura',
    universe: 'digital',
    finishes: [
      { key: 'marinho', name: 'Marinho' },
      { key: 'borgonha', name: 'Borgonha' },
      { key: 'pedra', name: 'Pedra' },
      { key: 'esmeralda', name: 'Esmeralda' },
    ],
  },
  {
    key: 'cuidado',
    name: 'Cuidado',
    universe: 'independent',
    finishes: [
      { key: 'sereno', name: 'Sereno' },
      { key: 'lavanda', name: 'Lavanda' },
      { key: 'areia', name: 'Areia' },
      { key: 'noite', name: 'Noite' },
    ],
  },
  {
    key: 'atelie',
    name: 'Ateliê',
    universe: 'independent',
    finishes: [
      { key: 'kraft', name: 'Kraft' },
      { key: 'barro', name: 'Barro' },
      { key: 'linho', name: 'Linho' },
      { key: 'tinta', name: 'Tinta' },
    ],
  },
  {
    key: 'rota-movel',
    name: 'Rota Móvel',
    universe: 'independent',
    finishes: [
      { key: 'laranja', name: 'Laranja' },
      { key: 'grafite', name: 'Grafite' },
      { key: 'azul', name: 'Azul' },
      { key: 'verde', name: 'Verde' },
    ],
  },
];

export const TOTAL_MODELS = CATALOG_FAMILIES.reduce((total, family) => total + family.finishes.length, 0);
