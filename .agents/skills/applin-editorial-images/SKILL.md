---
name: applin-editorial-images
description: Guia de curadoria visual, fotojornalismo, direitos autorais e automação de imagens de capa para o portal Applin. Ensina agentes a buscar fotos reais em acervos de imprensa pública (Agência Brasil, EBC, Wikimedia Commons), evitar riscos jurídicos com direitos autorais (proibição de Pinterest), operar a esteira CLI de busca e upload no S3/CDN com metadados E-E-A-T (fotógrafo, agência, licença) e manter o padrão de grande portal de notícias.
---

# Applin Editorial Images: Curadoria Visual, Fotojornalismo & Metadados E-E-A-T

Este skill é o **manual canônico de curadoria visual e autoridade de imagem** para agentes de desenvolvimento e redatores do portal **Applin** (`https://applin.com.br`).

Ele define as diretrizes estéticas, a governança jurídica de direitos autorais e a esteira determinística de automação para busca, seleção, corte e publicação de imagens de capa nos artigos.

---

## 🎯 1. Filosofia Visual: O Padrão de Grande Portal de Notícias

O Applin busca posicionamento de **alta autoridade editorial e confiabilidade (E-E-A-T)**. Para o leitor e para os algoritmos de qualidade do Google, a imagem de capa define o primeiro impacto de credibilidade do artigo:

* ❌ **O que é estritamente proibido:**
  * **Cards roxos ou gráficos com texto embutido:** Não use cartazes artificiais com o título do artigo escrito na imagem. Parecem banners amadores de redes sociais e não agregam valor documental.
  * **Imagens de IA com estética plástica / 3D:** Rostos hiper-perfeitos, peles artificiais, escritórios futuristas irreais e modelos sorrindo falsamente para saladas ou laptops em cafés no exterior.
  * **Imagens de bancos genéricos americanos (Pexels / Unsplash genérico):** Cenários que não conversam com o mercado de trabalho brasileiro (chão de fábrica, logística, segurança predial, atendimento presencial, teletrabalho real).
* ✅ **O padrão de qualidade exigido:**
  * **Fotojornalismo real e documental:** Trabalhadores reais, ambientes autênticos de trabalho, equipamentos verdadeiros (notebooks, carteira de trabalho, ferramentas industriais, crachás, formulários).
  * **Prints reais de sistemas e telas anotadas:** Para artigos técnicos de plataformas de recrutamento (Gupy, Kenoby, LinkedIn, ATS) ou formatação de currículo, telas autênticas e infográficos claros têm valor informativo muito superior a fotos decorativas.
  * **Crédito oficial e transparente:** Todo conteúdo fotográfico deve creditar o repórter fotográfico e a agência de origem na legenda com link direto para a fonte original.

---

## ⚖️ 2. Governança Jurídica & Direitos Autorais (Risco Zero)

A proteção à propriedade intelectual no Brasil é regulada pela **Lei nº 9.610/98 (Lei de Direitos Autorais)**. O Applin opera sob conformidade jurídica estrita:

1. **Pinterest é Terminantemente Proibido:**
   * O Pinterest é uma rede social agregadora, não um banco de imagens de uso comercial livre. Quase todo o material pertence a fotógrafos ou marcas terceiras.
   * Utilizar imagens do Pinterest expõe o portal a **notificações extrajudiciais, processos indenizatórios e remoção por DMCA no Google**.
2. **Fontes de Uso Permitido e Autorizado:**
   * **Agência Brasil / EBC (Empresa Brasil de Comunicação):** O acervo público oficial de fotojornalismo do governo federal, distribuído sob licenças abertas **Creative Commons (CC BY 3.0 / CC BY 2.0)**.
   * **Wikimedia Commons:** Milhares de fotos sob licença **Creative Commons (CC BY, CC BY-SA, CC0)** ou **Domínio Público**.
   * **Acervos Governamentais Abertos:** Ministério do Trabalho e Emprego (MTE), IBGE, Senado Federal, Câmara dos Deputados, Museu da Pessoa e Arquivo Nacional.
3. **A Regra de Ouro da Atribuição (CC BY):**
   * Toda imagem sob licença Creative Commons exige a menção explícita da autoria. No Applin, isso é atendido automaticamente pela esteira CLI ao registrar `photographer`, `provider` e `sourcePageUrl`.

---

## 🛠️ 3. A Esteira CLI de Automação (Passo a Passo)

A esteira de imagens do Applin é 100% automatizada por meio de scripts CLI integrados à infraestrutura **AWS Serverless (S3 + Cloudflare CDN + DynamoDB)**:

```mermaid
flowchart LR
    A["1. Busca Automática<br/>(npm run blog:search-image)"] --> B["2. Seleção & Aprovação<br/>(Resolução & Licença)"]
    B --> C["3. Upload no S3/CDN<br/>(npm run blog:upload-cover)"]
    C --> D["4. Sincronização Local<br/>(npm run blog:sync)"]
```

### Etapa 1: Buscar Fotos Reais de Imprensa

Use o comando nativo de pesquisa para consultar acervos públicos (Wikimedia Commons, Agência Brasil e órgãos oficiais):

```bash
npm run blog:search-image -- "<termo de busca>" --slug "<slug-do-artigo>" --limit 5
```

