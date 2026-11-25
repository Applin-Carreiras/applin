---
name: applin-medium-syndication
description: Master skill e esteira proprietária de sindicação de artigos com tag canônica oficial (rel="canonical") no Medium (DR 95) via Playwright MCP. Consolida o protocolo anti-desync do editor ProseMirror, importação nativa (/p/import), conversão de nós não suportados (tabelas e prompts), injeção segura via ClipboardEvent e auditoria pública de autoridade para o blog do Applin (applin.com.br).
---

# Applin Medium Syndication Engine (DR 95)

Esta especificação define o padrão proprietário do **Applin** (`https://applin.com.br`) para **sindicação de conteúdo de alta autoridade com preservação absoluta de SEO (White-Hat)** no **Medium** (`https://medium.com/@genildob`).

O objetivo central desta esteira é posicionar os artigos do acervo do Applin em uma plataforma global de altíssima autoridade de domínio (Domain Rating 95), atrair tráfego qualificado de leitores e robôs de LLMs (SearchGPT, Perplexity, Gemini), e **transferir 100% da autoridade canônica autoral** para as URLs originais em `https://applin.com.br/blog/<slug>`.

---

## 🧭 1. Topologia da Arquitetura & Fluxo Operacional

```mermaid
flowchart TD
    subgraph Selecao["1. Seleção & Preparação"]
        REGISTRY["Consultar registry.generated.ts (34 artigos)"]
        DIFF["Consultar .agents/distribuicao/registry.json (npm run distribution:status)"]
        BATCH["Selecionar lote (2 a 3 artigos prioritários ainda não sindicados)"]
        HTML_GEN["scripts/convert-to-medium-html.mjs (Gera HTML limpo)"]
    end

    subgraph Importacao["2. Importação Nativa Medium"]
        IMPORT_URL["Navegar para medium.com/p/import"]
        SUBMIT["Submeter URL canônica do Applin"]
        SETTINGS["Verificar Settings -> Advanced Settings -> Canonical URL"]
    end

    subgraph Remediacao["3. Remediação ProseMirror via Playwright"]
        INSPECT["Identificar nós stripped (tabelas e example_boxes)"]
        NATIVE_BLOCK["Criar bloco limpo via teclado (Click -> End -> Enter)"]
        PASTE_EVENT["Disparar ClipboardEvent('paste') com HTML estruturado"]
        VERIFY_NO_DESYNC["Conferir ausência do error-banner e status DraftSaved"]
    end

    subgraph Publicacao["4. Publicação & Auditoria Live"]
        TOPICS["Adicionar até 5 tópicos estratégicos"]
        PUBLISH_BTN["Clicar em Publish (com retry para timeout GraphQL)"]
        DOM_CHECK["Verificar link rel='canonical' no DOM público"]
        LOG_REGISTRY["Registrar URL publicada e data"]
    end

    Selecao --> Importacao
    Importacao --> Remediacao
    Remediacao --> Publicacao
```

---

## 🛡️ 2. Regras Inegociáveis & Guardrails

Qualquer automação de sindicação no Medium deve obedecer estritamente a estas diretrizes:

1. **Tag Canônica Obrigatória (`rel="canonical"`):**
   - NUNCA publicar um artigo sem que o campo `Canonical link` nas *Advanced Settings* esteja preenchido com `https://applin.com.br/blog/<slug>`.
   - Se o importador automático do Medium não preencher a tag ou falhar, a inserção manual preventiva em `/settings` é **bloqueante** antes do clique em *Publish*.
2. **Zero Menções ou Links a Redes Sociais Proibidas:**
   - Estritamente proibido incluir links ou menções para **X (antigo Twitter)** ou **Threads**.
   - Manter apenas links institucionais autorizados no rodapé e perfil: LinkedIn, GitHub, YouTube Applin, Spotify e o próprio portal Applin.
3. **Zero Elementos Comerciais Residuais:**
   - Proibido mencionar formulários de envio de currículo pagos, revisão sob encomenda, Mercado Pago, PIX ou chamadas de WhatsApp comercial.
4. **Preservação de Links Internos do Blog:**
   - Todos os links contextuais apontando para outros guias do Applin devem ser mantidos e convertidos em URLs absolutas (`https://applin.com.br/blog/...`).
