# Applin — Portal Editorial de Carreira, ATS e Empregabilidade

[![Front SEO CI](https://github.com/genildoburgos/applin/actions/workflows/applin-ci.yml/badge.svg)](https://github.com/genildoburgos/applin/actions/workflows/applin-ci.yml)
[![Semantic Release](https://github.com/genildoburgos/applin/actions/workflows/release.yml/badge.svg)](https://github.com/genildoburgos/applin/actions/workflows/release.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

O **Applin** ([`https://applin.com.br`](https://applin.com.br)) é o portal editorial de alta performance e autoridade técnica focado em carreira, processos seletivos, formatação de currículo para sistemas de triagem automatizada (ATS como Gupy, Kenoby e Workable) e análise de tendências de contratação no mercado de trabalho.

Construído sob uma arquitetura **Serverless Headless CMS**, o portal consome conteúdos em tempo real via ISR (Incremental Static Regeneration) diretamente do **Amazon DynamoDB**, com mídia otimizada em **Amazon S3 + Cloudflare CDN**, foco rigoroso em Core Web Vitals, acessibilidade WCAG 2.2 AA e SEO técnico On-Page.

---

## 🚀 Tecnologias

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, Server Components & ISR)
- **Biblioteca de UI:** [React 19](https://react.dev/)
- **Estilização:** [Tailwind CSS v4](https://tailwindcss.com/) & shadcn/ui (primitivas nativas e Server Components)
- **Animações:** [Framer Motion](https://www.framer.com/motion/)
- **Ícones:** [Lucide React](https://lucide.dev/)
- **Testes:** [Vitest](https://vitest.dev/) & React Testing Library
- **Linter & Formatter:** ESLint 9 & TypeScript 5 (Strict Mode, Zero `any`)
- **Infraestrutura Serverless:** AWS DynamoDB, Amazon S3, Amazon SES e IndexNow
- **Autenticação & Identidade:** Passwordless com Google Identity Services (GSI) OAuth 2.0, OTP (6 dígitos) e Magic Link via Amazon SES
- **Engajamento & SEO:** Comentários moderados com Schema.org `Comment` UGC e `interactionStatistic`, área de artigos salvos (`/salvos`) sincronizada no DynamoDB
- **CDN de Mídia:** Cloudflare CDN com cache edge e imagens WebP no Amazon S3
- **Deploy:** Cloudflare Workers (`applin-web` via `@opennextjs/cloudflare`, produção em `applin.com.br` com ISR em KV + Durable Objects; Vercel mantida apenas como fallback manual)

---

## 📁 Arquitetura do Repositório

```text
applin/
├── .agents/                  # Skills, playbooks e diretrizes técnicas para agentes de IA
├── .github/
│   └── workflows/
│       ├── applin-ci.yml     # Typecheck, Lint, Testes Vitest, Validações SEO e Links
│       └── release.yml       # Release Semântico automatizado (Conventional Commits)
├── public/                   # Favicons, manifest e assets estáticos institucionais
├── scripts/                  # Esteira CLI operacional (upload de capa, publicação, validações)
├── src/
│   ├── app/
│   │   ├── (pt)/
│   │   │   ├── (editorial)/  # Rotas do blog (/blog, /blog/[slug], /topico/[topic], /busca)
│   │   │   ├── (institutional)/ # Home editorial (/), ajuda, termos, políticas de transparência
│   │   │   └── autor/        # Páginas de perfil de autor e paginação (E-E-A-T)
│   │   ├── api/              # Endpoints Serverless (/api/editorial, /api/leads, /api/revalidate)
│   │   ├── feed.xml/         # RSS Feed 2.0 canônico
│   │   └── sitemap.ts        # Sitemap XML com enriquecimento de imagens para o Googlebot
│   ├── components/           # Componentes modulares (layout, editorial, landing, seo)
│   ├── hooks/                # Custom React Hooks
│   ├── i18n/                 # Dicionários de internacionalização (pt-BR)
│   ├── lib/
│   │   ├── aws/              # Camada unificada AWS SDK (DynamoDB, S3 Media e SES)
│   │   ├── editorial/        # Serviços editoriais, hubs, navegação e artigos
│   │   ├── funnel/           # Captura e enriquecimento progressivo de leads
│   │   └── seo/              # Construtores de metadados, Schema.org e IndexNow
│   └── test/                 # Testes de arquitetura e acessibilidade WCAG
└── package.json
```

---

## 🛠️ Começando Localmente

### Pré-requisitos
- Node.js `>= 20.9.0` (recomendado via `.nvmrc`)
- npm `>= 10.0.0`

### Instalação

```bash
# 1. Clone o repositório
git clone https://github.com/genildoburgos/applin.git
cd applin

# 2. Instale as dependências com lockfile estrito
npm ci

# 3. Configure as variáveis de ambiente
cp .env.example .env
# Edite o arquivo .env e preencha as credenciais AWS e secrets

# 4. Valide a configuração do ambiente (opcional, mas recomendado)
npm run validate:env

# 5. Inicie o servidor de desenvolvimento
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000) no seu navegador.

### Configuração de Ambiente para Desenvolvimento

Para desenvolvimento local, crie um arquivo `.env.local` com as credenciais de desenvolvimento:

```bash
# Copie o template de desenvolvimento
cp .env.local.example .env.local

# Edite .env.local com suas credenciais de DEV/STAGING
nano .env.local
```

**⚠️ IMPORTANTE:** Nunca use credenciais de produção no ambiente de desenvolvimento!

Para mais detalhes sobre todas as variáveis de ambiente, consulte:
📖 **[`docs/configuracao-ambiente.md`](docs/configuracao-ambiente.md)** — Guia completo de configuração

---

## ✍️ Esteira Editorial (AWS SDK & CLI)

A gestão de artigos e mídias opera diretamente via scripts CLI integrados ao AWS SDK:

```bash
# Listar artigos com filtros de status e cluster
npm run blog:list -- --limit 10
npm run blog:list -- --status published --cluster mercado-de-trabalho

# Otimizar e fazer upload de imagem de capa (S3 + Cloudflare CDN)
npm run blog:upload-cover -- --slug <slug-do-artigo> --file ./capa.png --alt "Descrição SEO da imagem"

# Publicar artigo (DynamoDB + Purga ISR no Cloudflare Workers + IndexNow)
npm run blog:publish -- <slug-do-artigo> --reviewer "Genildo Burgos"
```

---

## 🧪 Qualidade & Testes

Para garantir a estabilidade e conformidade com o CI antes de qualquer commit ou pull request:

```bash
# Validador guarda-chuva rápido (Typecheck + Lint + Links + Redirects + Testes)
npm run verify

# Validação do catálogo e integridade de artigos editoriais
npm run blog:sync -- --check
npm run blog:validate
```

---

## 🔄 Hubs Temáticos & Cobertura Editorial

O portal é organizado em 5 centros de conhecimento indexáveis que concentram a autoridade tópica do Applin:

1. **Currículo & ATS** (`/blog/curriculo`): Modelos aprovados em ATS, estrutura de seções e palavras-chave.
2. **Carreira & Evolução** (`/blog/carreira`): Primeiro emprego, estágio, transição de área e plano de carreira.
3. **Processos Seletivos** (`/blog/emprego`): Entrevistas comportamentais, método STAR e dinâmicas de RH.
4. **Guias de Profissões** (`/blog/profissoes`): Atribuições reais, faixas salariais CBO e exigências de mercado.
5. **Mercado & Dados** (`/blog/mercado-de-trabalho`): Impacto da IA, direitos trabalhistas CLT e índices de contratação.

---

## 🔐 Configuração de Variáveis de Ambiente

As seguintes variáveis devem estar configuradas no ambiente de produção (Cloudflare Workers Secrets) e no arquivo `.env` local:

| Variável | Obrigatório | Finalidade |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Sim | Domínio canônico público (`https://applin.com.br`) |
| `AWS_REGION` | Sim | Região AWS dos serviços (`us-east-2`) |
| `AWS_ACCESS_KEY_ID` | Sim | Credencial de acesso IAM da AWS |
| `AWS_SECRET_ACCESS_KEY` | Sim | Chave secreta IAM da AWS |
| `DYNAMODB_TABLE_NAME` | Sim | Nome da tabela do DynamoDB (`applin_editorial`) |
| `BLOG_IMAGES_BUCKET` | Opcional | Bucket S3 de mídia (`gb-core-blog-images-public-prod-genildoburgos`) |
| `BLOG_CDN_BASE_URL` | Opcional | URL canônica da CDN (`https://cdn.applin.com.br`) |
| `INDEXNOW_KEY` | Sim | Chave de notificação instantânea do protocolo IndexNow |
| `APPLIN_PROJECT_API_KEY`| Sim | Chave de autenticação dos endpoints internos do BFF |
| `REVALIDATION_SECRET` | Sim | Token de proteção do webhook de revalidação On-Demand ISR |

---

## 📄 Licença

Distribuído sob a licença **MIT**. Consulte [`LICENSE`](LICENSE) para mais informações.
