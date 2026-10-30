---
name: refactoring-ui
description: Princípios práticos de UI design para desenvolvedores: hierarquia visual por peso e cor, escalas fixas de espaçamento (4px/8px), profundidade com sombras suaves, menos bordas pesadas e alinhamento intencional com Tailwind CSS.
---

# Refactoring UI — Padrões Visuais para o Applin

Guia prático de engenharia de interface e refinamento visual baseado nos princípios do *Refactoring UI* (Adam Wathan & Steve Schoger), adaptado para **Next.js 16 + Tailwind CSS v4**.

---

## 1. Comece em Escala de Cinza (Grayscale First)

Antes de escolher cores primárias ou botões chamativos, resolva a tela inteiramente em preto, branco e tons de cinza (`zinc-50` a `zinc-900`):

1. **Validação do Layout:** Se a interface não parecer organizada, legível e hierárquica em cinza, adicionar cores não resolverá o problema estrutural.
2. **Uso Econômico da Cor:** A cor deve ser uma ferramenta de destaque funcional (CTAs primários, estados de status, alertas), não mero preenchimento decorativo.

---

## 2. Hierarquia Visual por Peso e Cor (Não apenas Tamanho)

O erro mais comum é tentar destacar tudo aumentando a fonte. No Applin, utilize a tríade **peso + contraste + espaçamento**:

```html
<!-- Ruim: Tudo grande ou com a mesma cor -->
<div>
  <h3 class="text-xl font-bold text-black">Gerente de Logística</h3>
  <p class="text-lg text-black">São Paulo, SP</p>
  <span class="text-base text-black">CLT • R$ 6.500</span>
</div>

<!-- Bom: Hierarquia deliberada por peso e contraste -->
<div class="space-y-1">
  <h3 class="text-lg font-semibold text-zinc-900">Gerente de Logística</h3>
  <p class="text-sm font-normal text-zinc-600">São Paulo, SP</p>
  <span class="inline-block text-xs font-medium text-zinc-500">CLT • R$ 6.500</span>
</div>
```

* **Título Principal:** `font-semibold` ou `font-bold` com `text-zinc-900`.
* **Texto Secundário / Corpo:** `font-normal` com `text-zinc-600` ou `text-zinc-700`.
* **Metadados e Rótulos:** `font-medium` ou `font-normal` com `text-zinc-500` e tamanho reduzido (`text-xs` ou `text-sm`).

---

## 3. Escala Rígida de Espaçamento (Multiplos de 4px / 8px)

Nunca invente margens ou paddings arbitrários como `margin: 13px`. Utilize exclusivamente a escala padrão:

| Tailwind Token | Pixels | Uso Recomendado |
|---|---|---|
| `gap-1` / `p-1` | 4px | Espaçamento micro (entre ícone e rótulo) |
| `gap-2` / `p-2` | 8px | Itens de lista densos, tags, badges |
| `gap-3` / `p-3` | 12px | Padding interno de inputs e botões compactos |
| `gap-4` / `p-4` | 16px | Padding padrão de cards pequenos, espaçamento de formulários |
| `gap-6` / `p-6` | 24px | Padding de cards de conteúdo, gap entre colunas de grid |
| `gap-8` / `p-8` | 32px | Separação entre seções de um artigo |
| `gap-12` / `py-12` | 48px | Respiro vertical entre grandes faixas da página |

> **Regra de Agrupamento:** Elementos semanticamente relacionados devem estar mais próximos entre si do que de elementos estranhos (Lei da Proximidade da Gestalt).

---

## 4. Menos Bordas, Mais Profundidade e Contraste de Fundo

Interfaces amadoras colocam bordas sólidas em volta de cada elemento, criando poluição visual (grid effect).

* **Em vez de bordas duras:**
  * Use contraste sutil de fundo: card com `bg-white` sobre fundo da página `bg-zinc-50` ou `bg-zinc-100/60`.
  * Use sombra suave multicamada: `shadow-sm` ou `shadow-[0_1px_3px_rgba(0,0,0,0.05)]`.
  * Se usar borda, prefira cores ultra sutis: `border border-zinc-200/80` ou `divide-y divide-zinc-100`.

---

## 5. Alinhamento e Escaneabilidade

* **Alinhamento à Esquerda:** Quase todo texto corrido de mais de 2 linhas DEVE ser alinhado à esquerda (`text-left`). Evite texto justificado na web (gera "rios" de espaço em branco) e evite texto centralizado longo (obriga o olho a procurar o início de cada linha).
* **Alinhamento Numérico:** Em tabelas financeiras ou de salários (CBO/MTE), alinhe números à direita (`text-right`) para facilitar a comparação rápida de grandezas decimais.
* **Rótulos e Valores:** Em listagens de metadados, posicione o rótulo acima do valor ou mantenha uma coluna com largura fixa para evitar quebras visuais desconexas.

---

## 6. Checklist de Refatoração de UI

Antes de finalizar qualquer tela ou componente no Applin, cheque:

- [ ] O contraste de texto atende no mínimo WCAG AA (ou AAA para elementos sênior)?
- [ ] O espaçamento vertical segue rigorosamente a escala de múltiplos de 4px/8px?
- [ ] Há excesso de linhas divisórias ou bordas pesadas que podem ser substituídas por respiro?
- [ ] O botão de ação primária (CTA) é o único elemento de alto contraste e cor saturada na tela?
- [ ] Os campos de formulário e botões possuem altura suficiente (mínimo 44px de área de clique)?
