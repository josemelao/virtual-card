import { expect, test } from '@playwright/test';

/**
 * Auditoria de contraste da landing: percorre todos os textos visíveis e
 * calcula o contraste WCAG contra o fundo efetivo (compõe camadas com alpha).
 * Cores computadas em `lab()`/`oklab()` (Tailwind v4) são convertidas para sRGB.
 */
test.describe('Acessibilidade — contraste', () => {
  test('textos da landing atendem WCAG AA (4.5:1 normal, 3:1 grande)', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const failures = await page.evaluate(() => {
      type RGBA = { r: number; g: number; b: number; a: number };

      function labToRgb(L: number, a: number, b: number, alpha: number): RGBA {
        const fy = (L + 16) / 116;
        const fx = fy + a / 500;
        const fz = fy - b / 200;
        const d = 6 / 29;
        const inv = (t: number) => (t > d ? t * t * t : 3 * d * d * (t - 4 / 29));
        const X = inv(fx) * 0.96422;
        const Y = (L > 8 ? Math.pow((L + 16) / 116, 3) : L / 903.3) * 1.0;
        const Z = inv(fz) * 0.82521;
        const X2 = 0.9555766 * X - 0.0230393 * Y + 0.0631636 * Z;
        const Y2 = -0.0282895 * X + 1.0099416 * Y + 0.0210077 * Z;
        const Z2 = 0.0122982 * X - 0.020483 * Y + 1.3299098 * Z;
        const gamma = (v: number) => {
          const c = Math.max(0, Math.min(1, v));
          return 255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
        };
        return {
          r: gamma(3.2404542 * X2 - 1.5371385 * Y2 - 0.4985314 * Z2),
          g: gamma(-0.969266 * X2 + 1.8760108 * Y2 + 0.041556 * Z2),
          b: gamma(0.0556434 * X2 - 0.2040259 * Y2 + 1.0572252 * Z2),
          a: alpha,
        };
      }

      function parseColor(raw: string): RGBA | null {
        const rgb = raw.match(/^rgba?\(([^)]+)\)/);
        if (rgb) {
          const parts = rgb[1].split(/[ ,/]+/).filter(Boolean).map(Number);
          return { r: parts[0], g: parts[1], b: parts[2], a: parts[3] ?? 1 };
        }
        const lab = raw.match(/^lab\(([^)]+)\)/);
        if (lab) {
          const parts = lab[1].replace('/', ' ').split(/\s+/).filter(Boolean).map(Number);
          return labToRgb(parts[0], parts[1], parts[2], parts[3] ?? 1);
        }
        const oklab = raw.match(/^oklab\(([^)]+)\)/);
        if (oklab) {
          const parts = oklab[1].replace('/', ' ').split(/\s+/).filter(Boolean).map(Number);
          return labToRgb(parts[0] * 100, parts[1] * 125, parts[2] * 125, parts[3] ?? 1);
        }
        return null;
      }

      const luminance = (c: RGBA) => {
        const fn = (v: number) => {
          const s = v / 255;
          return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
        };
        return 0.2126 * fn(c.r) + 0.7152 * fn(c.g) + 0.0722 * fn(c.b);
      };
      const blend = (fg: RGBA, bg: RGBA): RGBA => ({
        r: fg.r * fg.a + bg.r * (1 - fg.a),
        g: fg.g * fg.a + bg.g * (1 - fg.a),
        b: fg.b * fg.a + bg.b * (1 - fg.a),
        a: 1,
      });
      const contrast = (a: RGBA, b: RGBA) => {
        const l1 = luminance(a);
        const l2 = luminance(b);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      };

      const list: { cls: string; text: string; ratio: number; size: number }[] = [];
      for (const el of Array.from(document.querySelectorAll<HTMLElement>('body *'))) {
        if (el.closest('[aria-hidden="true"]')) continue;
        const ownText = Array.from(el.childNodes)
          .filter((node) => node.nodeType === 3 && node.textContent?.trim())
          .map((node) => node.textContent!.trim())
          .join(' ')
          .trim();
        if (!ownText) continue;
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') continue;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        let hidden = false;
        let node: HTMLElement | null = el;
        while (node) {
          const s = getComputedStyle(node);
          if (parseFloat(s.opacity) === 0 || s.display === 'none' || s.visibility === 'hidden') {
            hidden = true;
            break;
          }
          node = node.parentElement;
        }
        if (hidden) continue;

        const chain: HTMLElement[] = [];
        let current: HTMLElement | null = el;
        while (current) {
          chain.push(current);
          current = current.parentElement;
        }
        chain.reverse();
        let bg: RGBA = { r: 255, g: 255, b: 255, a: 1 };
        for (const layer of chain) {
          const raw = getComputedStyle(layer).backgroundColor;
          if (!raw || raw === 'transparent' || raw === 'rgba(0, 0, 0, 0)') continue;
          const parsed = parseColor(raw);
          if (parsed && parsed.a > 0) bg = blend(parsed, bg);
        }
        const fgRaw = parseColor(style.color);
        if (!fgRaw) continue;
        const fg = fgRaw.a < 1 ? blend(fgRaw, bg) : fgRaw;
        const ratio = contrast(fg, bg);
        const fontSize = parseFloat(style.fontSize);
        const weight = parseInt(style.fontWeight, 10);
        const large = fontSize >= 24 || (fontSize >= 18.66 && weight >= 700);
        const min = large ? 3 : 4.5;
        if (ratio < min) {
          list.push({
            cls: (el.className || '').toString().slice(0, 80),
            text: ownText.slice(0, 50),
            ratio: Math.round(ratio * 100) / 100,
            size: fontSize,
          });
        }
      }
      return list;
    });

    expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);
  });

  test('rótulos essenciais da landing têm pelo menos 12px', async ({ page }) => {
    await page.goto('/');
    for (const selector of [
      'footer span:has-text("Produto")',
      'footer span:has-text("Legal")',
      'main span:has-text("clicáveis de verdade")',
      'main span:has-text("Cada item pede no WhatsApp")',
    ]) {
      const size = await page.locator(selector).first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(size, selector).toBeGreaterThanOrEqual(12);
    }
  });
});
