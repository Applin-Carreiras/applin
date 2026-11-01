# Configuração de Ambiente — Applin Portal

Este documento detalha todas as variáveis de ambiente necessárias para executar o portal Applin em desenvolvimento e produção.

## 📋 Índice

1. [Variáveis Obrigatórias](#variáveis-obrigatórias)
2. [Variáveis Opcionais](#variáveis-opcionais)
3. [Configuração por Ambiente](#configuração-por-ambiente)
4. [Troubleshooting](#troubleshooting)

---

## Variáveis Obrigatórias

### 🌐 Domínio e URLs

#### `NEXT_PUBLIC_SITE_URL`
- **Obrigatória**: ✅ Sim
- **Formato**: URL completa com protocolo
- **Exemplo**: `https://applin.com.br`
- **Uso**: URL canônica pública do portal (metadata, sitemap, structured data, Open Graph)
- **Exposta no cliente**: ✅ Sim (`NEXT_PUBLIC_*`)

#### `NEXT_PUBLIC_APP_URL`
- **Obrigatória**: ⚠️ Recomendada
- **Formato**: URL completa
- **Exemplo**: `https://applin.com.br`
- **Uso**: URL da aplicação usada em SSR e scripts CLI
- **Fallback**: `NEXT_PUBLIC_SITE_URL`

---

### 🔐 AWS Infrastructure

#### `AWS_REGION`
- **Obrigatória**: ✅ Sim
- **Formato**: Código da região AWS
- **Exemplo**: `us-east-2`
- **Uso**: Região para DynamoDB, S3 e Amazon SES
- **Nota**: Também aceita `AWS_DEFAULT_REGION`

#### `AWS_ACCESS_KEY_ID`
- **Obrigatória**: ✅ Sim
- **Formato**: Chave IAM AWS (20 caracteres alfanuméricos maiúsculos)
- **Exemplo**: `AKIAIOSFODNN7EXAMPLE`
- **Uso**: Autenticação AWS SDK
- **⚠️ NUNCA commitar esta variável**

#### `AWS_SECRET_ACCESS_KEY`
- **Obrigatória**: ✅ Sim
- **Formato**: Secret key IAM AWS (40 caracteres base64)
- **Exemplo**: `wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY`
- **Uso**: Autenticação AWS SDK
- **⚠️ NUNCA commitar esta variável**

#### `DYNAMODB_TABLE_NAME`
- **Obrigatória**: ✅ Sim
- **Formato**: Nome da tabela DynamoDB
- **Exemplo**: `applin_editorial`
- **Uso**: Armazenamento de posts, drafts e revisions
- **Schema**: Partition key `PK` (String), Sort key `SK` (String)

#### `BLOG_IMAGES_BUCKET`
- **Obrigatória**: ✅ Sim
- **Formato**: Nome do bucket S3
- **Exemplo**: `gb-core-blog-images-public-prod-genildoburgos`
- **Uso**: Armazenamento de capas e imagens do blog
- **Também aceita**: `AWS_S3_BUCKET`

#### `BLOG_CDN_BASE_URL`
- **Obrigatória**: ✅ Sim
- **Formato**: URL do CDN Cloudflare
- **Exemplo**: `https://cdn.applin.com.br`
- **Uso**: Distribuição de imagens otimizadas (WebP, 16:9, 1:1)
- **Também aceita**: `NEXT_PUBLIC_CDN_URL`

---

### 📧 E-mail (Amazon SES)

#### `MAIL_FROM`
- **Obrigatória**: ✅ Sim (se enviar e-mails)
- **Formato**: `Nome <email@dominio.com.br>`
- **Exemplo**: `Redação Applin <no-reply@applin.com.br>`
- **Uso**: Remetente padrão do Amazon SES
- **Nota**: Domínio precisa estar verificado no SES

#### `MAIL_REPLY_TO`
- **Obrigatória**: ⚠️ Recomendada
- **Formato**: E-mail válido
- **Exemplo**: `suporte@applin.com.br`
- **Uso**: Reply-To header para respostas

---

### 🔑 Segurança e API Keys

#### `APPLIN_PROJECT_API_KEY`
- **Obrigatória**: ✅ Sim
- **Formato**: `pk_applin_live_` ou `pk_applin_test_`
- **Exemplo**: `pk_applin_live_8f3d91a27b4e`
- **Uso**: Autenticação entre serviços internos
- **Também aceita**: `PROJECT_API_KEY`

#### `EDITORIAL_DRAFTS_SECRET`
- **Obrigatória**: ✅ Sim (em produção)
- **Formato**: String aleatória segura (mínimo 32 caracteres)
- **Exemplo**: `editorial_draft_access_8f3d91a27b4e5c6d7e8f9a0b1c2d3e4f`
- **Uso**: Proteção das rotas `/api/editorial/articles/*`
- **Header**: `Authorization: Bearer {EDITORIAL_DRAFTS_SECRET}`

#### `REVALIDATION_SECRET`
- **Obrigatória**: ✅ Sim (em produção)
- **Formato**: String aleatória segura (mínimo 32 caracteres)
- **Exemplo**: `revalidate_isr_cache_1a2b3c4d5e6f7g8h9i0j`
- **Uso**: Proteção do endpoint `/api/revalidate`
- **Header**: `x-revalidate-secret: {REVALIDATION_SECRET}`

---

### 📊 IndexNow (Instant Indexing)

#### `INDEXNOW_KEY`
- **Obrigatória**: ⚠️ Recomendada
- **Formato**: Hash MD5 ou UUID
- **Exemplo**: `847bb7d147194ce69610a9e54780426d`
- **Uso**: Notificação instantânea de novos posts para Bing/Yandex
- **Arquivo público**: `/public/{INDEXNOW_KEY}.txt`

#### `INDEXNOW_HOST`
- **Obrigatória**: ⚠️ Recomendada
- **Formato**: Domínio sem protocolo
- **Exemplo**: `applin.com.br`
- **Uso**: Host owner verification para IndexNow

---

## Variáveis Opcionais

### 🔗 URLs de Backend

#### `INTERNAL_API_URL`
- **Uso**: URL do backend interno (server-side, CLI scripts)
- **Exemplo**: `https://api.applin.com.br`
- **Fallback**: `NEXT_PUBLIC_API_URL` → `NEXT_PUBLIC_SITE_URL`

#### `NEXT_PUBLIC_API_URL`
- **Uso**: URL da API exposta no client-side
- **Exemplo**: `https://applin.com.br`
- **Exposta no cliente**: ✅ Sim

#### `APPLIN_WEB_URL`
- **Uso**: URL do app web para revalidação (scripts `blog:sync` e `blog:publish`)
- **Exemplo**: `https://applin.com.br`
- **Fallback**: `NEXT_PUBLIC_APP_URL`

---

### 🏢 Workspace e Multi-tenancy

#### `APPLIN_WORKSPACE_ID`
- **Uso**: ID do workspace para integração com backend multi-tenant
- **Exemplo**: `ws_applin_prod_001`
- **Também aceita**: `WORKSPACE_ID`, `NEXT_PUBLIC_WORKSPACE_ID`

---

### 📈 Analytics e Tracking

#### `NEXT_PUBLIC_GA_MEASUREMENT_ID`
- **Uso**: Google Analytics 4 Measurement ID
- **Formato**: `G-XXXXXXXXXX`
- **Exemplo**: `G-ABC123DEF4`
- **Exposta no cliente**: ✅ Sim
- **Nota**: Opcional, apenas se usar Google Analytics

---

### 📞 Suporte

#### `NEXT_PUBLIC_APPLIN_WHATSAPP_SUPPORT_PHONE`
- **Uso**: Número de WhatsApp para link de suporte
- **Formato**: Código do país + DDD + número (sem espaços ou caracteres especiais)
- **Exemplo**: `558796561296` (55 = Brasil, 87 = DDD, 96561296 = número)
- **Default**: `558796561296`

---

## Configuração por Ambiente

### 🧪 Desenvolvimento Local

```bash
# .env.local (criar este arquivo manualmente, nunca commitar)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
SITE_URL=http://localhost:3000

# AWS (usar credenciais de desenvolvimento/staging)
AWS_REGION=us-east-2
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=...
DYNAMODB_TABLE_NAME=applin_editorial_dev

# Bucket S3 de desenvolvimento
BLOG_IMAGES_BUCKET=applin-blog-images-dev
BLOG_CDN_BASE_URL=https://cdn-dev.applin.com.br

# Secrets de desenvolvimento (podem ser simples em dev)
EDITORIAL_DRAFTS_SECRET=dev-draft-secret-123
REVALIDATION_SECRET=dev-revalidate-secret-456

# E-mail (SES sandbox ou mailtrap em dev)
MAIL_FROM=Dev Applin <dev@applin.com.br>
MAIL_REPLY_TO=dev@applin.com.br

# API Keys de desenvolvimento
APPLIN_PROJECT_API_KEY=pk_applin_test_dev123

# Analytics desabilitado em dev
# NEXT_PUBLIC_GA_MEASUREMENT_ID=
```

### 🚀 Produção (Vercel / AWS)

Configure as variáveis no painel da Vercel ou AWS Systems Manager Parameter Store:

1. **Vercel Dashboard** → Project Settings → Environment Variables
2. Adicione cada variável com escopo `Production`
3. Para secrets (AWS keys, API keys), marque como **Sensitive**

```bash
# Produção
NEXT_PUBLIC_SITE_URL=https://applin.com.br
AWS_REGION=us-east-2
AWS_ACCESS_KEY_ID=<secret>
AWS_SECRET_ACCESS_KEY=<secret>
DYNAMODB_TABLE_NAME=applin_editorial
BLOG_IMAGES_BUCKET=gb-core-blog-images-public-prod-genildoburgos
BLOG_CDN_BASE_URL=https://cdn.applin.com.br
EDITORIAL_DRAFTS_SECRET=<secret-forte>
REVALIDATION_SECRET=<secret-forte>
APPLIN_PROJECT_API_KEY=pk_applin_live_8f3d91a27b4e
INDEXNOW_KEY=847bb7d147194ce69610a9e54780426d
INDEXNOW_HOST=applin.com.br
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

---

## Troubleshooting

### ❌ Erro: "DynamoDB table not found"
- **Causa**: `DYNAMODB_TABLE_NAME` incorreto ou tabela não existe
- **Solução**: Verifique o nome da tabela no console AWS DynamoDB

### ❌ Erro: "Unable to locate credentials"
- **Causa**: `AWS_ACCESS_KEY_ID` ou `AWS_SECRET_ACCESS_KEY` ausentes/inválidas
- **Solução**: Verifique as credenciais IAM no console AWS

### ❌ Erro: "S3 bucket access denied"
- **Causa**: IAM user não tem permissões `s3:PutObject`, `s3:GetObject`
- **Solução**: Adicione policy `AmazonS3FullAccess` ou custom policy com:
  ```json
  {
    "Effect": "Allow",
    "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
    "Resource": "arn:aws:s3:::nome-do-bucket/*"
  }
  ```

### ❌ Erro: "Revalidation failed: Unauthorized"
- **Causa**: `REVALIDATION_SECRET` incorreto ou ausente no request
- **Solução**: Verifique se o script está enviando o header `x-revalidate-secret`

### ❌ Erro: "CDN images not loading"
- **Causa**: `BLOG_CDN_BASE_URL` incorreto ou Cloudflare R2 não configurado
- **Solução**: Verifique a URL do CDN e configure o custom domain no Cloudflare

### ⚠️ Aviso: "GA_MEASUREMENT_ID not found"
- **Causa**: `NEXT_PUBLIC_GA_MEASUREMENT_ID` ausente
- **Efeito**: Google Analytics não será carregado (ok se não usar)
- **Solução**: Adicione o Measurement ID ou ignore se não usar GA

---

## Validação da Configuração

Execute este comando para verificar se todas as variáveis obrigatórias estão configuradas:

```bash
node -e "
const required = [
  'NEXT_PUBLIC_SITE_URL',
  'AWS_REGION',
  'AWS_ACCESS_KEY_ID',
  'AWS_SECRET_ACCESS_KEY',
  'DYNAMODB_TABLE_NAME',
  'BLOG_IMAGES_BUCKET',
  'BLOG_CDN_BASE_URL'
];
const missing = required.filter(v => !process.env[v]);
if (missing.length) {
  console.error('❌ Variáveis ausentes:', missing.join(', '));
  process.exit(1);
}
console.log('✅ Todas as variáveis obrigatórias estão configuradas');
"
```

---

## Segurança

### ⚠️ NUNCA commite estes arquivos:
- `.env`
- `.env.local`
- `.env.production`
- Qualquer arquivo contendo secrets

### ✅ Sempre use:
- `.env.example` (sem valores reais, apenas placeholders)
- Secrets manager (AWS Secrets Manager, Vercel Environment Variables)
- Rotação de secrets a cada 90 dias
- IAM roles com princípio de menor privilégio

---

## Referências

- [Next.js Environment Variables](https://nextjs.org/docs/app/building-your-application/configuring/environment-variables)
- [AWS SDK for JavaScript v3](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/)
- [IndexNow Protocol](https://www.indexnow.org/)
- [Vercel Environment Variables](https://vercel.com/docs/projects/environment-variables)
