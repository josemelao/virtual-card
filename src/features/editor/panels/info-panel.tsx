'use client';

import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { LIMITS, type CardContent } from '@/features/cards/schema';
import { Field, PanelIntro } from '@/features/editor/fields';
import type { UpdateContent } from './identity-panel';

export function InfoPanel({ content, update }: { content: CardContent; update: UpdateContent }) {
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
