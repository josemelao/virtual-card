'use client';

import type { AssetRef, CardContent } from '@/features/cards/schema';
import { LIMITS } from '@/features/cards/schema';
import { CoverPhotoAdjuster } from '@/features/editor/cover-photo-adjuster';
import { Field, PanelIntro } from '@/features/editor/fields';
import { ImageUpload } from '@/features/editor/image-upload';
import { StockPicker } from '@/features/editor/stock-picker';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { defaultSignatureFor } from '@/templates/signatures';
import { TEXT_SCALE_OPTIONS } from '@/templates/text-scale';

export type UpdateContent = (updater: (content: CardContent) => CardContent) => void;

export function IdentityPanel({
  cardId,
  familyKey,
  content,
  assetUrls,
  update,
  onAssetUrl,
}: {
  cardId: string;
  familyKey: string;
  content: CardContent;
  assetUrls: Record<string, string>;
  update: UpdateContent;
  onAssetUrl: (path: string, url: string) => void;
}) {
  const handleAsset = (field: 'logo' | 'coverPhoto') => (next: { ref: AssetRef; url: string } | null) => {
    if (next) onAssetUrl(next.ref.path, next.url);
    update((current) => ({ ...current, [field]: next ? next.ref : null }));
  };

  const defaultSignature = defaultSignatureFor(familyKey);
  const signatureValue = content.signature === null ? (defaultSignature ?? '') : content.signature;
  const coverUrl = content.coverPhoto ? assetUrls[content.coverPhoto.path] : null;
  const activeScale = TEXT_SCALE_OPTIONS.find((option) => option.value === content.textScale) ?? TEXT_SCALE_OPTIONS[1];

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
          hint="Uma ou duas frases sobre o seu negócio. No cartão, o texto aparece inteiro em até 3 linhas."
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

        {defaultSignature ? (
          <Field
            label="Frase de assinatura"
            htmlFor="identity-signature"
            optional
            count={{ value: signatureValue.length, max: LIMITS.signature }}
            hint={
              <>
                Aparece neste modelo no lugar da frase padrão “{defaultSignature}”. Deixe em branco para esconder.{' '}
                {content.signature !== null ? (
                  <button
                    type="button"
                    onClick={() => update((current) => ({ ...current, signature: null }))}
                    className="font-semibold text-accent underline decoration-accent/30 underline-offset-2 hover:text-accent-strong"
                  >
                    Usar frase padrão
                  </button>
                ) : null}
              </>
            }
          >
            <Input
              id="identity-signature"
              value={signatureValue}
              onChange={(event) => update((current) => ({ ...current, signature: event.target.value }))}
              maxLength={LIMITS.signature}
              placeholder={defaultSignature}
            />
          </Field>
        ) : null}

        <div>
          <span id="text-scale-label" className="block text-[13px] font-semibold text-ink">
            Tamanho dos textos
          </span>
          <div
            role="radiogroup"
            aria-labelledby="text-scale-label"
            className="mt-1.5 grid grid-cols-3 gap-1 rounded-xl border border-line bg-paper p-1"
          >
            {TEXT_SCALE_OPTIONS.map((option) => {
              const active = content.textScale === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => update((current) => ({ ...current, textScale: option.value }))}
                  className={cn(
                    'h-10 rounded-lg text-[12.5px] font-bold transition',
                    active ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink',
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-muted">
            {activeScale.description} Afeta descrição, informações, botões e textos do catálogo.
          </p>
        </div>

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
              url={coverUrl}
              onChange={handleAsset('coverPhoto')}
              label="Enviar foto de capa"
              hint="Sem foto, entra uma arte gráfica do próprio modelo."
            />
            {coverUrl ? <CoverPhotoAdjuster content={content} url={coverUrl} update={update} /> : null}
            <StockPicker cardId={cardId} usage="cover" onPicked={handleAsset('coverPhoto')} />
          </div>
        </div>
      </div>
    </div>
  );
}
