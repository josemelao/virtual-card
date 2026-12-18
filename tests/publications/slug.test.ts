import { describe, expect, it } from 'vitest';
import {
  buildPublicPath,
  buildPublicUrl,
  normalizeSlugInput,
  SLUG_MAX,
  suggestSlug,
  validateSlug,
  withSlugSuffix,
} from '@/features/publications/slug';

describe('normalizeSlugInput', () => {
  it('minúsculas, sem acentos e com hífens no lugar de espaços e símbolos', () => {
    expect(normalizeSlugInput('  Studio Íris — Unhas & Cia!  ')).toBe('studio-iris-unhas-cia');
    expect(normalizeSlugInput('Café da Esquina')).toBe('cafe-da-esquina');
    expect(normalizeSlugInput('---teste---')).toBe('teste');
    expect(normalizeSlugInput('Ação   Rápida')).toBe('acao-rapida');
  });

  it('devolve vazio quando não sobra letra ou número', () => {
    expect(normalizeSlugInput('')).toBe('');
    expect(normalizeSlugInput('!!!')).toBe('');
  });

  it('limita a 40 caracteres sem terminar em hífen', () => {
    const long = normalizeSlugInput('a'.repeat(30) + '-' + 'b'.repeat(30));
    expect(long.length).toBeLessThanOrEqual(SLUG_MAX);
    expect(long.endsWith('-')).toBe(false);
    const cutsAtHyphen = normalizeSlugInput('a'.repeat(39) + ' bbb');
    expect(cutsAtHyphen.length).toBeLessThanOrEqual(SLUG_MAX);
    expect(cutsAtHyphen.endsWith('-')).toBe(false);
  });
});

describe('validateSlug', () => {
  it('aceita endereços válidos', () => {
    expect(validateSlug('studio-iris')).toBeNull();
    expect(validateSlug('Studio Íris')).toBeNull(); // normaliza para studio-iris
    expect(validateSlug('a1b')).toBeNull();
    expect(validateSlug('a'.repeat(40))).toBeNull();
  });

  it('recusa curto demais ou vazio', () => {
    expect(validateSlug('')).toMatch(/Escolha um endereço/);
    expect(validateSlug('ab')).toMatch(/pelo menos 3/);
    expect(validateSlug('!!!')).toMatch(/Escolha um endereço/);
  });

  it('recusa endereços reservados', () => {
    expect(validateSlug('api')).toMatch(/reservado/);
    expect(validateSlug('admin')).toMatch(/reservado/);
    expect(validateSlug('cartoes')).toMatch(/reservado/);
  });
});

describe('sugestões de endereço', () => {
  it('sugere a partir do nome do negócio, com fallback quando necessário', () => {
    expect(suggestSlug('Studio Íris')).toBe('studio-iris');
    expect(suggestSlug('Café da Esquina')).toBe('cafe-da-esquina');
    expect(suggestSlug('Zé')).toBe('ze-negocio');
    expect(suggestSlug('')).toBe('meu-negocio');
    expect(suggestSlug('!!!')).toBe('meu-negocio');
    expect(suggestSlug('a'.repeat(60)).length).toBeLessThanOrEqual(SLUG_MAX);
  });

  it('acrescenta sufixo numérico respeitando o limite', () => {
    expect(withSlugSuffix('studio-iris', 2)).toBe('studio-iris-2');
    expect(withSlugSuffix('studio-iris', 'whats')).toBe('studio-iris-whats');
    const long = withSlugSuffix('a'.repeat(40), 12);
    expect(long.length).toBeLessThanOrEqual(SLUG_MAX);
    expect(long.endsWith('-12')).toBe(true);
  });

  it('monta caminho e URL pública', () => {
    expect(buildPublicPath('Studio Íris')).toBe('/c/studio-iris');
    expect(buildPublicUrl('studio-iris', 'https://cartao.exemplo.com/')).toBe('https://cartao.exemplo.com/c/studio-iris');
    expect(buildPublicUrl('studio-iris', 'http://localhost:3000')).toBe('http://localhost:3000/c/studio-iris');
  });
});
