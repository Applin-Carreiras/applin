---
name: ihc
description: Princípios de Interação Humano-Computador (IHC), Ergonomia Cognitiva, Affordance, Gestalt, Lei de Fitts e usabilidade para interfaces web no ecossistema Applin (React 19, Tailwind CSS v4 e shadcn/ui). Use ao projetar, avaliar ou implementar novos componentes de interface, formulários, fluxos de navegação e layouts interativos.
---

# 🛠️ IHC & UX Implementation Engine: Interação Humano-Computador & Ergonomia Cognitiva

Diretrizes práticas de **Interação Humano-Computador (IHC)**, **Ergonomia Cognitiva** e **Design de Interação** para interfaces, fluxos e componentes do portal **Applin** (`https://applin.com.br`).

Este documento estabelece as regras de usabilidade que agentes e desenvolvedores devem aplicar obrigatoriamente antes e durante a codificação de qualquer componente de interface (React 19 + Tailwind v4 + shadcn/ui).

---

## 📌 Módulo 1: Fundamentos de Interação, Affordance e Mapeamento

### 1.1 Affordance Perceptível (Signifiers Claros)
* As propriedades visuais do elemento devem comunicar instantaneamente sua função:
  * **Botões:** Devem ter peso visual evidente (fundo contrastante, bordas nítidas ou sombra suave) que indique capacidade de clique.
  * **Links inline:** Devem se diferenciar claramente do texto estático (cor primária destacada com `underline` ou `hover:underline`).
  * **Regra de Ouro:** NUNCA confie apenas em texto corrido ou sutilezas de tom para sinalizar interatividade.

```tsx
// ❌ Ruim: Texto plano sem indicativo de clique
<span onClick={handleClick}>Ver modelos</span>

// ✅ Correto: Affordance explícito com Tailwind e shadcn
<button
  onClick={handleClick}
  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-zinc-900 text-white font-medium hover:bg-zinc-800 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
>
  <FileText className="w-4 h-4" aria-hidden="true" />
  <span>Ver Modelos Prontos</span>
</button>
```

### 1.2 Mapeamento Natural (Spatial Mapping)
* A disposição dos controles na interface deve refletir o arranjo físico ou conceitual dos elementos que controlam:
  * Botões de "Avançar" ou "Próximo" devem se posicionar à direita; botões de "Voltar" ou "Anterior" à esquerda.
  * O resultado no sistema deve ser imediato e corresponder intuitivamente ao movimento do controle.

### 1.3 Visibilidade do Estado do Sistema e Feedback Imediato
* **Microinterações síncronas:** Toda ação física do usuário (hover, foco, clique) deve responder visualmente em **menos de 100ms** (ex.: `transition-colors`, `active:scale-[0.98]`).
* **Operações assíncronas (BFF, APIs, uploads):**
  * NUNCA deixe a tela estática durante uma requisição.
  * Use **Skeletons** (`animate-pulse`) para carregamentos de blocos de conteúdo e **Spinners** com rótulo descritivo (*"Processando..."*, *"Salvando..."*) em botões de ação.
  * Desabilite o botão durante o envio (`disabled:opacity-60 disabled:cursor-not-allowed`) para impedir cliques duplicados.

---

## 📌 Módulo 2: Suporte à Cognição e Limitações de Memória

### 2.1 Reconhecimento em vez de Memorização (Recall vs. Recognition)
* O usuário nunca deve ser obrigado a memorizar códigos, instruções de telas anteriores ou regras complexas para concluir uma tarefa.
* **Estratégias obrigatórias:**
  * Menus e ações frequentes sempre visíveis na tela.
  * Ícones sempre acompanhados de rótulos textuais legíveis (ou `aria-label` explícito).
  * Breadcrumbs em páginas internas para indicar localização hierárquica clara.

### 2.2 Respeito à Memória de Trabalho (Limite de 7 ± 2 itens)
* A memória de trabalho humana retém poucos itens simultâneos por cerca de 20 segundos:
  * Agrupe formulários longos em etapas sequenciais com barra de progresso (máximo 4 a 5 campos por etapa).
  * Mostre comparativos lado a lado em vez de exigir que o usuário alterne abas de navegação.
  * Forneça ajuda e instruções no contexto da ação (tooltips explicativas, textos de apoio logo abaixo dos campos).

### 2.3 Dicotomia Cognitiva (Experimental vs. Reflexiva)
* **Telas de Cognição Experimental (Navegação Rápida e Consumo):**
  * Aplicar em páginas de leitura de artigos, busca rápida e navegação de categorias.
  * O layout deve fluir sem barreiras, popups invasivos ou interrupções que quebrem a linha de raciocínio.
* **Telas de Cognição Reflexiva (Decisão e Configuração):**
  * Aplicar em comparativos de modelos, guias de cálculo trabalhista e opções de carreira.
  * Apresentar dados estruturados em tabelas ou cards com resumos em tópicos para apoiar a deliberação.

---

## 📌 Módulo 3: Hierarquia Visual, Layout e Ergonomia (Lei de Fitts)

### 3.1 Padrões de Escaneamento Visual
* **F-Pattern (Padrão em F):** Aplicar em artigos longos, listagens de empregos e páginas com alta densidade de texto:
  * Primeiros 2 a 3 parágrafos carregam o resumo principal.
  * Intertítulos (H2, H3), kickers e listas com marcadores nos pontos-chave para que o olho escaneie sem esforço.
