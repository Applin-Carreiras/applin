# Configuração de Ambiente — Applin Portal

Este documento detalha as variáveis de ambiente necessárias para executar o portal editorial Applin em desenvolvimento e produção.

O Applin opera em uma arquitetura serverless de alta performance (Next.js 16 + DynamoDB + S3 + Cloudflare CDN), com esteira editorial automatizada e zero integrações legadas.

---

## 📋 Sumário das Variáveis (14 Essenciais)

| Variável | Escopo | Obrigatória | Finalidade |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Público | ✅ Sim | URL canônica do portal (`https://applin.com.br`) |
| `AWS_REGION` | Servidor | ✅ Sim | Região AWS (`us-east-2`) |
| `AWS_ACCESS_KEY_ID` | Servidor | ✅ Sim | Chave de acesso AWS IAM |
| `AWS_SECRET_ACCESS_KEY` | Servidor | ✅ Sim | Chave secreta AWS IAM |
| `DYNAMODB_TABLE_NAME` | Servidor | ✅ Sim | Tabela DynamoDB editorial (`applin_editorial`) |
| `BLOG_IMAGES_BUCKET` | Servidor | ✅ Sim | Bucket S3 para capas WebP |
| `BLOG_CDN_BASE_URL` | Servidor | ✅ Sim | CDN Cloudflare (`https://cdn.applin.com.br`) |
| `MAIL_FROM` | Servidor | ⚠️ Recomendada | Remetente verificado no SES |
| `MAIL_REPLY_TO` | Servidor | ⚠️ Recomendada | E-mail de resposta de leitores |
| `INDEXNOW_KEY` | Servidor | ⚠️ Recomendada | Chave de submissão IndexNow |
| `INDEXNOW_HOST` | Servidor | ⚠️ Recomendada | Host para IndexNow (`applin.com.br`) |
| `APPLIN_PROJECT_API_KEY` | Servidor | ✅ Sim | Autenticação das rotas editoriais internas |
| `REVALIDATION_SECRET` | Servidor | ✅ Sim | Secret para On-Demand ISR (`/api/revalidate`) |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Público | ℹ️ Opcional | ID do Google Analytics 4 |
| `NEXT_PUBLIC_POSTHOG_KEY` | Público | ℹ️ Opcional | Chave do projeto PostHog |
| `NEXT_PUBLIC_POSTHOG_HOST` | Público | ℹ️ Opcional | Host da API PostHog (`https://us.i.posthog.com`) |

---

## Detalhamento por Módulo

### 1. Domínio Canônico

#### `NEXT_PUBLIC_SITE_URL`
- **Obrigatória**: ✅ Sim
- **Exemplo**: `https://applin.com.br` (produção) ou `http://localhost:3000` (desenvolvimento)
- **Uso**: Base canônica para `metadataBase`, tags Open Graph, Twitter Cards, Sitemap e Schema.org JSON-LD.

---

### 2. Infraestrutura AWS

#### `AWS_REGION`
- **Obrigatória**: ✅ Sim
- **Exemplo**: `us-east-2`
- **Uso**: Região dos serviços AWS (DynamoDB, S3, Amazon SES).

#### `AWS_ACCESS_KEY_ID`
- **Obrigatória**: ✅ Sim
- **Formato**: 20 caracteres alfanuméricos maiúsculos (ex: `AKIA...`)
- **Uso**: Autenticação com permissões IAM para DynamoDB e S3.

#### `AWS_SECRET_ACCESS_KEY`
- **Obrigatória**: ✅ Sim
- **Formato**: 40 caracteres base64
- **Uso**: Autenticação segura do AWS SDK.
- **Segurança**: Nunca commitar.

#### `DYNAMODB_TABLE_NAME`
- **Obrigatória**: ✅ Sim
- **Exemplo**: `applin_editorial`
- **Uso**: Tabela single-table onde residem artigos publicados (`POST#slug`), leads editoriais e snapshots de auditoria (`REVISION#slug`).

#### `BLOG_IMAGES_BUCKET`
- **Obrigatória**: ✅ Sim
- **Exemplo**: `gb-core-blog-images-public-prod-genildoburgos`
- **Uso**: Bucket de armazenamento de imagens processadas em WebP (16:9 e 1:1) pelo script `npm run blog:upload-cover`.

#### `BLOG_CDN_BASE_URL`
- **Obrigatória**: ✅ Sim
- **Exemplo**: `https://cdn.applin.com.br`
- **Uso**: Domínio do Cloudflare CDN com cache edge para servir imagens do blog com baixa latência.

---

### 3. Mensageria (Amazon SES)

#### `MAIL_FROM`
- **Obrigatória**: ⚠️ Recomendada (necessária para envio de confirmações)
- **Exemplo**: `Redação Applin <no-reply@applin.com.br>`
- **Uso**: Remetente com assinatura verificada no Amazon SES.

#### `MAIL_REPLY_TO`
- **Obrigatória**: ⚠️ Recomendada
- **Exemplo**: `suporte@applin.com.br`
- **Uso**: Header `Reply-To` para permitir respostas diretas dos leitores.

---

### 4. Indexação Instantânea (IndexNow)

#### `INDEXNOW_KEY`
- **Obrigatória**: ⚠️ Recomendada
- **Exemplo**: `847bb7d147194ce69610a9e54780426d`
- **Uso**: Chave usada na notificação automática aos buscadores (Bing, Yandex, Naver) via protocolo IndexNow.
- **Arquivo público correspondente**: `public/{INDEXNOW_KEY}.txt`

#### `INDEXNOW_HOST`
- **Obrigatória**: ⚠️ Recomendada
- **Exemplo**: `applin.com.br`
- **Uso**: Host canônico enviado no payload do IndexNow.

---

### 5. Segurança e APIs Internas

#### `APPLIN_PROJECT_API_KEY`
- **Obrigatória**: ✅ Sim
- **Exemplo**: `pk_applin_live_...`
- **Uso**: Autenticação para endpoints internos da esteira editorial (`/api/editorial/articles`, `/api/editorial/articles/[slug]/publish`, `/api/editorial/indexnow`).
- **Headers aceitos**: `x-api-key: {KEY}` ou `Authorization: Bearer {KEY}`.

#### `REVALIDATION_SECRET`
- **Obrigatória**: ✅ Sim
- **Formato**: Mínimo 16 caracteres aleatórios
- **Uso**: Protege o endpoint On-Demand ISR `/api/revalidate`.
- **Header requerido**: `x-revalidate-secret: {SECRET}`.

---

### 6. Analytics

#### `NEXT_PUBLIC_GA_MEASUREMENT_ID`
- **Obrigatória**: ℹ️ Opcional
- **Formato**: `G-XXXXXXXXXX`
- **Uso**: Carregamento assíncrono do Google Analytics 4. Se não fornecida, o script não é injetado.

---

## 🛠️ Validação Automática

Para verificar o status das suas variáveis no ambiente atual:

```bash
node scripts/validate-env.mjs
```

O validador verifica a presença e integridade dos formatos das variáveis obrigatórias e recomendadas.