**Dicas de termos de busca de alta assertividade:**
* Para temas de leis e documentos: `"carteira de trabalho brasil"`, `"ctps brasil"`, `"contrato de trabalho"`.
* Para vagas e processos seletivos: `"entrevista de emprego brasil"`, `"job interview"`, `"video call laptop"`.
* Para carreiras operacionais: `"logistica galpao brasil"`, `"construcao civil brasil"`, `"vigilante seguranca"`.
* Para órgãos oficiais: inclua termos como `"agência brasil"`, `"senado federal"` ou `"ibge"`.

O script filtra apenas fotos em alta resolução (largura/altura adequadas para capas), descarta PDFs/arquivos inválidos e exibe no terminal:
* Dimensões exatas;
* Nome do repórter fotográfico;
* Provedor / Agência;
* Tipo de licença (CC BY, Domínio Público);
* O comando de upload já montado e pronto para execução.

---

### Etapa 2: Fazer o Upload e Atualizar Metadados

Execute o comando retornado pela busca (ou forneça os parâmetros manualmente). O script aceita tanto URLs remotas (`--url`) quanto arquivos locais no disco (`--file`):

```bash
node scripts/editorial-upload-cover.mjs \
  --slug "<slug-do-artigo>" \
  --url "<url-da-foto-em-alta-resolucao>" \
  --alt "<Descricao acessivel e rica para SEO>" \
  --photographer "<Nome do Fotografo>" \
  --provider "<Agência Brasil | EBC | Wikimedia Commons>" \
  --source-url "<Link da pagina oficial da foto>"
```

**O que o script executa automaticamente nos bastidores:**
1. Baixa a foto original em memória via streaming protegido;
2. Processa com a biblioteca `sharp`:
   * Formato WebP Horizontal (16:9 - 1200×675 px, qualidade 85);
   * Formato WebP Quadrado (1:1 - 800×800 px, qualidade 85);
3. Envia os arquivos diretamente para o bucket S3 público `gb-core-blog-images-public-prod-genildoburgos`;
4. Vincula as URLs canônicas da CDN (`https://cdn.applin.com.br/...`) ao artigo no DynamoDB;
5. Grava os metadados de autor (`photographer`), provedor (`provider`) e link da fonte (`sourcePageUrl`).

---

### Etapa 3: Sincronizar o Snapshot Local

Após o upload da capa, sincronize o arquivo gerado do repositório local e purgue o cache na Vercel:

```bash
npm run blog:sync
```

O comando:
* Atualiza `src/lib/editorial/registry.generated.ts` com as novas URLs e metadados de crédito;
* Dispara a revalidação On-Demand de cache (ISR) na Vercel para a página do artigo ser atualizada instantaneamente no ar.

---

## ♿ 4. Diretrizes de Alt Text (Acessibilidade & Google Imagens)

O parâmetro `--alt` (`coverAlt`) é indexado pelo Google Imagens e lido por leitores de tela de pessoas cegas ou com baixa visão (WCAG 2.2 AAA):

* ❌ **Evite textos redundantes:**
  * *"Foto de mulher trabalhando"*
  * *"Imagem ilustrativa de entrevista"*
  * *"Capa do artigo"*
* ✅ **Redija descrições factuais e ricas:**
  * *"Candidata com fone de ouvido comunicando em entrevista por chamada de vídeo em notebook"*
  * *"Trabalhador segurando carteira de trabalho física aberta com carimbo do Ministério do Trabalho"*
  * *"Operador de empilhadeira manuseando palete de caixas em galpão logístico organizado"*

---

## 🤖 5. Quando Usar IA para Capa (Apenas com Prompting Fotojornalístico)

Caso um nicho muito específico não possua fotos abertas de qualidade nos acervos de imprensa, é permitido gerar a imagem via IA, **desde que obedeça estritamente à estética de fotojornalismo cru e realista**:

> **Template de Prompt para IA (Fotojornalismo Brasileiro):**
> *"Authentic Brazilian documentary photography, wide 16:9 aspect ratio, a realistic Brazilian professional working at a natural, slightly worn workplace desk with authentic paperwork and computer, soft morning natural window lighting, subtle depth of field, Nikon D850 photojournalism aesthetic, authentic skin texture and natural lighting, warm highlights with subtle turquoise (#00b4d8) and dark slate (#0f172a) accents. Real human environment, NO 3D render look, NO plastic skin, NO text, NO logos, NO distorted hands."*

---

## 📋 6. Checklist de Verificação Pré-Merge de Imagens

Antes de considerar uma troca de imagem concluída:
- [ ] A foto é autêntica e documental (livre de estética 3D ou cartazes artificiais).
- [ ] A origem é comprovadamente de uso aberto (Agência Brasil, EBC, Wikimedia Commons ou IA documental).
- [ ] Os campos `photographer`, `provider` e `sourcePageUrl` estão devidamente preenchidos.
- [ ] O comando `npm run blog:upload-cover` foi executado com sucesso no S3/CDN.
- [ ] O comando `npm run blog:sync` foi executado e `npm run blog:sync -- --check` passou sem divergências.
- [ ] O validador geral `npm run blog:validate` confirmou a integridade do acervo.
