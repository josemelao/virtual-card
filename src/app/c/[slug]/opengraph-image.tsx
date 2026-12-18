import { ImageResponse } from 'next/og';
import { displayBusinessName, getMonogram } from '@/templates/render-model';
import { getFamilyOrFallback, getFinishDefinition } from '@/templates/registry';
import { getPublishedCard } from '@/features/publications/server';

export const alt = 'Cartão digital';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Prévia quadrada (1200×630) usada pelo WhatsApp e redes ao compartilhar o link público. */
export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const publication = await getPublishedCard(slug);
  if (!publication) {
    return new Response('Cartão não encontrado', { status: 404 });
  }

  const family = getFamilyOrFallback(publication.familyKey);
  const finish = getFinishDefinition(family.key, publication.finishKey);
  const p = finish.palette;
  const name = displayBusinessName(publication.content.businessName);
  const category = publication.content.categoryLabel.trim();
  const monogram = getMonogram(name);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          background: p.bg,
          color: p.ink,
          padding: '62px 72px',
          fontFamily: 'sans-serif',
          overflow: 'hidden',
        }}
      >
        {/* Formas decorativas do acabamento */}
        <div
          style={{
            position: 'absolute',
            right: -120,
            top: -150,
            width: 480,
            height: 480,
            borderRadius: 240,
            background: p.accentSoft,
            display: 'flex',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: 70,
            bottom: -160,
            width: 360,
            height: 360,
            borderRadius: 180,
            border: `46px solid ${p.accent}`,
            opacity: 0.9,
            display: 'flex',
          }}
        />

        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div
              style={{
                width: 88,
                height: 88,
                borderRadius: 26,
                background: p.accent,
                color: p.accentInk,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 34,
                fontWeight: 800,
                letterSpacing: 1,
                marginRight: 22,
              }}
            >
              {monogram}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', fontSize: 21, fontWeight: 700, letterSpacing: 4, textTransform: 'uppercase', color: p.accent }}>
                Cartão digital
              </div>
              <div style={{ display: 'flex', fontSize: 25, color: p.inkSoft, marginTop: 6 }}>
                Toque para abrir e falar com a loja
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 860 }}>
            {category ? (
              <div style={{ display: 'flex' }}>
                <div
                  style={{
                    display: 'flex',
                    background: p.accentSoft,
                    color: p.accent,
                    padding: '10px 22px',
                    borderRadius: 999,
                    fontSize: 22,
                    fontWeight: 800,
                    letterSpacing: 2,
                    textTransform: 'uppercase',
                  }}
                >
                  {category}
                </div>
              </div>
            ) : null}
            <div
              style={{
                display: 'flex',
                marginTop: 22,
                fontSize: name.length > 22 ? 72 : 88,
                fontWeight: 800,
                lineHeight: 1.02,
                letterSpacing: -2.5,
                color: p.ink,
              }}
            >
              {name}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ display: 'flex', width: 120, height: 9, borderRadius: 99, background: p.accent, marginRight: 18 }} />
            <div style={{ display: 'flex', fontSize: 24, fontWeight: 600, color: p.muted, letterSpacing: 0.5 }}>
              Cartão do Bairro · página na web
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
