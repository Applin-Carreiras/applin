---
name: aws-serverless-editorial
description: Operações com AWS SDK (DynamoDB e S3), esteira editorial serverless, particionamento GSI, manipulação de acervo de artigos e distribuição Cloudflare CDN no Applin.
---

# AWS Serverless Editorial Pipeline (Applin)

Guia e padrão arquitetural para operações com **AWS SDK (DynamoDB e S3)** na esteira editorial e de dados do Applin. O portal opera em arquitetura **Serverless Headless CMS**, onde o Next.js 16 consome diretamente o DynamoDB em produção via ISR e distribui mídias pelo Amazon S3 via Cloudflare CDN.

---

## 1. Infraestrutura & Recursos AWS

* **Região:** `us-east-1` (Norte da Virgínia).
* **Tabela DynamoDB Principal:** `gb-core-editorial-posts-prod-genildoburgos`
* **Bucket S3 Público (Imagens/Mídias):** `gb-core-blog-images-public-prod-genildoburgos`
* **CDN Pública:** `https://cdn.applin.com.br`
* **Camadas de Código:**
  * DynamoDB Client & Helpers: `src/lib/db/dynamo.ts` e `src/lib/aws/dynamo.ts`
  * S3 Media & Processamento: `src/lib/aws/s3.ts` e `src/lib/editorial/media.ts`

---

## 2. Modelagem de Dados no DynamoDB (Single-Table Design)

Todos os artigos editoriais seguem a convenção de chaves primárias e índices secundários globais (GSI):

### Chaves Primárias
* **Partition Key (`PK`):** `POST#<slug>`
* **Sort Key (`SK`):** `METADATA`
* **Documentos de Auditoria / Revisão:** `PK: REVISION#<slug>`, `SK: <timestamp>`

### Índice Secundário Global 1 (GSI1 - Status & Data de Publicação)
Permite listagens filtradas ordenadas cronologicamente sem efetuar scan na tabela:
* **`GSI1_PK`:** `STATUS#published` | `STATUS#archived` | `STATUS#draft`
* **`GSI1_SK`:** `PUBLISHED_AT#<ISO_8601_TIMESTAMP>`

### Invariantes de Estado do Artigo
* **`published`:** Artigo visível publicamente no site, no sitemap (`sitemap.xml`), nos hubs editoriais e na busca.
* **`archived`:** Artigo retirado de circulação (poda técnica ou fusão de conteúdo). O índice GSI1 o classifica em `STATUS#archived`. O artigo é omitido das listagens públicas, mas seus metadados e histórico permanecem preservados no banco para auditoria.
* **`draft`:** Artigo em preparação/revisão antes do lançamento.

---

## 3. Scripts e Comandos da Esteira Editorial (CLI)

Todas as tarefas editoriais devem ser executadas utilizando os scripts oficiais da esteira:

```bash
# 1. Consultar artigos no DynamoDB filtrados por status
npm run blog:list -- --status published --limit 50
npm run blog:list -- --status archived

# 2. Processamento e upload de capa WebP 16:9 e 1:1 para o S3
npm run blog:upload-cover -- --slug <slug-do-artigo> --image <caminho/arquivo.png>

# 3. Salvar e publicar artigo completo (AST Blocks) no DynamoDB
npm run blog:save -- <caminho-do-json> --publish --reviewer "Genildo Burgos"

# 4. Promoção e publicação atômica
npm run blog:publish -- --slug <slug-do-artigo>

# 4. Sincronização do registro local de fallback
npm run blog:sync
npm run blog:sync -- --check

# 5. Notificação IndexNow em lote e purga ISR (pós-poda ou fusões)
npm run seo:reindex -- --revalidate
```

---

## 4. Guardrails e Sanitização de Dados no DynamoDB

Ao salvar ou atualizar registros diretamente via scripts com o AWS SDK, é obrigatório respeitar os seguintes guardrails:

1. **`relatedArticleIds` (Zero IDs Órfãos):**
   * Todo ID presente na lista de artigos relacionados deve corresponder a um `articleId` ativo existente no acervo.
   * Se um artigo referenciado foi arquivado ou excluído, sanitize a lista antes de salvar.
   * Nunca insira slugs soltos em `relatedArticleIds`; converta slugs para seus respectivos `articleId` (UUIDs).
2. **`tags` Substantivas:**
   * Nunca grave arrays vazios `tags: []`. Artigos devem ter no mínimo uma tag válida (geralmente derivada do cluster, categoria e palavra-chave principal).
3. **`heroAnswer` com Densidade Adequada (Mínimo de 35 palavras):**
   * A resposta direta do início do artigo deve ter entre 35 e 60 palavras com dados objetivos, evitando clichês de IA, para maximizar as chances de captura de *Featured Snippets* no Google.
4. **`commercialTarget` Estrito:**
   * Nunca use `/servicos` (rota descontinuada pelo pivot). Use `"/"` ou `null`.
5. **Zero Binários no Git:**
   * Imagens nunca devem ser commitadas no repositório. O fluxo é sempre: Imagem local -> `sharp` -> Upload S3 -> URL `https://cdn.applin.com.br/...`.

---

## 5. Exemplo de Script com AWS SDK para Atualização no DynamoDB

```javascript
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION || "us-east-1" });
const docClient = DynamoDBDocumentClient.from(client);
const TABLE_NAME = process.env.DYNAMODB_TABLE_EDITORIAL || "gb-core-editorial-posts-prod-genildoburgos";

export async function archiveArticleInDynamo(slug) {
  const getRes = await docClient.send(new GetCommand({
    TableName: TABLE_NAME,
    Key: { PK: `POST#${slug}`, SK: "METADATA" },
  }));

  const article = getRes.Item;
  if (!article) return false;

  article.status = "archived";
  article.GSI1_PK = "STATUS#archived";
  article.updatedAt = new Date().toISOString();

  await docClient.send(new PutCommand({
    TableName: TABLE_NAME,
    Item: article,
  }));

  return true;
}
```
