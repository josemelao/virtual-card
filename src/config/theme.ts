/**
 * Tokens da identidade “gráfica de bairro”.
 * Fonte única para testes; mantenha em sincronia com `@theme inline` em `src/app/globals.css`.
 * O vermelhão foi ajustado de #D9512F para #AD3414 para atingir ≥4,5:1 também sobre papel forte.
 */
export const themeTokens = {
  paper: '#F3EBDD',
  paperStrong: '#E7DBC7',
  surface: '#FFFDF7',
  ink: '#1B1713',
  inkSoft: '#3D352C',
  muted: '#5E5549',
  line: '#D7CBB7',
  accent: '#1F5B4B',
  accentStrong: '#153F34',
  accentSoft: '#D7E7DF',
  vermilion: '#AD3414',
  vermilionSoft: '#F7DDD2',
  sun: '#E9B33F',
  sage: '#A9B7A0',
  danger: '#B42318',
  dangerSoft: '#FDE8E5',
} as const;

export type ThemeToken = keyof typeof themeTokens;
