# Applin — Portal Editorial de Carreira, ATS e Empregabilidade

[![Front SEO CI](https://github.com/genildoburgos/applin/actions/workflows/applin-ci.yml/badge.svg)](https://github.com/genildoburgos/applin/actions/workflows/applin-ci.yml)
[![Semantic Release](https://github.com/genildoburgos/applin/actions/workflows/release.yml/badge.svg)](https://github.com/genildoburgos/applin/actions/workflows/release.yml)
[![RAG Ingest](https://github.com/genildoburgos/applin/actions/workflows/rag-ingest.yml/badge.svg)](https://github.com/genildoburgos/applin/actions/workflows/rag-ingest.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

O **Applin** ([`https://applin.com.br`](https://applin.com.br)) é o portal editorial de alta performance e autoridade técnica focado em carreira, processos seletivos, formatação de currículo para sistemas de triagem automatizada (ATS como Gupy, Kenoby e Workable) e análise de tendências de contratação no mercado de trabalho.

Construído sob uma arquitetura **Remote-First Headless CMS**, o portal consome conteúdos em tempo real via ISR (Incremental Static Regeneration) do ecossistema de APIs GB, com foco rigoroso em Core Web Vitals, acessibilidade WCAG 2.2 AA e SEO técnico On-Page.

---

## 🚀 Tecnologias

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, Server Components & ISR)
- **Biblioteca de UI:** [React 19](https://react.dev/)
- **Estilização:** [Tailwind CSS v4](https://tailwindcss.com/) & Radix UI
- **Animações:** [Framer Motion](https://www.framer.com/motion/)
- **Ícones:** [Lucide React](https://lucide.dev/)
- **Testes:** [Vitest](https://vitest.dev/) & React Testing Library
- **Linter & Formatter:** ESLint 9 & TypeScript 5 (Strict Mode, Zero `any`)
- **Containerização:** Docker (Build multi-stage otimizado com Next.js Standalone)
- **CDN de Mídia:** Cloudflare CDN com cache edge e imagens WebP no Amazon S3

---

## 📁 Arquitetura do Repositório

```text
applin/
├── .agents/                  # Skills, playbooks e diretrizes técnicas para agentes de IA
├── .github/
│   └── workflows/
│       ├── applin-ci.yml     # Typecheck, Lint, Testes Vitest, Validações SEO, Docker e Deploy VPS
│       ├── release.yml       # Release Semântico automatizado (Conventional Commits)
│       └── rag-ingest.yml    # Pipeline de vetorização e ingestão no banco vetorial pgvector
├── public/                   # Favicons, manifest e assets estáticos institucionais
├── scripts/                  # Scripts operacionais (SEO matrix, RAG export/ingest, validações)
├── src/
│   ├── app/
│   │   ├── (pt)/
│   │   │   ├── (editorial)/  # Rotas do blog (/blog, /blog/[slug], /topico/[topic], /busca)
│   │   │   ├── (institutional)/ # Home editorial (/), ajuda, termos, políticas de transparência
│   │   │   └── autor/        # Páginas de perfil de autor e paginação (E-E-A-T)
│   │   ├── api/revalidate/   # Webhook para purga On-Demand de cache ISR
│   │   ├── feed.xml/         # RSS Feed 2.0 canônico
│   │   └── sitemap.ts        # Sitemap XML com enriquecimento de imagens para o Googlebot
│   ├── components/           # Componentes modulares (layout, editorial, landing, seo)
│   ├── hooks/                # Custom React Hooks
│   ├── i18n/                 # Dicionários de internacionalização (pt-BR)
│   ├── lib/                  # Utilitários, serviços de artigos, hubs, SEO e metadados
│   └── test/                 # Testes de arquitetura e acessibilidade WCAG
├── Dockerfile                # Build multi-stage para ambiente de produção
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

# 4. Inicie o servidor de desenvolvimento
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000) no seu navegador.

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

## 🔐 Configuração de Secrets do Repositório

Para a operação completa das esteiras no GitHub Actions, os seguintes segredos devem estar configurados (`Settings > Secrets and variables > Actions`):

| Secret | Obrigatório | Finalidade |
|---|---|---|
| `DOCKER_USERNAME` | Sim | Usuário para login no Docker Hub |
| `DOCKER_PASSWORD` | Sim | Token de acesso para push da imagem Docker |
| `VPS_HOST` ou `VPS_IP` | Sim | IP ou domínio da máquina VPS |
| `VPS_USERNAME` | Sim | Usuário SSH da VPS |
| `VPS_PASSWORD` | Sim* | Senha de autenticação SSH na VPS (*usado caso não possua `VPS_SSH_KEY`) |
| `VPS_SSH_KEY` | Opcional | Chave privada SSH autorizada para deploy atômico |
| `BLOG_RAG_API_KEY` | Sim | Chave de autenticação no backend GB para ingestão RAG |
| `BLOG_RAG_WORKSPACE_ID` | Sim | UUID do workspace no tenant para isolamento RAG |
| `BLOG_RAG_INGEST_API_URL` | Sim | URL da API GB para ingestão vetorial |

---

## 📄 Licença

Distribuído sob a licença **MIT**. Consulte [`LICENSE`](LICENSE) para mais informações.
