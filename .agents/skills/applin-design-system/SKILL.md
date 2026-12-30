---
name: applin-design-system
description: Sistema de design, acessibilidade WCAG 2.2 AAA para público sênior (50+/60+), ergonomia cognitiva (IHC), hierarquia visual com Tailwind CSS v4 e diagramação editorial para artigos longos no portal Applin.
---

# Applin Design System: UI, Acessibilidade Sênior (WCAG 2.2) & IHC

Especificação canônica de design visual, experiência do usuário (UX), ergonomia cognitiva (IHC) e diagramação editorial para o portal **Applin** (`https://applin.com.br`).

Este documento reúne todas as diretrizes de interface para que desenvolvedores e agentes projetem telas com acessibilidade máxima, elegância visual e leitura sem fadiga (Next.js 16 + React 19 + Tailwind CSS v4 + shadcn/ui).

---

## 📌 Módulo 1: Hierarquia Visual & Tailwind CSS v4 (Refactoring UI)

### 1.1 Comece em Escala de Cinza (Grayscale First)
Antes de adicionar cores primárias ou botões chamativos, resolva a tela inteiramente em tons neutros (`zinc-50` a `zinc-900`):
* Se a interface não for nítida, legível e organizada em cinza, adicionar cores não corrigirá falhas estruturais de hierarquia.
* A cor é uma ferramenta funcional de destaque (CTAs principais, status, alertas), não mero preenchimento decorativo.

### 1.2 Hierarquia por Peso e Contraste (Não Apenas Tamanho)
Evite aumentar fontes para destacar tudo. No Applin, utilize a tríade **peso + contraste + espaçamento**:

```tsx
// ❌ Ruim: Tudo grande com o mesmo contraste
<div>
  <h3 className="text-xl font-bold text-black">Gerente de Logística</h3>
  <p className="text-lg text-black">São Paulo, SP</p>
  <span className="text-base text-black">CLT • R$ 6.500</span>
</div>

// ✅ Correto: Hierarquia intencional por peso e contraste
<div className="space-y-1">
  <h3 className="text-lg font-semibold text-zinc-900">Gerente de Logística</h3>
  <p className="text-sm font-normal text-zinc-600">São Paulo, SP</p>
  <span className="inline-block text-xs font-medium text-zinc-500">CLT • R$ 6.500</span>
</div>
```

* **Título Principal:** `font-semibold` ou `font-bold` com `text-zinc-900`.
* **Corpo / Texto Secundário:** `font-normal` com `text-zinc-600` ou `text-zinc-700`.
* **Metadados e Rótulos:** `font-medium` com `text-zinc-500` e tamanho reduzido (`text-xs` ou `text-sm`).

### 1.3 Escala Rígida de Espaçamento (Múltiplos de 4px / 8px)
Nunca utilize margens ou paddings arbitrários. Use a escala fixa do Tailwind:

| Token Tailwind | Pixels | Aplicação Recomendada |
|---|---|---|
| `gap-1` / `p-1` | 4px | Espaçamento micro (entre ícone e texto) |
| `gap-2` / `p-2` | 8px | Itens de lista densos, tags, badges |
| `gap-3` / `p-3` | 12px | Padding interno de inputs e botões compactos |
| `gap-4` / `p-4` | 16px | Padding padrão de cards pequenos, campos de formulário |
| `gap-6` / `p-6` | 24px | Padding de cards de conteúdo, gap entre colunas de grid |
| `gap-8` / `p-8` | 32px | Separação entre seções de um artigo |
| `gap-12` / `py-12` | 48px | Respiro vertical entre grandes faixas da página |

---

## ♿ Módulo 2: Acessibilidade & Usabilidade Sênior 50+/60+ (WCAG 2.2 AAA)

O público maduro (45+, 50+, 60+) é persona central do Applin. O design deve acomodar alterações fisiológicas naturais (presbiopia, menor sensibilidade ao contraste, tremores leves e aversão a interfaces caóticas):

