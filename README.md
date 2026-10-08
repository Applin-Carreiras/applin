# Applin — Modern Career Platform & AI Frontend

[![CI Validation](https://github.com/genildoburgos/applin/actions/workflows/ci.yml/badge.svg)](https://github.com/genildoburgos/applin/actions/workflows/ci.yml)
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

1. **`ci.yml` (Integração Contínua):**
   - Dispara em push ou pull request nas branches `main` e `developer`.
   - Executa instalação limpa (`npm ci`), verificação de tipos (`tsc`), checagem do registro editorial, validações de SEO e execução da suíte de testes do Vitest.

2. **`release.yml` (Controle de Release Semântico):**
   - Dispara automaticamente a cada merge na branch `main` ou via `workflow_dispatch`.
   - Avalia as mensagens de commits desde a última tag (padrão *Conventional Commits*).
   - Determina se deve incrementar **PATCH**, **MINOR** ou **MAJOR** e gera a release no GitHub com release notes contextuais.

3. **`deploy.yml` (Deploy Contínuo):**
   - Cria a imagem Docker otimizada multi-stage e envia para o Docker Hub (`latest` e `sha-<hash>`).
   - Conecta via SSH na VPS e atualiza o serviço do Docker Compose de forma atômica e resiliente.

4. **`rag-ingest.yml` (Ingestão Semântica RAG):**
   - Dispara a cada alteração no conteúdo editorial (`src/content/blog/**`) ou sob demanda.
   - Executa healthcheck preflight na API e vetoriza artigos no PostgreSQL/pgvector.

---

## 🔐 Configuração de Secrets do Repositório

Para a operação completa das pipelines no GitHub Actions, configure os seguintes segredos no repositório (`Settings > Secrets and variables > Actions`):

| Secret | Finalidade |
|---|---|
| `DOCKER_USERNAME` | Usuário para login no Docker Hub |
| `DOCKER_PASSWORD` | Token de acesso para push da imagem no Docker Hub |
| `VPS_HOST` | Endereço ou IP da VPS de produção |
| `VPS_USERNAME` | Usuário SSH da VPS |
| `VPS_SSH_KEY` | Chave privada SSH autorizada para deploy |
| `BLOG_RAG_API_KEY` | Chave de API de autenticação no backend GB / Applin |
| `BLOG_RAG_WORKSPACE_ID` | UUID do workspace no tenant para isolamento RAG |

---

## 📄 Licença

Distribuído sob a licença **MIT**. Consulte [`LICENSE`](LICENSE) para mais informações.
