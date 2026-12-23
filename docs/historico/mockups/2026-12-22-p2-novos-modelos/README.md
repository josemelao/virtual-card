# Mockups — Novos modelos (pré-implementação)

Gerados em 22/12/2026 a partir de HTML/CSS estático (`render.cjs`), sem tocar no código do app.
Cada card foi desenhado em 1080×1920 px (9:16) e reduzido nas pranchas.

## Arquivos
- `novos-modelos-visao-geral.png` — visão geral com as 6 famílias × 4 acabamentos (24 modelos).
- `familia-pulso.png` — Pulso (Digital & Criadores): Neon, Chrom, Sunset, Menta · catálogo `bold`.
- `familia-estudio.png` — Estúdio (Portfólio & Criativos): Galeria, Carvão, Sálvia, Areia · catálogo `linen`.
- `familia-assinatura.png` — Assinatura (Consultoria & Autoridade): Marinho, Borgonha, Pedra, Esmeralda · catálogo `menu`.
- `familia-cuidado.png` — Cuidado (Saúde & Bem-estar): Sereno, Lavanda, Areia, Noite · catálogo `cards`.
- `familia-atelie.png` — Ateliê (Feito à mão & Encomendas): Kraft, Barro, Linho, Tinta · catálogo `cards`.
- `familia-rota.png` — Rota (Atende em domicílio & Autônomos): Laranja, Grafite, Azul, Verde · catálogo `bold`.

## Decisões visuais representadas
- **Capa**: cada família tem composição própria (Pulso = link-in-bio editorial; Estúdio = colagem/revista com moldura; Assinatura = brasão central serifado; Cuidado = arco orgânico + ilustração botânica; Ateliê = papel/carimbo/etiqueta; Rota = tipografia condensada + faixa de sinalização + blocos de ação).
- **Sem foto/logo**: Estúdio (Sálvia/Areia), Cuidado (Lavanda/Noite), Ateliê (Linho/Tinta) e Rota (todos) mostram o fallback gráfico sem foto; Assinatura é pensada para monograma. Pulso usa monograma como logo.
- **Catálogo**: os novos modelos reaproveitam as 4 variantes existentes (`bold`, `linen`, `menu`, `cards`) com os tokens de cor/fonte do acabamento.
- **Microtextos dos mockups**: selos, kickers, etiquetas e registros (ex.: “Disponível para projetos”, “Portfólio · 2026”, “Direção de arte”, “CRP 00/00000”, “Atendimento em domicílio”, “Agendamento online”, “Feito à mão”, “@liamarques”) são **exemplos ilustrativos**. Na implementação todos passam pelo sistema `modelTexts` (editáveis, ocultáveis ou com default por família); “CRP 00/00000” não é padrão — registro profissional fica vazio até o usuário preencher.
- **Nota**: os mockups são estáticos e ilustram direção de arte; comportamento adaptativo (herói fluido, tipografia por densidade, botões preenchendo sobra, limites de texto, imagens + 5 botões + preset Máximo) está especificado no plano `2026-12-22-p2-novos-modelos-nichos.md`.