* **Z-Pattern (Padrão em Z):** Aplicar em landing pages e blocos de chamada para ação (CTA):
  * Logotipo no canto superior esquerdo → Ação/Navegação no superior direito → Apresentação central → CTA final no inferior direito.

### 3.2 A Lei de Cores e Saturação (Máximo 5 Cores)
* Limite a paleta visual a **no máximo 5 cores intencionais**:
  1. Cor de Fundo Principal (`bg-white` ou `bg-zinc-50`).
  2. Cor de Texto Principal (chumbo escuro / `text-zinc-900` para alto contraste).
  3. Cor Neutra Estrutural (bordas sutis e divisores / `border-zinc-200`).
  4. Cor de Ação Primária / Destaque (CTA / esmeralda ou azul institucional).
  5. Cor Semântica de Alerta (vermelho para erro/perigo ou amarelo para atenção).
* Cores saturadas são reservadas exclusivamente para a Ação Principal e alertas críticos. Todo o restante deve ser neutro e discreto.

### 3.3 Lei de Fitts na Prática
A Lei de Fitts determina que o tempo para alcançar um alvo depende da distância $D$ e da largura do alvo $S$:

$$T = a + b \log_2\left(1 + \frac{D}{S}\right)$$

* **Tamanho Mínimo de Alvo (Target Size):**
  * Mínimo de **44×44px** a **48×48px** para qualquer elemento clicável em telas móveis e desktop.
* **Zonas de Descanso:**
  * Botões de ação primária (ex.: "Voltar ao topo", "Copiar modelo") devem ficar posicionados em áreas de fácil alcance do polegar em dispositivos móveis.

---

## 📌 Módulo 4: Organização Espacial baseada em Gestalt

Aplique os princípios da percepção humana para agrupar elementos sem poluição visual:

| Princípio Gestalt | Aplicação na Interface Applin | Exemplo de Implementação |
|---|---|---|
| **Proximidade** | Rótulo, campo e mensagem de erro devem estar mais próximos entre si do que de outros blocos. | `space-y-1.5` entre label e input; `space-y-6` entre grupos de campos. |
| **Região Comum** | Blocos funcionais contidos em cards com fundo sutil (`bg-zinc-50`) ou borda leve (`border-zinc-200`). | Card de modelo de currículo destacado do restante do texto. |
| **Similaridade** | Elementos com a mesma finalidade devem compartilhar idêntica forma, tipografia e peso. | Todas as tags de categoria usam pílulas com o mesmo padding e fonte. |
| **Continuidade** | Elementos alinhados ao mesmo eixo vertical para guiar o olhar sem desvios aleatórios. | Formulários e listagens alinhados à esquerda em linha reta. |

---

## 📌 Módulo 5: Segurança no Uso e Prevenção de Erros

### 5.1 Prevenção Ativa (Constrained Inputs)
* Impeça o erro antes que ele ocorra:
  * Use máscaras automáticas em campos (ex.: CPF, CEP, telefone).
  * Use seletores de data e menus suspensos para dados padronizados em vez de campos abertos de digitação livre.
  * Valide formulários no evento `onChange` com debounce ou no `onBlur`, exibindo mensagens claras em português simples (nunca códigos de erro técnicos).

### 5.2 Reversibilidade (Padrão Undo)
* Sempre que uma ação modificar dados, ofereça a opção de desfazer de forma visível e temporizada (toast com botão "Desfazer").

### 5.3 Redes de Segurança para Operações Irreversíveis
* Em ações destrutivas ou de exclusão permanente:
  1. Destaque a área em vermelho/alerta (*Danger Zone*).
  2. Exija confirmação em duas etapas ou digitação explícita de palavra-chave (ex.: digitar o nome do item para confirmar a exclusão).

---

## 📌 Módulo 6: Needfinding & Design Centrado no Usuário

### 6.1 Necessidades Expressadas vs. Latentes
* **Necessidade Expressada (Superficial):** *"Preciso de um modelo de currículo bonito no Word."*
* **Necessidade Latente (Real):** *"Tenho 52 anos, trabalhei 15 anos sem carteira assinada e tenho medo de ser rejeitado pelos robôs antes mesmo de falar com um ser humano."*
* Toda interface e texto no Applin deve ser projetado para responder à **necessidade latente**: acolher a insegurança, eliminar a complexidade desnecessária e entregar modelos diretos que funcionam.

---

## 🎯 Checklist de Validação Pré-Commit de IHC (Quality Gate)

Antes de abrir um PR ou commitar alterações visuais ou funcionais no frontend, certifique-se de que a interface atende a este checklist:

- [ ] **1. Affordance & Feedback:** O elemento interativo parece clicável e reage ao toque/foco em menos de 100ms?
- [ ] **2. Carga Cognitiva:** As instruções essenciais estão visíveis no próprio contexto da tela, sem exigir que o usuário memorize passos anteriores?
- [ ] **3. Economia de Cores:** A interface usa no máximo 5 cores, com saturação restrita a ações primárias e alertas?
- [ ] **4. Lei de Fitts:** Alvos clicáveis (botões, links, ícones de toque) possuem área mínima de pelo menos 44×44px?
- [ ] **5. Princípios de Gestalt:** Rótulos e campos estão agrupados por proximidade física e regiões comuns claras?
- [ ] **6. Prevenção de Erro & Reversibilidade:** Ações críticas exigem confirmação clara e o usuário tem facilidade para voltar ou corrigir entradas inválidas?
