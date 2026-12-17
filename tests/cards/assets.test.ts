// @vitest-environment node
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { AssetError, processImage } from '@/features/cards/assets';

async function makeJpeg(width: number, height: number) {
  return sharp({ create: { width, height, channels: 3, background: { r: 200, g: 120, b: 80 } } }).jpeg().toBuffer();
}

async function makeAlphaPng(width: number, height: number) {
  return sharp({ create: { width, height, channels: 4, background: { r: 31, g: 91, b: 75, alpha: 0.6 } } }).png().toBuffer();
}

describe('processImage', () => {
  it('reduz capa para no máximo 1600 px e devolve WebP', async () => {
    const out = await processImage(await makeJpeg(2400, 1200), 'cover');
    expect(out.width).toBe(1600);
    expect(out.height).toBe(800);
    const meta = await sharp(out.buffer).metadata();
    expect(meta.format).toBe('webp');
  });

  it('mantém transparência de logo PNG e limita a 640 px', async () => {
    const out = await processImage(await makeAlphaPng(1200, 600), 'logo');
    expect(out.width).toBe(640);
    expect(out.height).toBe(320);
    const meta = await sharp(out.buffer).metadata();
    expect(meta.format).toBe('webp');
    expect(meta.hasAlpha).toBe(true);
  });

  it('não aumenta imagens pequenas', async () => {
    const out = await processImage(await makeJpeg(300, 200), 'cover');
    expect(out.width).toBe(300);
    expect(out.height).toBe(200);
  });

  it('recusa SVG renomeado como PNG', async () => {
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100"/></svg>');
    await expect(processImage(svg, 'logo')).rejects.toMatchObject({ code: 'invalid_type' });
  });

  it('recusa arquivo corrompido com mensagem clara', async () => {
    const junk = Buffer.from('isto definitivamente não é uma imagem');
    await expect(processImage(junk, 'item')).rejects.toBeInstanceOf(AssetError);
  });

  it('recusa arquivo acima de 5 MB antes de abrir', async () => {
    const big = Buffer.alloc(5 * 1024 * 1024 + 1);
    await expect(processImage(big, 'cover')).rejects.toMatchObject({ code: 'too_large' });
  });

  it('corrige orientação EXIF antes de redimensionar', async () => {
    // JPEG 800x400 com orientação 6 (girar 90°) deve virar retrato 400x800 (ou reduzido proporcionalmente).
    const rotated = await sharp({ create: { width: 800, height: 400, channels: 3, background: { r: 10, g: 120, b: 200 } } })
      .jpeg()
      .withMetadata({ orientation: 6 })
      .toBuffer();
    const out = await processImage(rotated, 'item');
    expect(out.height).toBeGreaterThan(out.width);
  });
});
