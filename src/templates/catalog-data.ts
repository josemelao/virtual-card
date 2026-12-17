/**
 * Catálogo puro (sem React/CSS) para scripts, testes de layout e geração de miniaturas.
 * Mantenha em sincronia com registry.ts — um teste unitário garante a correspondência.
 */
export interface CatalogFamily {
  key: string;
  name: string;
  universe: 'beauty' | 'services' | 'food';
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
];

export const TOTAL_MODELS = CATALOG_FAMILIES.reduce((total, family) => total + family.finishes.length, 0);
