# Applin — Modern Career Platform & AI Frontend

[![Front SEO CI](https://github.com/genildoburgos/applin/actions/workflows/applin-ci.yml/badge.svg)](https://github.com/genildoburgos/applin/actions/workflows/applin-ci.yml)
[![Semantic Release](https://github.com/genildoburgos/applin/actions/workflows/release.yml/badge.svg)](https://github.com/genildoburgos/applin/actions/workflows/release.yml)
[![RAG Ingest](https://github.com/genildoburgos/applin/actions/workflows/rag-ingest.yml/badge.svg)](https://github.com/genildoburgos/applin/actions/workflows/rag-ingest.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

O **Applin** é a plataforma front-end moderna de aceleração de carreira, otimização curricular e orientação profissional potencializada por Inteligência Artificial. Desenvolvido com foco obsessivo em performance, SEO técnico (Core Web Vitals), acessibilidade e integração com esteiras RAG (Retrieval-Augmented Generation).

---

## 🚀 Tecnologias

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, Server Components & ISR)
- **Biblioteca:** [React 19](https://react.dev/)
- **Estilização:** [Tailwind CSS v4](https://tailwindcss.com/) & Radix UI
- **Animações:** [Framer Motion](https://www.framer.com/motion/)
- **Testes:** [Vitest](https://vitest.dev/) & React Testing Library
- **Linter & Formatter:** ESLint 9 & TypeScript 5 (Strict Mode)
- **Containerização:** Docker (Multi-stage build otimizado com Next.js Standalone)
- **CDN de Imagens:** Cloudflare CDN integrado com Amazon S3

---

## 📁 Arquitetura do Repositório

```text
applin/
├── .github/
│   └── workflows/
│       ├── ci.yml            # Lint, Typecheck, Testes, Validações de SEO e links
│       ├── release.yml       # Release Semântico automatizado (SemVer + GitHub Releases)
│       ├── deploy.yml        # Docker Hub Build/Push + Deploy atômico SSH na VPS
│       └── rag-ingest.yml    # Pipeline de vetorização e ingestão RAG no banco vetorial
├── public/                   # Favicons, manifest e assets estáticos institucionais
├── scripts/                  # Scripts operacionais (SEO matrix, RAG export/ingest, validações)
├── src/
│   ├── app/                  # App Router (rotas institucionais, blog, checkout, sitemaps)
│   ├── components/           # Componentes atômicos, blocos de landing e layouts
│   ├── hooks/                # Custom React Hooks
│   ├── i18n/                 # Dicionários de internacionalização (pt-BR)
│   ├── lib/                  # Utilitários, SDK do cliente da API, analytics e editorial
│   └── test/                 # Testes de arquitetura e setup do Vitest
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

# 2. Instale as dependências
npm ci

# 3. Configure as variáveis de ambiente
cp .env.example .env

# 4. Inicie o servidor de desenvolvimento
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000) no seu navegador.

---

## 🧪 Qualidade & Testes

Para garantir a estabilidade antes de qualquer commit ou pull request:

```bash
# Verificação completa de tipos
npm run typecheck

# Execução dos testes unitários e de integração
npm test

# Validação estrita de lint
npm run lint

# Validação da integridade dos artigos do blog
npm run blog:validate

# Validação de links internos e redirecionamentos
npm run validate:links
npm run validate:redirects
```

---

## 🔄 Pipelines e Automação CI/CD

O repositório possui esteiras automatizadas de alta confiabilidade via GitHub Actions:

1. **`applin-ci.yml` (Front SEO CI — Validação, Docker Push & Deploy VPS):**
   - Dispara em push ou pull request nas branches `main` e `developer`, ou via `workflow_dispatch`.
   - Executa instalação limpa (`npm ci`), verificação de tipos (`tsc`), checagem do registro editorial, validações de SEO, links, redirects e suíte de testes Vitest.
   - Ao comitar na `main` (ou via dispatch com `deploy: true`), executa o build da imagem Docker otimizada multi-stage e envia para o Docker Hub (`latest` e `sha-<hash>`).
   - Conecta via SSH na VPS (suportando tanto autenticação por senha `VPS_PASSWORD` quanto por chave `VPS_SSH_KEY`) e atualiza o serviço do Docker Compose de forma atômica e resiliente.

2. **`release.yml` (Controle de Release Semântico):**
   - Dispara a cada merge na branch `main` ou via `workflow_dispatch`.
   - Avalia o histórico de commits (*Conventional Commits*) desde a tag anterior para calcular versionamento semântico (PATCH, MINOR, MAJOR) e publica a release no GitHub.

3. **`rag-ingest.yml` (Ingestão Semântica RAG):**
   - Dispara a cada alteração no conteúdo editorial (`src/lib/editorial/**`) ou sob demanda.
   - Executa healthcheck preflight na API e vetoriza artigos no PostgreSQL/pgvector.

---

## 🔐 Configuração de Secrets do Repositório

Para a operação completa das pipelines no GitHub Actions, os seguintes segredos devem estar configurados no repositório (`Settings > Secrets and variables > Actions`):

| Secret | Obrigatório | Finalidade |
|---|---|---|
| `DOCKER_USERNAME` | Sim | Usuário para login no Docker Hub |
| `DOCKER_PASSWORD` | Sim | Token de acesso para push da imagem no Docker Hub |
| `VPS_HOST` ou `VPS_IP` | Sim | IP ou domínio da máquina VPS |
| `VPS_USERNAME` | Sim | Usuário SSH da VPS |
| `VPS_PASSWORD` | Sim* | Senha de autenticação SSH na VPS (*usado caso não possua `VPS_SSH_KEY`) |
| `VPS_SSH_KEY` | Opcional | Chave privada SSH autorizada para deploy |
| `BLOG_RAG_API_KEY` | Sim | Chave de autenticação no backend GB / Applin |
| `BLOG_RAG_WORKSPACE_ID` | Sim | UUID do workspace no tenant para isolamento RAG |
| `BLOG_RAG_INGEST_API_URL` | Sim | URL pública/interna da API GB para ingestão RAG |
| `NEXT_PUBLIC_API_URL` | Opcional | URL da API pública para o frontend (fallback para https://api.genildoburgos.tech) |

---

## 📄 Licença

Distribuído sob a licença **MIT**. Consulte [`LICENSE`](LICENSE) para mais informações.