5. **Rodapé Canônico Padronizado:**
   - Todo artigo deve encerrar com a assinatura institucional:
     ```markdown
     *Artigo publicado originalmente no [Applin Carreiras](https://applin.com.br/blog/<slug>). Para acessar o acervo completo de guias práticos, modelos de currículo abertos e análises de mercado, visite [applin.com.br](https://applin.com.br).*
     ```

---

## 📚 3. Mapeamento do Acervo Publicado & Próximos Candidatos

> [!IMPORTANT]
> **Single Source of Truth de Distribuição:** Antes de iniciar qualquer lote, consulte o registro oficial executando `npm run distribution:status` ou lendo `.agents/distribuicao/registry.json`.

### 3.1. Artigos Já Sindicados no Medium (Lotes Anteriores)

Não republique estes artigos. Eles já estão indexados no perfil `@genildob` com canonical ativa (consulte `.agents/distribuicao/registry.json` para histórico auditável):

| # | Slug Canônico no Applin | Título Publicado no Medium | Canonical URL Validada |
| :--- | :--- | :--- | :--- |
| 1 | `curriculo-com-ia` | *Currículo com Inteligência Artificial: Como Usar com Segurança e Sem Erros* | `https://applin.com.br/blog/curriculo-com-ia` |
| 2 | `como-usar-o-linkedin-para-ser-encontrado-por-recrutadores-e-headhunters` | *Perfil no LinkedIn: 3 Modelos para Ser Encontrado por Recrutadores* | `https://applin.com.br/blog/como-usar-o-linkedin-para-ser-encontrado-por-recrutadores-e-headhunters` |
| 3 | `transicao-de-carreira-aos-40-anos-passo-a-passo` | *Transição de Carreira aos 40 Anos: Guia Prático em 7 Passos* | `https://applin.com.br/blog/transicao-de-carreira-aos-40-anos-passo-a-passo` |
| 4 | `como-enviar-curriculo-pelo-whatsapp` | *Currículo por WhatsApp: 7 Mensagens Prontas para Copiar* | `https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp` |
| 5 | `curriculo-para-profissionais-acima-de-50-anos` | *Currículo 50+: Modelo Pronto de 1 Página para Baixar* | `https://applin.com.br/blog/curriculo-para-profissionais-acima-de-50-anos` |
| 6 | `alternativa-ao-canva-para-curriculo-ats` | *Currículo no Canva: 4 Erros de Formatação que Atrapalham a Leitura do PDF* | `https://applin.com.br/blog/alternativa-ao-canva-para-curriculo-ats` |
| 7 | `curriculo-para-profissionais-acima-de-50-anos` (Ensaio) | *A Triagem Algorítmica da Idade: O Que os Sistemas de Seleção Realmente Rastreiam...* | `https://applin.com.br/blog/curriculo-para-profissionais-acima-de-50-anos` |

---

### 3.2. Próximos Candidatos Prioritários (Do Acervo de 34 Artigos)

Para sindicação nos próximos lotes (2 a 3 artigos por sessão), selecionar dentre estes pilares de alto volume de busca:

1. **`como-passar-na-gupy-dicas-curriculo`** — Demanda massiva orgânica, excelente fit com leitores do Medium.
2. **`curriculo-para-servicos-gerais`** — Guia pilar de ofícios essenciais com alta intenção prática.
3. **`como-estruturar-a-secao-de-habilidades-no-curriculo-para-passar-no-ats`** — Tutorial técnico sobre parse de competências.
4. **`curriculo-auxiliar-administrativo`** — Uma das funções mais buscadas no Brasil.
5. **`como-explicar-lacuna-no-curriculo`** — Tema humano e acolhedor para a persona madura/transição.
6. **`ia-vai-substituir-empregos-o-que-os-dados-mostram-e-como-se-preparar-para-o-futuro-do-trabalho`** — Análise aprofundada com alto apelo editorial no Medium.

---

## 🚀 4. O Motor de Importação Nativa (`/p/import`)

O Medium possui uma rota nativa de importação que cria o rascunho e tenta configurar automaticamente a canonical tag:

1. **Navegar para a Ferramenta:**
   ```javascript
   // Playwright MCP
   await page.goto('https://medium.com/p/import');
   ```
