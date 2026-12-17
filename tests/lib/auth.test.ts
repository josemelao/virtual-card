import { describe, expect, it } from 'vitest';
import { loginHref, sanitizeNext } from '@/lib/auth/redirect';
import { translateAuthError } from '@/lib/auth/errors';

describe('sanitizeNext', () => {
  it('aceita caminhos internos das áreas logadas', () => {
    expect(sanitizeNext('/cartoes')).toBe('/cartoes');
    expect(sanitizeNext('/cartoes/abc-123')).toBe('/cartoes/abc-123');
    expect(sanitizeNext('/conta')).toBe('/conta');
  });

  it('bloqueia redirecionamentos externos e caminhos perigosos', () => {
    expect(sanitizeNext('https://evil.example')).toBe('/cartoes');
    expect(sanitizeNext('//evil.example/cartoes')).toBe('/cartoes');
    expect(sanitizeNext('/cartoes//evil')).toBe('/cartoes');
    expect(sanitizeNext('/cartoes/../conta')).toBe('/cartoes');
    expect(sanitizeNext('/cartoes\\evil')).toBe('/cartoes');
    expect(sanitizeNext('/auth/confirm')).toBe('/cartoes');
    expect(sanitizeNext('/admin')).toBe('/cartoes');
    expect(sanitizeNext(undefined)).toBe('/cartoes');
    expect(sanitizeNext(123)).toBe('/cartoes');
  });

  it('monta o link de login preservando destino seguro', () => {
    expect(loginHref('/cartoes/abc')).toBe('/entrar?next=%2Fcartoes%2Fabc');
    expect(loginHref('https://evil.example')).toBe('/entrar');
    expect(loginHref()).toBe('/entrar');
  });
});

describe('translateAuthError', () => {
  it('traduz os erros mais comuns do Supabase Auth', () => {
    expect(translateAuthError('Invalid login credentials')).toMatch(/E-mail ou senha incorretos/);
    expect(translateAuthError('Email not confirmed')).toMatch(/Confirme seu e-mail/);
    expect(translateAuthError('User already registered')).toMatch(/Já existe uma conta/);
    expect(translateAuthError('Password should be at least 6 characters')).toMatch(/pelo menos 8/);
    expect(translateAuthError('Request rate limit reached')).toMatch(/Muitas tentativas/);
    expect(translateAuthError('Provider is not enabled')).toMatch(/não está ativada/);
    expect(translateAuthError('')).toMatch(/Não foi possível concluir/);
    expect(translateAuthError('erro desconhecido')).toMatch(/Não foi possível concluir/);
  });
});