### 2.1 Tipografia Confortável & Contraste Estrito (Meta AAA)
* **Família Tipográfica Unificada:** **`Inter`** (`--font-sans` e `--font-heading`, pesos `400` corpo, `600` negritos internos, `700` títulos), com suavização nativa (`auto`, sem `antialiased` forçado). Proibido usar `font-serif` em UI, cards ou títulos editoriais.
* **Texto Base de Leitura (Corpo):** **`17px` a `18px`** (`clamp(1.0625rem, 0.4vw + 0.98rem, 1.125rem)`) com `line-height: 1.7` no desktop e no mobile (lede/intro mínimo `17px` no mobile).
* **Notas de Rodapé:** **NUNCA abaixo de 14px** (`text-sm`). Evite `text-xs` em instruções operacionais importantes.
* **Contraste 7:1 (WCAG AAA):** Texto escuro (`zinc-900` ou `zinc-800`) sobre fundos claros (`bg-white` ou `bg-zinc-50`). Proibido texto cinza claro sobre branco ou texto sobre fotos sem overlay escuro de pelo menos 75%.
* **Suporte a Zoom:** A interface deve suportar zoom de navegador de até **200%** sem quebra de layout ou sobreposição.

### 2.2 Alvos de Toque Generosos (Target Size) & Fitts' Law
* A norma WCAG 2.2 exige no mínimo 24×24px. No Applin, o padrão obrigatório é **no mínimo 44×44px a 48×48px** para botões, checkboxes, links isolados e inputs:
  ```tsx
  <button className="min-h-[48px] px-6 py-3 rounded-lg text-base font-medium bg-zinc-900 text-white hover:bg-zinc-800 transition-colors cursor-pointer">
    Baixar Modelo em DOCX
  </button>
  ```
* **Espaçamento Seguro:** Mantenha pelo menos **8px a 12px de distância física** entre links ou botões vizinhos para evitar cliques acidentais.
* **Zero Gestos Complexos:** Proibido drag-and-drop obrigatório, movimentos de pinça ou gestos de swipe para ações essenciais. Todo fluxo deve ser completável via clique/toque simples.

---

## 🧠 Módulo 3: Interação Humano-Computador (IHC) & Ergonomia Cognitiva

### 3.1 Affordance Perceptível & Zero Ícones Misteriosos
* **Signifiers Explícitos:** Botões devem parecer clicáveis (cor de fundo nítida, borda suave ou sombra). Links inline devem ter `underline` ou `hover:underline` evidente.
* **Rótulos Textuais Obrigatórios:** NUNCA use um ícone isolado (apenas lupa, disquete ou engrenagem). Acompanhe sempre com texto explicativo (*"Buscar artigos"*, *"Copiar modelo"*):
  ```tsx
  // ✅ Correto: Ícone + Rótulo textual claro
  <button className="inline-flex items-center gap-2 min-h-[48px] px-4 py-2 ...">
    <Search className="w-5 h-5 text-zinc-500" aria-hidden="true" />
    <span>Buscar Guias e Modelos</span>
  </button>
  ```

### 3.2 Feedback Imediato (< 100ms) e Prevenção de Erros
* **Microinterações:** Hover, foco e clique devem responder em **menos de 100ms** (`transition-colors`, `active:scale-[0.98]`).
* **Operações Assíncronas:** Exiba sempre feedback visual (*"Processando..."*, *"Salvando..."*) e desabilite botões durante o envio (`disabled:opacity-60 disabled:cursor-not-allowed`) para impedir duplo envio.
* **Respeito à Memória de Trabalho (7 ± 2 itens):** Limite grupos de opções simultâneas, forneça breadcrumbs visuais e utilize confirmações claras para ações destrutivas.

---

## 📰 Módulo 4: Diagramação Editorial & Ritmo de Leitura

Padrões de layout para guias analíticos e artigos longos (1.500 a 3.500 palavras):

### 4.1 Comprimento de Linha Ótimo (Measure)
* O texto corrido deve manter **60 a 75 caracteres por linha** (`max-w-prose` ou `max-w-3xl`). Linhas mais longas causam fadiga visual; linhas curtas quebram o fluxo de raciocínio.
* Margem constante entre parágrafos de 20px a 24px (`space-y-6` ou `mb-6`).