2. **Submeter a URL Canônica do Applin:**
   - Localizar o campo de importação: `input[type="url"]` ou `div.js-importUrl` / `input[name="url"]`.
   - Preencher a URL completa: `https://applin.com.br/blog/<slug>`.
   - Clicar no botão **Import** (`button:has-text("Import")`).
3. **Capturar a História Criada:**
   - O Medium redireciona para uma tela de sucesso com o botão *"See your story"*.
   - A URL resultante possui o formato: `https://medium.com/p/<storyId>/edit`.
4. **Auditoria Preventiva nas Configurações Avançadas:**
   - Sem fechar a história, abrir uma nova aba ou navegar para `https://medium.com/p/<storyId>/settings`.
   - Rolar até **Advanced Settings**.
   - Validar se a opção *"This story was originally published elsewhere"* está marcada.
   - Conferir se o campo **Canonical link** exibe exatamente: `https://applin.com.br/blog/<slug>`.
   - Se estiver vazio, preencher e clicar em **Save canonical link**.

---

## ⚡ 5. O Protocolo Anti-Desync do ProseMirror (Lições Aprendidas)

O editor do Medium é construído sobre o **ProseMirror**. Ele mantém um grafo de nós no JavaScript interno que é extremamente sensível a alterações no DOM externo.

### 5.1. O Erro Fatal (O Que NUNCA Fazer)
Modificar o DOM diretamente via `document.createElement`, `innerHTML`, `appendChild` ou `insertBefore` dentro de `article.meteredContent` ou na árvore do editor **quebra o espelho de estados do ProseMirror**.
O resultado é o erro imediato no console:
```text
Uncaught Error: invalid list null
at Function.from (prosemirror-model.js)
```
Isso faz surgir o banner vermelho bloqueante no topo da tela:
> *"Something is wrong and we cannot save your story. Please refresh or contact support."*
Quando esse banner aparece, **o botão Publish é desabilitado permanentemente**.

### 5.2. O Protocolo de Recuperação Imediata
Caso um erro de desync aconteça:
1. NÃO tente editar nada na tela quebrada.
2. Navegue para `https://medium.com/me/stories/drafts`.
3. Ao navegar, o navegador exibirá o alerta *"Changes that you made may not be saved"*. Intercepte via `browser_handle_dialog` com `accept: true`.
4. Abra novamente o rascunho em `/p/<storyId>/edit`. O servidor do Medium recarregará o último estado salvo válido sem o erro de desync.

### 5.3. A Técnica Correta de Inserção de Conteúdo Limpo
Para inserir o conteúdo sanitizado (com tabelas convertidas e prompts estruturados) sem quebrar o ProseMirror:

1. **Localizar o Nó Âncora:**
   Clique no final do elemento anterior ou no parágrafo inicial via Playwright:
   ```javascript
   const target = page.locator('article p').first();
   await target.click();
   await page.keyboard.press('End');
   await page.keyboard.press('Enter');
   ```
   *Pressionar Enter pelo teclado instrui o ProseMirror a instanciar internamente um novo nó `<p>` nativo no grafo.*

2. **Injetar via Evento Nativo de Clipboard (`paste`):**
   Gere o HTML com o script `convert-to-medium-html.mjs` e dispare um `ClipboardEvent('paste')` simulando um comando de colar do usuário. O ProseMirror processa o HTML nativamente através do seu parser de clipboard sem corromper nós:
   ```javascript
   await page.evaluate((htmlContent) => {
     const target = document.activeElement || document.querySelector('article p');
     const dt = new DataTransfer();
     dt.setData('text/html', htmlContent);
     dt.setData('text/plain', htmlContent.replace(/<[^>]+>/g, ' '));
     
     const ev = new ClipboardEvent('paste', {
       bubbles: true,
       cancelable: true,
       clipboardData: dt
     });
     target.dispatchEvent(ev);
   }, htmlContent);
   ```

3. **Verificação de Estabilidade:**
   Aguarde 3 segundos e confira se o status no topo do editor exibe **"Draft saved"** ou **"Saved"** e certifique-se de que nenhum banner de erro apareceu.

---

## 🛠️ 6. Conversão de Conteúdo Stripped (Tabelas e Prompts)

O motor de importação do Medium remove (strips) ou distorce elementos HTML que não fazem parte do seu vocabulário nativo. O script `convert-to-medium-html.mjs` resolve isso proceduralmente:

