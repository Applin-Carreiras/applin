---
name: accessibility-seniors
description: Diretrizes de usabilidade e acessibilidade para o público 50+/60+ e conformidade WCAG 2.2: contraste ampliado (AAA 7:1), fonte base confortável (>= 18px), alvos de toque generosos (>= 48px), rótulos explícitos com ícones e navegação sem pressa.
---

# Acessibilidade & Usabilidade para Público 50+/60+ (WCAG 2.2)

Especificação de experiência do usuário voltada para trabalhadores maduros, profissionais em transição de carreira após os 40/50 anos e pessoas da terceira idade no **Applin** (`https://applin.com.br`).

---

## 1. Contexto & Fatores Fisiológicos e Cognitivos

O público sênior (50+, 60+) enfrenta alterações naturais relacionadas à idade que afetam diretamente o uso de smartphones e computadores:
1. **Presbiopia e Perda de Sensibilidade ao Contraste:** Dificuldade para ler textos pequenos e distinguir tons semelhantes de cinza.
2. **Declínio Motor Leve e Tremores:** Dificuldade em acertar botões pequenos e propensão a cliques acidentais.
3. **Sobrecarga de Atenção e Ansiedade Digital:** Interfaces com muitos estímulos piscando, contadores regressivos ou botões sem rótulo claro geram insegurança.

---

## 2. Princípios Visuais (Tipografia e Contraste)

### A. Escala de Fonte Ampliada
* **Texto de Leitura (Corpo):** Mínimo de **18px** (`text-lg` ou `1.125rem`) com `leading-relaxed` (1.6 a 1.7).
* **Notas de Rodapé e Metadados:** **NUNCA abaixo de 14px** (`text-sm`). Evite o uso de `text-xs` (12px) em instruções importantes.
* **Tipografia com Caracteres Distintos:** Evite fontes com ambiguidade entre `I` (i maiúsculo), `l` (L minúsculo) e `1` (número um).

### B. Contraste de Cor Rigoroso (Meta WCAG AAA)
* **Texto Normal:** Contraste mínimo de **7:1** contra o fundo (excede o requisito mínimo de 4.5:1 do nível AA).
* **Fundos de Texto:** Mantenha texto preto/chumbo escuro (`zinc-900` ou `zinc-800`) sobre fundo branco (`bg-white`) ou cinza muito claro (`bg-zinc-50`).
* **Proibição Estrita:** NUNCA coloque texto cinza claro sobre fundo branco, nem texto sobre fotos sem um overlay escuro de pelo menos 75% de opacidade.

### C. Suporte a Zoom sem Quebra
* A interface deve suportar zoom de navegador de até **200%** sem perda de conteúdo ou sobreposição de caixas de texto.

---

## 3. Ergonomia de Toque e Interação Motora

### A. Alvos de Toque Generosos (Target Size)
* A norma WCAG 2.2 (Critério 2.5.8) exige no mínimo 24×24px. Para o público sênior do Applin, o padrão obrigatório é **no mínimo 44×44px a 48×48px** para qualquer botão, link, checkbox ou campo de entrada:
  ```html
  <!-- Botão ergonômico sênior -->
  <button class="min-h-[48px] px-6 py-3 rounded-lg text-base font-medium ...">
    Baixar Modelo em DOCX
  </button>
  ```

### B. Espaçamento Seguro entre Alvos
* Deixe pelo menos **8px a 12px de distância física** entre links ou botões próximos para prevenir toques involuntários.

### C. Zero Gestos Complexos
* Não utilize drag-and-drop obrigatório, movimentos de pinça ou gestos de swipe para ações essenciais. Todo fluxo deve ser realizável via **clique ou toque simples**.

---

## 4. Clareza Cognitiva e Navegação Sem Fricção

### A. Rótulos Textuais Explícitos (Sem Ícones Misteriosos)
* Um ícone sozinho (ex: apenas uma lupa, uma engrenagem ou um disquete) gera hesitação no usuário maduro.
* **Regra:** Sempre acompanhe o ícone com seu rótulo em texto claro:
  ```html
  <!-- Ruim: Apenas ícone de download -->
  <button aria-label="Baixar"><DownloadIcon /></button>

  <!-- Bom: Ícone acompanhado de texto descritivo -->
  <button class="flex items-center gap-2">
    <DownloadIcon aria-hidden="true" />
    <span>Baixar Modelo Gratuito</span>
  </button>
  ```

### B. Anel de Foco para Navegação por Teclado (WCAG 2.2 SC 2.4.11)
* Usuários que navegam com teclado ou leitores de tela devem ver com clareza cristalina onde o cursor está:
  ```css
  focus-visible:ring-3 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 focus-visible:outline-none
  ```

### C. Formulários Tolerantes a Erros
* Mensagens de validação devem ser escritas em português claro, explicando exatamente o que corrigir (ex: *"Por favor, informe um endereço de e-mail válido com @, como seu.nome@gmail.com"*).
* Nunca limpe campos preenchidos quando houver um erro de validação.

### D. Redução de Movimento (Motion Sensitivity)
* Respeite sempre a preferência do sistema operacional (`motion-reduce:transition-none` e `motion-reduce:animate-none`). Evite elementos pulsando ou transições bruscas que possam causar tontura visual.

---

## 5. Checklist de Verificação 50+/60+

- [ ] O tamanho da fonte do corpo do texto é de pelo menos 18px?
- [ ] O contraste entre texto e fundo atinge a proporção de pelo menos 7:1 (AAA)?
- [ ] Todos os botões e links interativos possuem área clicável mínima de 44×44px?
- [ ] Os ícones de navegação possuem texto explicativo ao lado?
- [ ] O foco de teclado é evidente com um anel de destaque visível?
- [ ] As animações respeitam `prefers-reduced-motion`?
