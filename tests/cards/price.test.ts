import { describe, expect, it } from 'vitest';
import { parsePriceToCents, priceToEditable } from '@/features/cards/format';
import { LIMITS } from '@/features/cards/schema';

describe('parsePriceToCents (digitação natural em reais)', () => {
  it('interpreta números inteiros como reais', () => {
    expect(parsePriceToCents('120')).toBe(12000);
    expect(parsePriceToCents('29')).toBe(2900);
    expect(parsePriceToCents('0')).toBe(0);
  });

  it('aceita vírgula decimal, com qualquer quantidade de casas', () => {
    expect(parsePriceToCents('120,00')).toBe(12000);
    expect(parsePriceToCents('120,5')).toBe(12050);
    expect(parsePriceToCents('29,90')).toBe(2990);
    expect(parsePriceToCents('0,50')).toBe(50);
    expect(parsePriceToCents('0,05')).toBe(5);
  });

  it('aceita separador de milhar e o prefixo R$', () => {
    expect(parsePriceToCents('R$ 1.234,56')).toBe(123456);
    expect(parsePriceToCents('1.234,56')).toBe(123456);
    expect(parsePriceToCents('1.234')).toBe(123400);
    expect(parsePriceToCents('12.345')).toBe(1234500);
  });

  it('aceita ponto como separador decimal quando não é milhar', () => {
    expect(parsePriceToCents('120.50')).toBe(12050);
    expect(parsePriceToCents('1.5')).toBe(150);
  });

  it('ignora símbolos extras e trata vírgulas repetidas pela última', () => {
    expect(parsePriceToCents('R$ 29,90')).toBe(2990);
    expect(parsePriceToCents(' 12,34,56 ')).toBe(123456);
  });

  it('devolve null para texto sem número e limita ao máximo permitido', () => {
    expect(parsePriceToCents('')).toBeNull();
    expect(parsePriceToCents('   ')).toBeNull();
    expect(parsePriceToCents('R$')).toBeNull();
    expect(parsePriceToCents('abc')).toBeNull();
    expect(parsePriceToCents('999999999999')).toBe(LIMITS.maxPriceCents);
  });
});

describe('priceToEditable', () => {
  it('mostra o valor em reais com vírgula, sem símbolo, para edição', () => {
    expect(priceToEditable(12000)).toBe('120,00');
    expect(priceToEditable(2990)).toBe('29,90');
    expect(priceToEditable(50)).toBe('0,50');
    expect(priceToEditable(0)).toBe('0,00');
    expect(priceToEditable(null)).toBe('');
  });
});