### 4.2 Anatomia de um Artigo Editorial no Applin
```text
┌──────────────────────────────────────────────────────────────┐
│ [Kicker / Chapéu] CURRÍCULO ATS • 10 MIN DE LEITURA          │
│                                                              │
│ Título H1 Forte e Magnético                                  │
│                                                              │
│ [Linha-fina / Lede] Resumo contextualizado em 2 linhas       │
│                                                              │
│ [Byline Minimalista] Por Genildo Burgos • Atualizado em...   │
├──────────────────────────────────────────────────────────────┤
│ [Hero Answer] Caixa destacada com resposta direta (35-60 pal)│
├──────────────────────────────────────────────────────────────┤
│ [TOC / Índice Interativo e Recolhível]                       │
├──────────────────────────────────────────────────────────────┤
│ [Corpo do Texto: H2 e H3 a cada 300 palavras]                │
│                                                              │
│   ┌────────────────────────────────────────────────────────┐ │
│   │ [Example Box / Script STAR de Entrevista]              │ │
│   └────────────────────────────────────────────────────────┘ │
│                                                              │
│   ┌────────────────────────────────────────────────────────┐ │
│   │ [Callout Box / Dica Prática de Conformidade]           │ │
│   └────────────────────────────────────────────────────────┘ │
│                                                              │
│ [Tabela Comparativa / Antes vs. Depois em 6 Setores]         │
├──────────────────────────────────────────────────────────────┤
│ [Checklist Pré-Envio de Candidatura]                         │
├──────────────────────────────────────────────────────────────┤
│ [FAQ Estruturada com detalhes/summary nativo]                │
├──────────────────────────────────────────────────────────────┤
│ [Fontes Normativas Oficiais: CBO, MTE, Harvard FAS]          │
└──────────────────────────────────────────────────────────────┘
```

### 4.3 Componentes Nativos Sem Dependências Pesadas
* **Carrosséis:** CSS Tailwind nativo (`overflow-x-auto snap-x snap-mandatory flex`).
* **FAQs / Accordions:** HTML nativo sem JavaScript client-side:
  ```html
  <details className="group border-b border-zinc-200 py-4">
    <summary className="flex cursor-pointer items-center justify-between font-medium text-zinc-900">
      <span>Pergunta frequente?</span>
      <ChevronDown className="w-5 h-5 transition-transform group-open:rotate-180" />
    </summary>
    <div className="pt-3 text-base text-zinc-700 leading-relaxed">
      Resposta detalhada...
    </div>
  </details>
  ```

---

## 📌 Módulo 5: Auditoria Contínua de UX e CRO com Microsoft Clarity MCP

O portal Applin integra o **Microsoft Clarity** via script assíncrono em `src/app/AppRootLayout.tsx`, helper tipado em `src/lib/analytics/clarity.ts` e rastreador de rotas em `src/components/providers/ClarityTracker.tsx`.

Através do MCP `@microsoft/clarity-mcp-server` (`ServerName="clarity"`), agentes devem auditar a usabilidade real:

### 5.1 Heurísticas Comportamentais de Usabilidade (IHC)
1. **Rage Clicks (Cliques de Raiva):**
   - Ocorre quando o usuário clica repetidamente no mesmo botão em curto intervalo.
   - Diagnóstico: Botões de "Copiar Modelo Completo" sem feedback visual imediato (ex.: alteração do ícone para *Check* e rótulo "Copiado!").
   - Ação corretiva: Assegurar `navigator.clipboard` com confirmação visual táctil e sem atraso na UI.

2. **Dead Clicks (Cliques Mortos):**
   - Usuário clica em elementos de texto, badges, caixas de exemplo ou imagens acreditando que são interativos.
   - Ação corretiva: Se um elemento parece clicável mas não é, remova pistas visuais de botão (cursores incorretos, sombras excessivas) ou transforme-o em link funcional.

3. **Excessive Scrolling / Quick Backs:**
   - Rolagem rápida para cima e para baixo ou retorno imediato para a busca (dwell time < 10 segundos).
   - Diagnóstico: O leitor não encontrou a resposta rápida no topo da página.
   - Ação corretiva: Fortalecer a *Hero Answer* sob o H1 e antecipar o Sumário Navegável (TOC).

### 5.2 Privacidade e Mascaramento LGPD no Design
- Todo campo de formulário ou dado inserido por usuários deve conter o atributo `data-clarity-mask="true"`.
- O portal Applin prioriza a privacidade: nunca exiba ou colete dados sensíveis sem proteção visual em gravações.

