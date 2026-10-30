# 🛠️ AGENT SKILL: IHC & UX Implementation Engine
> **Instrução de Sistema para Agentes de Software e IA**
> **Objetivo:** Garantir a aplicação rigorosa de princípios de Interação Humano-Computador (IHC), Ergonomia Cognitiva e Design de Interfaces antes da prototipação ou codificação de qualquer funcionalidade.

---

## 📌 MÓDULO 1: Fundamentos de Interação, Affordance e Mapeamento
* **Affordance Perceptível:**
  * O agente deve garantir que as propriedades visuais do elemento comuniquem instantaneamente sua função (ex.: botões devem ter elevação, bordas ou preenchimento que indiquem clicabilidade; links devem ter sublinhado ou cor destacada).
  * Nunca confiar apenas em texto para sinalizar interação.
* **Mapeamento Natural (Spatial Mapping):**
  * A disposição dos controles na interface deve mapear diretamente o arranjo físico ou conceitual dos elementos que controlam (ex.: controles de um leitor de mídia ou sliders de volume).
  * Reduzir o esforço de tradução mental entre a ação no controle e o resultado no sistema.
* **Visibilidade do Estado do Sistema e Feedback:**
  * Toda ação do usuário deve gerar feedback imediato em menos de 100ms (mudança de estado no hover/click).
  * Ações assíncronas (requisições de API, carregamentos) devem exibir feedback contínuo (*skeletons*, *spinners* ou barras de progresso).

---

## 📌 MÓDULO 2: Suporte à Cognição e Limitações de Memória
* **Reconhecimento ao invés de Memorização (Recall vs. Recognition):**
  * A interface deve exibir todas as opções, comandos e informações de contexto diretamente na tela (menus visíveis, ícones com rótulos e breadcrumbs).
  * O usuário nunca deve precisar memorizar códigos,IDs, comandos de terminal ou passos anteriores para completar uma tarefa.
* **Respeito à Memória de Curto Prazo (Short-Term Memory Limits):**
  * Limite cognitivo de retenção: ~7 itens por aproximadamente 20 segundos.
  * Estratégias obrigatórias:
    * Alterar a cor de links e itens já visitados/lidos.
    * Fornecer painéis de comparação lado a lado em vez de exigir que o usuário navegue entre abas alternativas.
    * Oferecer ajuda no contexto do uso (tooltips e modais inline) sem redirecionar para páginas externas de documentação.
* **Dicotomia Cognitiva (Experimental vs. Reflexiva):**
  * **Cognição Experimental:** Projetar telas operacionais para navegação intuitiva, rápida e sem esforço consciente.
  * **Cognição Reflexiva:** Projetar telas analíticas com alto nível de detalhamento visual, permitindo comparação, julgamento e tomada de decisão ponderada.

---

## 📌 MÓDULO 3: Hierarquia Visual, Layout e Ergonomia (Lei de Fitts)
* **Padrões de Leitura e Escaneamento:**
  * **F-Pattern:** Aplicar em telas com alta densidade de texto (artigos, feeds de notícias, listagens de dados).
  * **Z-Pattern:** Aplicar em landing pages, telas de login, dashboards simplificados e páginas de checkout.
* **Regra das Cores e Saturação:**
  * Paleta restrita a no máximo **5 cores** por interface.
  * Iniciar o protótipo obrigatoriamente em escala de cinza (*grayscale*).
  * Usar cores altamente saturadas exclusivamente para a Ação Principal (CTA) e alertas. Usar tons neutros/dessaturados para a estrutura e conteúdo secundário.
* **Lei de Fitts (Ergonomia de Clique/Toque):**
  * $T = a + b \log_2(1 + D/S)$ (O tempo para atingir um alvo é função da distância $D$ e do tamanho $S$).
  * Aumentar a área de clique de botões e links críticos.
  * Posicionar ações frequentes próximas às zonas de descanso do cursor/polegar.

---

## 📌 MÓDULO 4: Organização Espacial baseada em Gestalt
O agente deve aplicar os princípios de percepção humana para agrupar elementos sem poluição visual:
* **Proximidade:** Elementos relacionados (ex.: rótulo + campo de entrada, manchete + data) devem estar fisicamente mais próximos entre si do que de outros blocos.
* **Região Comum:** Utilizar *cards*, bordas finas ou fundos levemente contrastantes (`bg-alt`) para delimitar grupos funcionais distintos.
* **Similaridade:** Elementos com a mesma função (ex.: tags de categoria, botões secundários) devem compartilhar idêntica tipografia, formato e estilo.
* **Continuidade:** Alinhar formulários e listagens em linhas retas ou eixos suaves para guiar o olhar do usuário sem interrupções.

---

## 📌 MÓDULO 5: Segurança no Uso e Prevenção de Erros
* **Prevenção Ativa de Erros:**
  * Usar restrições físicas e lógicas (desabilitar botões inválidos, aplicar máscaras em campos de texto, usar selectboxes em vez de campos abertos para dados estruturados).
* **Reversibilidade de Ações (Undo):**
  * Toda ação de edição, movimentação ou exclusão simples deve oferecer a opção de "Desfazer" (*Undo*).
* **Redes de Segurança para Erros Catastróficos:**
  * Em operações irreversíveis (deletar conta, apagar banco de dados, transferir propriedade), exigir **confirmação forte** via digitação explícita do nome do recurso em uma caixa modal.
  * Destacar zonas de perigo (*Danger Zone*) em cores de alerta com aviso claro das consequências permanentes.

---

## 📌 MÓDULO 6: Controle, Flexibilidade e Needfinding
* **Trade-off Flexibilidade vs. Usabilidade:**
  * Interfaces extremamente flexíveis (com dezenas de configurações) aumentam a complexidade e o risco de erro para iniciantes.
  * Projetar modos distintos: **Modo Padrão/Lite** (focado em usabilidade e segurança) e **Modo Avançado/Pro** (focado em controle total e atalhos).
* **Needfinding na Fase de Empatia (Design Thinking):**
  * Diferenciar **Necessidades Expressadas** (o que o usuário diz que quer, ex.: "cavalos mais rápidos") de **Necessidades Latentes** (o problema real não articulado, ex.: "transporte mais rápido e limpo").
  * Mapear a experiência usando **Mapas de Empatia** (*Diz, Pensa, Faz, Sente*) e **Journey Maps** para identificar lacunas reais de usabilidade antes de propor soluções de código.

---

## 🎯 CHECKLIST DE VALIDAÇÃO PRÉ-COMMIT PARA AGENTES

Antes de entregar qualquer interface ou componente, o agente deve validar:

| Item | Critério de Avaliação | Status |
| :--- | :--- | :---: |
| **1. Affordance & Feedback** | O elemento interativo é visivelmente clicável e gera feedback visual em <100ms? | [ ] |
| **2. Carga Cognitiva** | Todas as informações necessárias para a tarefa estão visíveis na tela sem exigir memorização? | [ ] |
| **3. Hierarquia & Cores** | A interface utiliza no máximo 5 cores, com saturação focada apenas nos CTAs principais? | [ ] |
| **4. Lei de Fitts** | Botões e alvos clicáveis possuem tamanho mínimo adequado (mín. 44x44px em toque)? | [ ] |
| **5. Segurança no Uso** | Operações destrutivas possuem confirmação forte e ações normais possuem reversibilidade (*Undo*)? | [ ] |
| **6. Organização Gestalt** | Elementos relacionados estão agrupados por proximidade e regiões comuns claras? | [ ] |
