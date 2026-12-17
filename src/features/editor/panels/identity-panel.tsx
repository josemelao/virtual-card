'use client';

import type { AssetRef, CardContent } from '@/features/cards/schema';
import { LIMITS } from '@/features/cards/schema';
import { Field, PanelIntro } from '@/features/editor/fields';
import { ImageUpload } from '@/features/editor/image-upload';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export type UpdateContent = (updater: (content: CardContent) => CardContent) => void;

export function IdentityPanel({
  cardId,
  content,
  assetUrls,
  update,
  onAssetUrl,
}: {
  cardId: string;
  content: CardContent;
  assetUrls: Record<string, string>;
  update: UpdateContent;
  onAssetUrl: (path: string, url: string) => void;
}) {
  const handleAsset = (field: 'logo' | 'coverPhoto') => (next: { ref: AssetRef; url: string } | null) => {
    if (next) onAssetUrl(next.ref.path, next.url);
    update((current) => ({ ...current, [field]: next ? next.ref : null }));
  };

  return (
    <div>
      <PanelIntro
        title="A sua identidade"
        description="O essencial para o cliente reconhecer o seu negócio de cara. Não precisa ter logo nem foto profissional: o modelo completa o visual."
      />

      <div className="space-y-5">
        <Field label="Nome do negócio" htmlFor="identity-name" count={{ value: content.businessName.length, max: LIMITS.businessName }}>
          <Input
            id="identity-name"
            value={content.businessName}
            onChange={(event) => update((current) => ({ ...current, businessName: event.target.value }))}
            maxLength={LIMITS.businessName}
            placeholder="Ex.: Studio Íris"
            autoComplete="organization"
          />
        </Field>

        <Field
          label="Categoria ou especialidade"
          htmlFor="identity-category"
          optional
          count={{ value: content.categoryLabel.length, max: LIMITS.categoryLabel }}
          hint="Aparece como uma etiqueta para o cliente entender rápido o que você faz."
        >
          <Input
            id="identity-category"
            value={content.categoryLabel}
            onChange={(event) => update((current) => ({ ...current, categoryLabel: event.target.value }))}
            maxLength={LIMITS.categoryLabel}
            placeholder="Ex.: Manicure & Estética"
          />
        </Field>

        <Field
          label="Descrição curta"
          htmlFor="identity-description"
          optional
          count={{ value: content.description.length, max: LIMITS.description }}
          hint="Uma ou duas frases sobre o seu negócio. No cartão, o texto aparece em até 2 linhas."
        >
          <Textarea
            id="identity-description"
            value={content.description}
            onChange={(event) => update((current) => ({ ...current, description: event.target.value }))}
            maxLength={LIMITS.description}
            placeholder="Ex.: Unhas impecáveis, cílios leves e um cuidado de verdade com o seu tempo."
            rows={3}
          />
        </Field>

        <div className="grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
          <div>
            <p className="mb-1.5 text-[13px] font-semibold text-ink">
              Logo <span className="font-normal text-muted">(opcional)</span>
            </p>
            <ImageUpload
              cardId={cardId}
              usage="logo"
              value={content.logo}
              url={content.logo ? assetUrls[content.logo.path] : null}
              onChange={handleAsset('logo')}
              label="Enviar logo"
              hint="Sem logo, criamos um monograma com as iniciais do nome."
            />
          </div>
          <div>
            <p className="mb-1.5 text-[13px] font-semibold text-ink">
              Foto de capa <span className="font-normal text-muted">(opcional)</span>
            </p>
            <ImageUpload
              cardId={cardId}
              usage="cover"
              value={content.coverPhoto}
              url={content.coverPhoto ? assetUrls[content.coverPhoto.path] : null}
              onChange={handleAsset('coverPhoto')}
              label="Enviar foto de capa"
              hint="Sem foto, entra uma arte gráfica do próprio modelo."
            />
          </div>
        </div>
      </div>
    </div>
  );
}
