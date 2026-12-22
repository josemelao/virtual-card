'use client';

import { Image as ImageIcon, ImagePlus, Images, Loader2, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { AssetRef, CardContent } from '@/features/cards/schema';
import { LIMITS } from '@/features/cards/schema';
import { Field, PanelIntro } from '@/features/editor/fields';
import { CoverPhotoAdjuster } from '@/features/editor/cover-photo-adjuster';
import { CoverPhotoDialog, uploadCardImageFile } from '@/features/editor/photo-dialog';
import { ScaledPage } from '@/features/preview/scaled-page';
import { cn } from '@/lib/utils';
import { RenderPage } from '@/templates/card-document';
import { modelTextFieldsFor } from '@/templates/model-texts';
import { defaultSignatureFor } from '@/templates/signatures';
import { TEXT_SCALE_OPTIONS, textScaleCssVars } from '@/templates/text-scale';
import type { CardRenderModel, FamilyDefinition } from '@/templates/types';

export type UpdateContent = (updater: (content: CardContent) => CardContent) => void;

export function IdentityPanel({
  cardId,
  familyKey,
  family,
  model,
  content,
  assetUrls,
  update,
  onAssetUrl,
}: {
  cardId: string;
  familyKey: string;
  family: FamilyDefinition;
  model: CardRenderModel;
  content: CardContent;
  assetUrls: Record<string, string>;
  update: UpdateContent;
  onAssetUrl: (path: string, url: string) => void;
}) {
  const [coverDialogOpen, setCoverDialogOpen] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const [logoError, setLogoError] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handleAsset = (field: 'logo' | 'coverPhoto') => (next: { ref: AssetRef; url: string } | null) => {
    if (next) onAssetUrl(next.ref.path, next.url);
    update((current) => ({ ...current, [field]: next ? next.ref : null }));
  };

  async function handleLogoFile(file: File | undefined) {
    if (!file) return;
    setLogoUploading(true);
    setLogoError(null);
    const result = await uploadCardImageFile(cardId, 'logo', file);
    setLogoUploading(false);
    if (!result.ok) {
      setLogoError(result.error);
      return;
    }
    onAssetUrl(result.ref.path, result.url);
    update((current) => ({ ...current, logo: result.ref }));
  }

  const defaultSignature = defaultSignatureFor(familyKey);
  const signatureValue = content.signature === null ? (defaultSignature ?? '') : content.signature;
  const logoUrl = content.logo ? assetUrls[content.logo.path] : null;
  const coverUrl = content.coverPhoto ? assetUrls[content.coverPhoto.path] : null;
  const activeScale = TEXT_SCALE_OPTIONS.find((option) => option.value === content.textScale) ?? TEXT_SCALE_OPTIONS[0];
  const modelTextFields = modelTextFieldsFor(familyKey);

  return (
    <div>
      <PanelIntro
        title="A sua identidade"
        description="O essencial para o cliente reconhecer o seu negócio de cara. Não precisa ter logo nem foto profissional: o modelo completa o visual."
      />

      <div className="space-y-3.5">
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
            rows={2}
            className="min-h-[68px]"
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
                    className="mt-1 block font-semibold text-accent underline decoration-accent/30 underline-offset-2 hover:text-accent-strong"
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
          <span id="text-scale-label" className="block text-[12.5px] font-semibold text-ink">
            Tamanho dos textos
          </span>
          <div
            role="radiogroup"
            aria-labelledby="text-scale-label"
            className="mt-1 grid grid-cols-3 gap-1 rounded-xl border border-line bg-paper p-1"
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
                    'h-9 rounded-lg text-[12.5px] font-bold transition',
                    active ? 'bg-surface text-ink shadow-sm' : 'text-muted hover:text-ink',
                  )}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{activeScale.description}</p>
        </div>

        {modelTextFields.length > 0 ? (
          <section aria-labelledby="identity-model-texts-title" data-model-texts className="border-t border-[var(--color-line)] pt-4">
            <div className="flex items-center justify-between gap-2">
              <h3 id="identity-model-texts-title" className="text-[13px] font-semibold text-ink">
                Textos do modelo
              </h3>
              <span className="text-[12px] text-muted">Opcional</span>
            </div>
            <p className="mt-1 text-[12px] leading-relaxed text-muted">
              Selos, etiquetas e registros deste modelo. Apague o texto para ocultar; você pode restaurar o padrão quando quiser.
            </p>
            <div className="mt-3 space-y-3">
              {modelTextFields.map(({ key, field }) => {
                const current = content.modelTexts[key];
                const value = current === null ? (field.default ?? '') : current;
                return (
                  <Field
                    key={key}
                    label={field.label}
                    htmlFor={`model-text-${key}`}
                    count={{ value: value.length, max: field.limit }}
                    hint={field.hint}
                  >
                    <Input
                      id={`model-text-${key}`}
                      value={value}
                      maxLength={field.limit}
                      placeholder={field.placeholder ?? 'Apague para ocultar'}
                      onChange={(event) =>
                        update((contentNow) => ({
                          ...contentNow,
                          modelTexts: {
                            ...contentNow.modelTexts,
                            [key]: event.target.value === '' ? '' : event.target.value,
                          },
                        }))
                      }
                    />
                    {current !== null ? (
                      <button
                        type="button"
                        onClick={() =>
                          update((contentNow) => ({
                            ...contentNow,
                            modelTexts: { ...contentNow.modelTexts, [key]: null },
                          }))
                        }
                        className="mt-1 block text-[12px] font-semibold text-accent underline decoration-accent/30 underline-offset-2 hover:text-accent-strong"
                      >
                        Restaurar padrão
                      </button>
                    ) : null}
                  </Field>
                );
              })}
            </div>
          </section>
        ) : null}

        <section aria-labelledby="identity-images-title" className="border-t border-line pt-4">
          <div className="flex items-center justify-between gap-2">
            <h3 id="identity-images-title" className="text-[13px] font-semibold text-ink">
              Imagens
            </h3>
            <span className="text-[12px] text-muted">Opcional</span>
          </div>
          <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
            <div className="flex min-w-0 items-center gap-2.5 rounded-2xl border border-line bg-paper/50 p-2.5">
              <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-surface">
                {logoUrl ? (
                  <img src={logoUrl} alt="Prévia de enviar logo" className="h-full w-full object-cover" />
                ) : (
                  <ImageIcon className="size-5 text-muted/50" aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-semibold text-ink">Logo</p>
                <p className="mt-0.5 text-[11px] leading-snug text-muted">{logoUrl ? 'Imagem atual' : 'Sem logo, usamos as iniciais.'}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="h-8 px-2.5 text-[12px]"
                    onClick={() => logoInputRef.current?.click()}
                    disabled={logoUploading}
                  >
                    {logoUploading ? <Loader2 className="size-3.5 animate-spin" aria-hidden="true" /> : <Upload className="size-3.5" aria-hidden="true" />}
                    {content.logo ? 'Trocar' : 'Enviar'}
                  </Button>
                  {content.logo ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2 text-[12px] text-muted hover:text-danger"
                      onClick={() => handleAsset('logo')(null)}
                      disabled={logoUploading}
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" /> Remover
                    </Button>
                  ) : null}
                </div>
                {logoError ? (
                  <p role="alert" className="mt-1 text-[11px] font-medium leading-snug text-danger">
                    {logoError}
                  </p>
                ) : null}
              </div>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                aria-label="Enviar logo"
                className="sr-only"
                tabIndex={-1}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = '';
                  void handleLogoFile(file);
                }}
              />
            </div>

            <div className="flex min-w-0 items-center gap-2.5 rounded-2xl border border-line bg-paper/50 p-2.5">
              <button
                type="button"
                onClick={() => setCoverDialogOpen(true)}
                aria-label="Abrir foto de capa"
                className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-surface transition hover:border-accent/60"
              >
                {coverUrl ? (
                  <img src={coverUrl} alt="Prévia de enviar foto de capa" className="h-full w-full object-cover" />
                ) : (
                  <ImagePlus className="size-5 text-muted/50" aria-hidden="true" />
                )}
              </button>
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-semibold text-ink">Foto de capa</p>
                <p className="mt-0.5 text-[11px] leading-snug text-muted">
                  {coverUrl ? 'Ajuste o enquadramento ou troque.' : 'Escolha uma foto gratuita ou envie.'}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="h-8 px-2.5 text-[12px]"
                    onClick={() => setCoverDialogOpen(true)}
                  >
                    <Images className="size-3.5" aria-hidden="true" />
                    {coverUrl ? 'Ajustar / Trocar' : 'Escolher foto'}
                  </Button>
                  {coverUrl ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-8 px-2 text-[12px] text-muted hover:text-danger"
                      onClick={() => handleAsset('coverPhoto')(null)}
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" /> Remover
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {coverUrl ? (
            <div className="editor-panel-enter mt-3.5 border-t border-line pt-3.5" data-cover-adjust-section>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="text-[13px] font-semibold text-ink">Ajustar foto de capa</h4>
                  <p className="mt-0.5 text-[11.5px] leading-snug text-muted">
                    Arraste (ou use as setas do teclado) para escolher o ponto focal e o zoom. O cartão atualiza ao vivo.
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-paper px-2 py-0.5 text-[12px] font-semibold text-muted">Ao vivo</span>
              </div>
              <div
                data-compact-preview
                className="mt-3 h-[230px] w-full overflow-hidden rounded-2xl border border-line bg-paper/60 lg:hidden"
              >
                <ScaledPage fit="contain" className="h-full w-full">
                  <div style={textScaleCssVars(model.textScale)}>
                    <RenderPage family={family} model={model} page={model.pages[0]} />
                  </div>
                </ScaledPage>
              </div>
              <CoverPhotoAdjuster content={content} url={coverUrl} update={update} className="mt-3" />
            </div>
          ) : null}
        </section>
      </div>

      {coverDialogOpen ? (
        <CoverPhotoDialog
          open={coverDialogOpen}
          onOpenChange={setCoverDialogOpen}
          cardId={cardId}
          currentUrl={coverUrl}
          onPicked={handleAsset('coverPhoto')}
          onRemove={() => handleAsset('coverPhoto')(null)}
        />
      ) : null}
    </div>
  );
}
