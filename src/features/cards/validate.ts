import { resolveQuickAction } from './links';
import { actionKey, LIMITS, type CardContent } from './schema';

export type ExportSection = 'identity' | 'actions' | 'catalog' | 'info';

export interface ExportIssue {
  /** Caminho lógico do campo, usado pela interface para navegar até o painel certo. */
  path: string;
  section: ExportSection;
  message: string;
}

/**
 * Regras que bloqueiam o download do PDF. Rascunhos podem estar incompletos;
 * só a exportação exige estes campos.
 */
export function validateForExport(input: { content: CardContent }): ExportIssue[] {
  const content = input.content;
  const issues: ExportIssue[] = [];
  const seen = new Set<string>();

  const add = (issue: ExportIssue) => {
    const key = `${issue.section}:${issue.path}`;
    if (seen.has(key)) return;
    seen.add(key);
    issues.push(issue);
  };

  // Identidade
  if (content.businessName.trim().length < 2) {
    add({
      path: 'businessName',
      section: 'identity',
      message: content.businessName.trim() ? 'O nome do negócio precisa ter pelo menos 2 caracteres.' : 'Dê um nome ao seu negócio.',
    });
  }

  // Botões rápidos
  const actionNames: Record<string, string> = {
    whatsapp: 'WhatsApp',
    phone: 'Ligar',
    instagram: 'Instagram',
    location: 'Localização',
    website: 'Site',
    email: 'E-mail',
    custom: 'Link livre',
  };
  let validQuickActions = 0;
  let whatsappAction = content.actions.find((action) => action.type === 'whatsapp');

  for (const action of content.actions) {
    if (!action.enabled) continue;
    const key = actionKey(action);
    const label = action.label.trim();
    const actionName = actionNames[action.type] ?? 'Botão';
    if (!label) {
      add({
        path: `actions.${key}.label`,
        section: 'actions',
        message: `Dê um nome para o botão ${actionName} (ex.: “Falar no WhatsApp”).`,
      });
    }

    const resolved = resolveQuickAction(action, content);
    if (!resolved.ok) {
      if (action.type === 'location') {
        add({ path: 'address', section: 'info', message: resolved.error });
      } else {
        const isEmpty = !action.value.trim();
        const friendly = isEmpty
          ? `Preencha o campo do botão ${actionName} para ele aparecer no cartão.`
          : `${actionName}: ${resolved.error}`;
        add({ path: `actions.${key}.value`, section: 'actions', message: friendly });
      }
      continue;
    }
    if (label) validQuickActions++;
  }

  // Endereço também é usado pelo botão de localização quando ativo (coberto acima).

  // Catálogo
  const catalog = content.catalog;
  const allItems = catalog.categories.flatMap((category) => category.items);
  const hasOrderableItem = catalog.enabled && allItems.some((item) => item.action);

  if (catalog.enabled) {
    if (!catalog.title.trim()) {
      add({ path: 'catalog.title', section: 'catalog', message: 'Dê um título ao catálogo (ex.: Serviços, Menu).' });
    }

    if (catalog.categories.length === 0 || allItems.length === 0) {
      add({
        path: 'catalog.categories',
        section: 'catalog',
        message: 'Adicione ao menos um serviço ou item ao catálogo, ou desative o catálogo.',
      });
    }

    if (catalog.categories.length > LIMITS.maxCategories) {
      add({
        path: 'catalog.categories',
        section: 'catalog',
        message: `O catálogo permite no máximo ${LIMITS.maxCategories} categorias.`,
      });
    }
    if (allItems.length > LIMITS.maxItems) {
      add({
        path: 'catalog.categories',
        section: 'catalog',
        message: `O catálogo permite no máximo ${LIMITS.maxItems} itens.`,
      });
    }

    for (const category of catalog.categories) {
      if (!category.name.trim()) {
        add({
          path: `catalog.categories.${category.id}.name`,
          section: 'catalog',
          message: 'Dê um nome para a categoria (ex.: Unhas, Hambúrgueres).',
        });
      }
      if (category.items.length === 0) {
        add({
          path: `catalog.categories.${category.id}.items`,
          section: 'catalog',
          message: 'Adicione ao menos um item ou remova a categoria vazia.',
        });
      }
      for (const item of category.items) {
        if (!item.name.trim()) {
          add({
            path: `catalog.categories.${category.id}.items.${item.id}.name`,
            section: 'catalog',
            message: 'Dê um nome para o item (ex.: Alongamento em gel).',
          });
        }
      }
    }

    if (!whatsappAction) {
      whatsappAction = content.actions.find((action) => action.type === 'whatsapp');
    }
    if (hasOrderableItem) {
      const resolvedWhatsApp = resolveQuickAction(
        whatsappAction ?? { type: 'whatsapp', enabled: false, label: 'WhatsApp', value: '' },
        content,
      );
      if (!resolvedWhatsApp.ok) {
        const hasValue = Boolean(whatsappAction?.value.trim());
        add({
          path: 'actions.whatsapp.value',
          section: 'actions',
          message: hasValue
            ? 'Para receber pedidos e agendamentos pelo catálogo, informe um número de WhatsApp válido na aba Botões.'
            : 'Para receber pedidos e agendamentos pelo catálogo, preencha o número do WhatsApp na aba Botões.',
        });
      }
    }
  }

  // Algo para o cliente acessar: um botão rápido válido ou um catálogo com itens.
  const hasCatalog = catalog.enabled && allItems.length > 0;
  if (validQuickActions === 0 && !hasCatalog) {
    add({
      path: 'actions',
      section: 'actions',
      message: 'Ative pelo menos um botão de contato ou o catálogo para o cartão ter algo para o cliente acessar.',
    });
  }

  return issues;
}
