'use client';

import { ExternalLink, MapPin } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { buildMapsHref } from '@/features/cards/links';
import { LIMITS, type CardContent } from '@/features/cards/schema';
import { Field, PanelIntro } from '@/features/editor/fields';
import type { UpdateContent } from './identity-panel';

export function InfoPanel({ content, update }: { content: CardContent; update: UpdateContent }) {
  const [showMap, setShowMap] = useState(false);
  const address = content.address.trim();
  const mapsHref = address ? buildMapsHref(address) : null;
  const embedSrc = address ? `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed&z=15` : '';

  return (
    <div>
      <PanelIntro
        title="Horário, endereço e observações"
        description="Informações curtas que aparecem no rodapé da capa, logo abaixo dos botões. Tudo opcional: se ficar em branco, o espaço não aparece."
      />

      <div className="space-y-5">
        <Field
          label="Horário de atendimento"
          htmlFor="info-hours"
          optional
          count={{ value: content.hours.length, max: LIMITS.textLine }}
          hint="Uma linha só. Ex.: “Seg a sáb · 9h às 19h”."
        >
          <Input
            id="info-hours"
            value={content.hours}
            onChange={(event) => update((current) => ({ ...current, hours: event.target.value }))}
            maxLength={LIMITS.textLine}
            placeholder="Seg a sáb · 9h às 19h"
          />
        </Field>

        <Field
          label="Endereço"
          htmlFor="info-address"
          optional
          count={{ value: content.address.length, max: LIMITS.address }}
          hint="Também é usado pelo botão de localização, que abre o Google Maps. Ex.: “Rua das Acácias, 128 · Vila Nova”."
        >
          <Input
            id="info-address"
            value={content.address}
            onChange={(event) => update((current) => ({ ...current, address: event.target.value }))}
            maxLength={LIMITS.address}
            placeholder="Rua das Acácias, 128 · Vila Nova"
          />
        </Field>

        {address && mapsHref ? (
          <div className="rounded-2xl border border-line bg-paper/50 p-3.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setShowMap((value) => !value)}
                aria-expanded={showMap}
                aria-controls="info-map-preview"
              >
                <MapPin aria-hidden="true" />
                {showMap ? 'Esconder prévia do mapa' : 'Ver no mapa'}
              </Button>
              <a
                href={mapsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-accent underline decoration-accent/30 underline-offset-2 transition hover:text-accent-strong"
              >
                Abrir no Google Maps <ExternalLink className="size-3.5" aria-hidden="true" />
              </a>
            </div>
            {showMap ? (
              <div id="info-map-preview" className="mt-3 overflow-hidden rounded-xl border border-line bg-surface">
                <iframe
                  title={`Prévia do mapa para ${address}`}
                  src={embedSrc}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-56 w-full border-0"
                />
              </div>
            ) : null}
            <p className="mt-2 text-[11.5px] leading-relaxed text-muted">
              Confira se o endereço aparece certo no mapa. Se a prévia não carregar (bloqueador de anúncios ou sem internet), use “Abrir no Google Maps”.
            </p>
          </div>
        ) : (
          <p className="rounded-2xl bg-paper/60 px-3.5 py-3 text-xs leading-relaxed text-muted">
            Preencha o endereço para conferir a localização no mapa antes de baixar o PDF.
          </p>
        )}

        <Field
          label="Observações"
          htmlFor="info-notes"
          optional
          count={{ value: content.notes.length, max: LIMITS.notes }}
          hint="Entrega, formas de pagamento, estacionamento… Uma linha curta."
        >
          <Textarea
            id="info-notes"
            value={content.notes}
            onChange={(event) => update((current) => ({ ...current, notes: event.target.value }))}
            maxLength={LIMITS.notes}
            rows={2}
            className="min-h-[68px]"
            placeholder="Pix, débito e crédito · Entregamos no bairro"
          />
        </Field>
      </div>

      <div className="mt-6 rounded-2xl bg-accent-soft/50 px-4 py-3.5 text-[13px] leading-relaxed text-accent-strong">
        No PDF, o endereço também vira um link clicável que abre o mapa. No botão de localização, o cliente toca e vai direto para o Google Maps.
      </div>
    </div>
  );
}
