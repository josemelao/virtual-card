import 'server-only';
import { SignJWT, jwtVerify } from 'jose';

const ISSUER = 'cartao-do-bairro';
const AUDIENCE = 'pdf-render';

function secretKey(): Uint8Array {
  const secret = process.env.PDF_RENDER_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('PDF_RENDER_SECRET ausente ou curto demais (use pelo menos 16 caracteres).');
  }
  return new TextEncoder().encode(secret);
}

export interface RenderTokenPayload {
  cardId: string;
  userId: string;
}

/** Token de curta duração que autoriza o Chromium a abrir a rota interna de impressão. */
export async function signRenderToken(payload: RenderTokenPayload, expiresInSeconds = 180): Promise<string> {
  return new SignJWT({ cardId: payload.cardId, userId: payload.userId })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${expiresInSeconds}s`)
    .sign(secretKey());
}

export async function verifyRenderToken(token: string): Promise<RenderTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(), { issuer: ISSUER, audience: AUDIENCE });
    if (typeof payload.cardId !== 'string' || typeof payload.userId !== 'string') return null;
    return { cardId: payload.cardId, userId: payload.userId };
  } catch {
    return null;
  }
}