### 6.1. Tabelas Comparativas
O Medium **não suporta tabelas** (`<table />`, `<tr />`, `<td />`).
- **Como converter:** Transformar cada linha em item de lista não ordenada (`<ul><li>...</li></ul>`), destacando o critério em negrito e o contraexemplo em itálico:
  ```html
  <ul>
    <li><strong>Critério:</strong> Recomendação técnica <em>(A evitar: Prática reprovada)</em></li>
  </ul>
  ```
- **Escapes de Pipe (`\|`):** Se células em Markdown contiverem pipes literais, o script trata o caractere de escape para evitar divisão incorreta de colunas.

### 6.2. Boxes de Exemplo e Prompts AST
Caixas de prompt ou blocos `example_box` do Applin:
- Devem ser formatados com título explicativo em `<h4>Exemplo: [Título do Prompt]</h4>`.
- O corpo deve ser envolvido em `<blockquote>` com parágrafos separados por `<br>`.

### 6.3. Links Relativos do Blog
Qualquer link interno do tipo `[Guia](/blog/como-passar-na-gupy)` deve ser expandido para a URL absoluta canônica:
`https://applin.com.br/blog/como-passar-na-gupy`.

---

## 📡 7. Publicação & Tratamento de Resiliência de Rede

1. **Abrir o Painel de Publicação:**
   - Clicar no botão verde **Publish** no topo direito (`button[data-action="publish-prompt"]` ou `button:has-text("Publish")`).
2. **Adicionar Tópicos Estratégicos (Tags):**
   - Inserir até **5 tags** contextuais (ex.: `Job Search`, `Career Advice`, `Resume`, `Artificial Intelligence`, `Technology`).
   - Pressionar `Enter` ou clicar na sugestão do dropdown para cada tag.
3. **Tratamento de Timeout no GraphQL:**
   - Ao clicar em *"Publish now"*, o Medium submete a mutação para `https://medium.com/_/graphql`.
   - Se ocorrer `net::ERR_CONNECTION_TIMED_OUT` devido à latência de rede no Playwright MCP:
     - Não recrie a história.
     - Aguarde 5 segundos e clique novamente no botão *"Publish now"*.
     - O endpoint do Medium é idempotente e publicará o rascunho com sucesso.

---

## ✅ 8. Quality Gate & Validação Final

Após a publicação ser confirmada e o navegador redirecionar para a URL final do artigo (`https://medium.com/@genildob/...` ou `https://genildob.medium.com/...`):

1. **Auditoria da Tag Canônica no DOM Público:**
   Execute a verificação no console da página:
   ```javascript
   const canonicalLink = document.querySelector('link[rel="canonical"]')?.href;
   console.log('Canonical ativa no Medium:', canonicalLink);
   // DEVE ser estritamente: https://applin.com.br/blog/<slug>
   ```
2. **Conferência Visual:**
   - Título principal limpo e sem formatação quebrada.
   - Imagem de capa renderizada.
   - Listas de substituição de tabelas legíveis no celular.
   - Rodapé autoral com link para o Applin ativo e clicável.
3. **Registro Obrigatório no Single Source of Truth:**
   - Registrar o slug, a URL publicada no Medium, a data e a observação de canonical no arquivo central:
     `.agents/distribuicao/registry.json` (dentro do array `syndicationMedium`).
   - Validar a integridade executando `npm run distribution:status --check`.

---

## 💻 9. Comandos & Snippets Úteis

### 9.1. Gerar HTML Limpo de um Artigo via CLI
```bash
# Busca direta no acervo e salva arquivo
node .agents/skills/applin-medium-syndication/scripts/convert-to-medium-html.mjs --slug como-passar-na-gupy-dicas-curriculo --output documents/medium-batch/gupy.html

# Copia direto para a área de transferência
node .agents/skills/applin-medium-syndication/scripts/convert-to-medium-html.mjs --slug curriculo-para-servicos-gerais --clipboard
```

### 9.2. Executar Injeção via Playwright MCP
```javascript
// Exemplo de execução no Playwright MCP
await page.evaluate((html) => {
  const p = document.querySelector('article p');
  const dt = new DataTransfer();
  dt.setData('text/html', html);
  dt.setData('text/plain', html.replace(/<[^>]+>/g, ' '));
  p.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt }));
}, generatedHtml);
```
