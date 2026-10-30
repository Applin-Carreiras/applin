---
name: editorial-design
description: Diretrizes de design editorial e diagramação de artigos longos: tipografia confortável (60-75ch), kickers, pull quotes, lead paragraphs, caixas de destaque, bylines e ritmo visual para guias práticos de carreira.
---

# Design Editorial & Layout Jornalístico — Applin

Padrões de diagramação, tipografia e ritmo de leitura para os guias longos, artigos analíticos e tutoriais de carreira do **Applin** (`https://applin.com.br`).

---

## 1. Tipografia e Ritmo de Leitura (Measure & Leading)

Artigos longos de orientação profissional (1.500 a 3.000 palavras) exigem conforto visual prolongado para evitar fadiga de leitura:

* **Comprimento de Linha Ótimo (Measure):** Entre **60 e 75 caracteres por linha** (`max-w-prose` ou `max-w-3xl`). Linhas mais longas fazem o olho se perder ao saltar para a linha seguinte; linhas curtas demais quebram o fluxo de pensamento.
* **Tamanho de Fonte do Corpo:** Mínimo de **18px** (`text-[1.125rem]` ou `text-lg`) no desktop e **16px** (`text-base`) no mobile.
* **Altura de Linha (Line-height / Leading):** Entre **1.6 e 1.8** (`leading-relaxed` a `leading-loose`) para o texto corrido.
* **Espaçamento entre Parágrafos:** Margem inferior constante de 20px a 24px (`space-y-6` ou `mb-6`), evitando blocos de texto maciços.

---

## 2. Anatomia Editorial de um Artigo do Applin

```text
┌──────────────────────────────────────────────────────────────┐
│ [Kicker / Chapéu] CURRÍCULO ATS • 6 MIN DE LEITURA           │
│                                                              │
│ Alternativa ao Canva para Currículo ATS: Por Que Modelos     │
│ Visuais São Reprovados na Triagem Automatizada               │
│                                                              │
│ [Linha-fina / Lede] Entenda por que sistemas de recrutamento │
│ descartam arquivos com colunas flutuantes e como exportar... │
│                                                              │
│ [Byline] Por Genildo Burgos • Revisado em 22 de Outubro      │
├──────────────────────────────────────────────────────────────┤
│ [Índice do Artigo / TOC Interativo]                          │
├──────────────────────────────────────────────────────────────┤
│ [Corpo do Texto com Subtítulos H2/H3 a cada 300 palavras]    │
│                                                              │
│   ┌────────────────────────────────────────────────────────┐ │
│   │ [Pull Quote / Citação Destacada]                       │ │
│   │ "O robô de triagem não lê design gráfico; ele extrai   │ │
│   │  texto linear em código puro."                         │ │
│   └────────────────────────────────────────────────────────┘ │
│                                                              │
│   ┌────────────────────────────────────────────────────────┐ │
│   │ [Callout Box / Dica Prática de ATS]                    │ │
│   │ 💡 Dica de Ouro: Evite tabelas complexas no Word...    │ │
│   └────────────────────────────────────────────────────────┘ │
│                                                              │
│ [Tabela Comparativa / Componente Antes e Depois]             │
├──────────────────────────────────────────────────────────────┤
│ [Perguntas Frequentes / FAQ Estruturada]                     │
├──────────────────────────────────────────────────────────────┤
│ [Fontes Normativas e Bibliografia: CBO / MTE / IBGE]         │
└──────────────────────────────────────────────────────────────┘
```

---

## 3. Elementos Editoriais Obrigatórios

### A. Chapéu (Kicker) e Categoria
* Texto curto em caixa alta, discreto, posicionado logo acima do título principal (`text-xs font-semibold uppercase tracking-wider text-emerald-700`).

### B. Linha-fina (Lede / Resumo)
* Primeiro parágrafo ou subtítulo introdutório com tipografia ampliada (`text-lg md:text-xl text-zinc-600 leading-relaxed font-normal`).
* Deve conter a **resposta direta à dor principal do leitor** nos primeiros 100 caracteres (`heroAnswer`).

### C. Byline e Sinais de Confiança E-E-A-T
* Foto do autor/revisor com formato circular (`rounded-full w-10 h-10`).
* Nome do autor vinculado à sua página de biografia (`/autor/[author]`).
* Data de publicação e data de revisão explícita com selo de verificação humana.
* Tempo estimado de leitura calculado dinamicamente.

### D. Pull Quotes (Frases em Destaque)
* Usadas para quebrar a monotonia visual de artigos densos.
* Estilo: texto em tamanho `text-xl md:text-2xl font-serif italic text-zinc-800 border-l-4 border-emerald-600 pl-6 my-8`.

### E. Caixas de Destaque (Callout Boxes)
* Containers de aviso, notas legais CLT ou dicas técnicas ATS.
* Fundo sutil (`bg-zinc-50` ou `bg-amber-50/60`), borda arredondada (`rounded-lg`), ícone indicativo e texto bem contrastado.

### F. Fontes e Metadologia (Selo de Transparência)
* Todo artigo analítico encerra com uma lista explícita de fontes consultadas: links para portais oficiais (`gov.br`, MTE, CBO, IBGE) e data do último acesso, sustentando o critério E-E-A-T do Google.

---

## 4. Checklist de Diagramação Editorial

- [ ] A largura do conteúdo está contida em no máximo `max-w-3xl` (evitando linhas que cruzam a tela toda)?
- [ ] O artigo possui um subtítulo H2 ou H3 a cada 250-350 palavras?
- [ ] As imagens possuem tags `<figure>` com `<figcaption>` explicativo e créditos?
- [ ] Existe pelo menos um componente visual diferenciado (tabela, checklist ou callout box)?
- [ ] O sumário (TOC) permite pular direto para as seções principais?
