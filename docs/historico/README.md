# Histórico do projeto — Cartão do Bairro

Esta pasta reúne a **versão versionada** dos registros de evolução do projeto: linha do tempo, progresso (ledger de tarefas), decisões e bugs corrigidos, handoffs, planos executados e mockups/comparativos aprovados.

Antes esses arquivos ficavam fora do repositório (`C:\Users\PICHAU\.opencode\plan\`) ou em `.superpowers/sdd/evolucao/progress.md` (ignorado pelo git). Foram espelhados aqui para que qualquer pessoa consiga entender **o que foi feito, quando, por quê e como foi validado** sem depender de arquivos locais.

## Como navegar

| Documento | O que contém |
| --- | --- |
| [`linha-do-tempo.md`](./linha-do-tempo.md) | Cronologia das rodadas (base, ajustes A–I, feedback visual, P0, P1, P2, pós-QA, P4), commits principais, decisões e evidências de cada fase. |
| [`progresso.md`](./progresso.md) | Ledger consolidado de tarefas/checkpoints (o que estava em `.superpowers`), com status, commits e verificações. |
| [`decisoes.md`](./decisoes.md) | Decisões de produto e técnicas, bugs corrigidos e "quirks" conhecidos (com motivo e impacto). |
| [`handoffs/`](./handoffs/) | Handoffs por rodada (ponto de retomada, arquivos tocados, verificação, como regenerar artefatos). |
| [`planos/`](./planos/) | Planos executados (P0, P1, P2, P4), registro P3 Premium (backlog), estratégia de preço/posicionamento (Claude × Muse × síntese) e roteiro de validação pré-venda (23/12). |
| [`comparativos/`](./comparativos/) | Comparativos "antes × depois" que foram aprovados antes de codar (ex.: rodada P4). |
| [`mockups/`](./mockups/) | Mockups aprovados das novas famílias (P2). |

## Documentos relacionados no repositório

- [`../../RELATORIO.md`](../../RELATORIO.md) — relatório técnico completo por rodada, com evidências de testes.
- [`../../planejamento.md`](../../planejamento.md) — planejamento de produto, histórico resumido de commits e decisões de legibilidade.
- [`../../README.md`](../../README.md) — guia do projeto: funcionalidades, scripts, como testar, arquitetura e regras de layout/paginação.
- [`../guia-criacao-modelos.md`](../guia-criacao-modelos.md) — **receita canônica para criar/alterar modelos** (escopo, não escopo, passo a passo, definition of done e armadilhas); gatilho de agente na skill `.opencode/skills/criar-modelo/SKILL.md`.
- [`planos/2026-12-23-estrategia-preco-posicionamento.md`](./planos/2026-12-23-estrategia-preco-posicionamento.md) — decisões de produto, análises Claude/Muse, comparativo, síntese de preço (Free × Pro × Founder) e pesquisa web.
- [`planos/2026-12-23-roteiro-validacao-pre-venda.md`](./planos/2026-12-23-roteiro-validacao-pre-venda.md) — roteiro concierge de validação (20 negócios, oferta Fundador R$ 197/ano, critérios de decisão).
- [`../superpowers/specs/`](../superpowers/specs/) e [`../superpowers/plans/`](../superpowers/plans/) — especificação e plano iniciais (17/12/2026).
- [`../qa/`](../qa/) — 36 lâminas de QA visual (normal e `stress@Máximo`) das 18 famílias.
- [`../screenshots/`](../screenshots/) — capturas de tela desktop/celular revisadas.
- [`../examples/`](../examples/) — PDFs de exemplo e prévia Open Graph.
- [`../../public/gallery/`](../../public/gallery/) — miniaturas dos 72 modelos.

## Convenção para as próximas rodadas

Ao fechar uma rodada:

1. Atualizar [`progresso.md`](./progresso.md) (checkpoints concluídos, evidências e pendências).
2. Atualizar [`linha-do-tempo.md`](./linha-do-tempo.md) (rodada, commits, decisões, arquivos de referência).
3. Salvar o handoff em `handoffs/AAAA-MM-DD-<assunto>.md` (ponto de retomada, o que mudou, como validar/regenerar).
4. Se houve plano aprovado antes de codar, salvar em `planos/AAAA-MM-DD-<assunto>.md`; comparativos/mockups em `comparativos/` ou `mockups/`.
5. Atualizar `README.md`, `RELATORIO.md` e `planejamento.md` com o resumo e as evidências.
6. Se a rodada mexeu em família/modelo/acabamento/layout, atualizar também [`../guia-criacao-modelos.md`](../guia-criacao-modelos.md) e `decisoes.md` com as regras definidas.
7. Regenerar os artefatos afetados (`npm run qa:visual`, `npm run gallery:generate`, capturas e exemplos) e commitar docs + código juntos; push em `origin main`.

> Observação: o histórico anterior a 22/12/2026 está consolidado em [`../../planejamento.md`](../../planejamento.md) (seção 2) e [`../../RELATORIO.md`](../../RELATORIO.md) (seções 7–14). A partir de 22/12/2026, os planos e o ledger também passaram a ser espelhados nesta pasta.
