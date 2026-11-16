# Blueprint de Layout Editorial — Header, Hero & Footer 2.0
## Applin Carreiras — Especificação de Arquitetura de Interface & Tipografia

> **Objetivo:** Documentar as propostas visuais do agente externo para Header, Hero Card e Footer Institucional, consolidando o código, os design tokens e o novo sistema de fontes conservadoras de autoridade para os futuros agentes antes do commit.

---

## 1. Referências Visuais Oficiais

As duas imagens de referência enviadas foram arquivadas em alta qualidade na pasta:
- **Header & Hero Card:** [`brand-kit-applin-carreiras/layout-editorial-blueprint/header-hero-concept.jpg`](file:///home/genildo/Área%20de%20trabalho/applin/brand-kit-applin-carreiras/layout-editorial-blueprint/header-hero-concept.jpg)
- **Footer Institucional:** [`brand-kit-applin-carreiras/layout-editorial-blueprint/footer-concept.jpg`](file:///home/genildo/Área%20de%20trabalho/applin/brand-kit-applin-carreiras/layout-editorial-blueprint/footer-concept.jpg)

---

## 2. Análise Crítica do Header & Hero Card

### ✅ Pontos Fortes & Acertos Estratégicos
1. **Aplicação do Logo Master Stacked:**  
   O novo logo oficial em bloco (`applin CARREIRAS ■`) encaixou-se com proporção de 40px de altura, transmitindo peso visual equilibrado sem poluir a barra de navegação.
2. **Navegação de Alto Sinal (Zero Distração):**  
   Substituição de menus genéricos por três rotas de valor imediato:
   - `Início` (com pill escurecida destacando a página ativa);
   - `Guias & Artigos` (âncora rápida para o acervo temático);
   - `Salvos` (área de artigos guardados pelo usuário autenticado).
3. **Hero Card "Sala de Acolhimento" (`#0A2540`):**  
   O bloco azul marinho com bordas generosas (`rounded-3xl` / `24px`) quebra o fundo branco estéril e cria um ponto focal aconchegante para a persona 45+.
4. **Copywriting com Empatia Real (Anti-Corporativês):**  
   - *"Guias práticos e mensagens prontas para quem faz o Brasil funcionar"*  
   - *"Compare modelos reais, copie textos prontos e prepare-se para o mercado com orientações diretas para trabalhadores maduros, autônomos e ofícios essenciais."*  
   Elimina jargões de RH/ATS em inglês e abraça o trabalhador da economia real (motoristas, porteiros, atendentes, técnicos, gestores seniores).
5. **Busca Dupla Integrada (Header Compacto + Hero Prominente):**  
   O campo de busca no Hero atua como ferramenta utilitária imediata com chips rápidos: `WhatsApp`, `50+ Anos`, `Porteiro`, `Logística`.

### ⚠️ Requisitos Técnicos para Implementação no Next.js
- **Formulário de Busca:** Ambos os inputs devem submeter para `/busca?q={termo}`, reutilizando o motor `src/lib/editorial/searchArticles.ts`.
- **Botão "Entrar ou Cadastrar":** Deve disparar o `AuthModal` (`src/components/auth/AuthModal.tsx`) do sistema passwordless (OTP/Magic Link/Google GSI). Se logado, renderiza o `UserMenuButton.tsx`.
- **Badges de Busca Rápida:** Devem ser links semânticos `<Link href="/busca?q=porteiro">` para indexabilidade e rastreabilidade SEO.

---

## 3. Análise Crítica do Footer Institucional

### ✅ Pontos Fortes & Conformidade E-E-A-T
1. **Fundo Azul Marinho Editorial (`#0A2540`):**  
   Confere a autoridade formal de grandes veículos de imprensa (*The New York Times, Folha, The Economist*).
2. **Logo em Negativo + Quadrado Vermelho:**  
   Tipografia branca em alto contraste com o ponto vermelho mantendo a assinatura da marca.
3. **Arquitetura de Links em 3 Colunas Estruturadas:**  
   - **EDITORIAL:** Início, Guias & Artigos, Artigos Salvos, Política Editorial.
   - **REDAÇÃO & SUPORTE:** Contato da Redação, Central de Ajuda, Política de Correções, `gnldburgos@gmail.com`.
   - **TRANSPARÊNCIA:** Termos de Uso, Política de Privacidade, Diretrizes de IA.
4. **Declaração Explícita de Transparência sobre Inteligência Artificial:**  
   > *"Nossos conteúdos utilizam inteligência artificial exclusivamente como ferramenta auxiliar de pesquisa e passam por rigorosa apuração e revisão humana antes da publicação."*  
   Este aviso atende aos critérios mais rígidos das Diretrizes de Avaliação de Qualidade do Google (Search Quality Rater Guidelines - E-E-A-T).
5. **Acessibilidade e Botão Topo:**  
   O botão circular de retorno ao topo respeita 100% as diretrizes do portal (zero botões comerciais invasivos de WhatsApp).

---

## 4. Nova Tipografia: Fontes Conservadoras & de Autoridade

### Diagnóstico da Fonte Atual
Atualmente o projeto utiliza **`Geist`** (da Vercel). O Geist é uma tipografia neoclássica para produtos digitais de tecnologia. Para um portal que lida com carreiras, aposentadoria, recolocação profissional e direitos trabalhistas (CLT/MTE) para pessoas experientes (45+), ela soa demasiadamente "startup de software".

### As 3 Melhores Opções de Substituição (Google Fonts / Next.js Font)

#### 🏆 Opção Recomendada: Pareamento Clássico de Imprensa Econômica
* **Títulos, Manchetes e Destaques (`--font-heading`):** **`Newsreader`** ou **`Source Serif 4`**
  - **Por que Newsreader?** Desenhada pela fundição *Production Type* especificamente para leitura editorial em telas. Possui proporções clássicas, serifa elegante e transmite autoridade incontestável (similar ao *The New York Times* e *The Economist*).
  - **Alternativa:** **`Merriweather`** (robusta, clássica, excelente legibilidade para quem tem vista cansada/presbiopia).
* **Corpo do Texto e Interface (`--font-sans`):** **`Inter`** ou **`Plus Jakarta Sans`**
  - Garante que botões, menus e dados numéricos permaneçam nítidos e funcionais, enquanto os títulos carregam a nobreza editorial.

#### Comparativo de Fontes para Implementação:

```tsx
// Exemplo de configuração recomendada em AppRootLayout.tsx
import { Newsreader, Inter } from "next/font/google";

const newsreader = Newsreader({
  variable: "--font-heading",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

// Em globals.css:
// --font-heading: var(--font-heading), Georgia, serif;
// --font-sans: var(--font-sans), -apple-system, sans-serif;
```

---

## 5. Mockup de Código para Futuros Agentes

### A. Componente do Header Conceito (`HeaderEditorialConcept.tsx`)
```tsx
import Link from 'next/link';
import { Search, User } from 'lucide-react';
import { ApplinCarreirasLogo } from '@/components/brand/ApplinCarreirasLogo';

export function HeaderEditorialConcept() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo Oficial em Bloco */}
        <Link href="/" className="flex items-center gap-2 focus:outline-hidden focus:ring-2 focus:ring-zinc-900 rounded-sm">
          <ApplinCarreirasLogo variant="stacked" className="h-10 w-auto" />
        </Link>

        {/* Links Centrais em Formato Pill */}
        <nav className="hidden md:flex items-center gap-1 bg-zinc-100 p-1 rounded-xl">
          <Link href="/" className="rounded-lg bg-zinc-800 px-4 py-2 text-sm font-semibold text-white shadow-2xs">
            Início
          </Link>
          <Link href="/blog" className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-700 hover:text-zinc-950 transition-colors">
            Guias & Artigos
          </Link>
          <Link href="/salvos" className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-700 hover:text-zinc-950 transition-colors">
            Salvos
          </Link>
        </nav>

        {/* Busca e Acesso */}
        <div className="flex items-center gap-3">
          <div className="relative hidden lg:block w-72">
            <input
              type="search"
              placeholder="Buscar artigos, guias e temas..."
              className="w-full rounded-full border border-zinc-300 bg-zinc-50 py-2 pl-4 pr-10 text-sm text-zinc-900 placeholder:text-zinc-500 focus:border-zinc-900 focus:bg-white focus:outline-hidden"
            />
            <Search className="absolute right-3.5 top-2.5 h-4 w-4 text-zinc-500" />
          </div>

          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 hover:bg-zinc-100 transition-colors"
          >
            <User className="h-4 w-4 text-zinc-600" />
            <span>Entrar ou Cadastrar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
```

### B. Componente do Hero Card Conceito (`HeroEditorialCard.tsx`)
```tsx
import Link from 'next/link';
import { Search } from 'lucide-react';

export function HeroEditorialCard() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl bg-[#0A2540] px-6 py-12 text-center text-white sm:px-12 sm:py-16 shadow-xl">
        {/* Tag Pill Superior */}
        <div className="mb-4 inline-flex items-center rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-zinc-200 backdrop-blur-xs">
          Editorial Applin Carreiras
        </div>

        {/* Título Principal */}
        <h1 className="font-heading mx-auto max-w-4xl text-3xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl text-balance">
          Guias práticos e mensagens prontas para quem faz o Brasil funcionar
        </h1>

        {/* Subtítulo Humanizado */}
        <p className="mx-auto mt-5 max-w-2xl text-base sm:text-lg text-zinc-300 text-pretty">
          Compare modelos reais, copie textos prontos e prepare-se para o mercado com orientações diretas para trabalhadores maduros, autônomos e ofícios essenciais.
        </p>

        {/* Caixa de Busca no Hero */}
        <div className="mx-auto mt-8 max-w-2xl">
          <form action="/busca" method="GET" className="relative flex items-center">
            <input
              type="text"
              name="q"
              placeholder='Ex: "mensagem para recrutador", "currículo de motorista", "sem experiência"'
              className="w-full rounded-2xl bg-white py-4 pl-5 pr-16 text-sm text-zinc-900 placeholder:text-zinc-500 shadow-md focus:outline-hidden focus:ring-2 focus:ring-zinc-400"
            />
            <button
              type="submit"
              className="absolute right-2 rounded-xl bg-[#0A2540] p-2.5 text-white hover:bg-[#071a2d] transition-colors"
              aria-label="Buscar"
            >
              <Search className="h-5 w-5" />
            </button>
          </form>
        </div>

        {/* Sugestões de Buscas Frequentes */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-300">
          <span className="font-medium text-zinc-400">Buscas frequentes:</span>
          {['WhatsApp', '50+ Anos', 'Porteiro', 'Logística'].map((term) => (
            <Link
              key={term}
              href={`/busca?q=${encodeURIComponent(term)}`}
              className="rounded-md bg-white/10 px-2.5 py-1 font-medium hover:bg-white/20 transition-colors"
            >
              {term}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
```

### C. Componente do Footer Conceito (`FooterEditorialConcept.tsx`)
```tsx
import Link from 'next/link';
import { ArrowUp, Instagram, Facebook, Linkedin } from 'lucide-react';
import { ApplinCarreirasLogo } from '@/components/brand/ApplinCarreirasLogo';

export function FooterEditorialConcept() {
  return (
    <footer className="mt-20 border-t border-zinc-800 bg-[#0A2540] text-zinc-300">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-5">
          {/* Coluna da Marca (Span 2) */}
          <div className="lg:col-span-2 space-y-4">
            <ApplinCarreirasLogo variant="stacked" theme="dark" className="h-10 w-auto" />
            <p className="max-w-sm text-sm leading-relaxed text-zinc-400">
              O portal editorial e blog da Applin Carreiras é mantido pela Applin Carreiras, publicação independente dedicada à análise de carreira, empregabilidade e formatação de currículo para sistemas de triagem automatizada (ATS).
            </p>
            <div className="pt-2">
              <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">Acompanhe o Applin Carreiras</p>
              <div className="mt-3 flex gap-4 text-zinc-300">
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors" aria-label="Instagram">
                  <Instagram className="h-5 w-5" />
                </a>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors" aria-label="Facebook">
                  <Facebook className="h-5 w-5" />
                </a>
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors" aria-label="LinkedIn">
                  <Linkedin className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>

          {/* Coluna 1: Editorial */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Editorial</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li><Link href="/" className="hover:text-white transition-colors">Início</Link></li>
              <li><Link href="/blog" className="hover:text-white transition-colors">Guias & Artigos</Link></li>
              <li><Link href="/salvos" className="hover:text-white transition-colors">Artigos Salvos</Link></li>
              <li><Link href="/politica-editorial" className="hover:text-white transition-colors">Política Editorial</Link></li>
            </ul>
          </div>

          {/* Coluna 2: Redação & Suporte */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Redação & Suporte</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li><Link href="/contato-redacao" className="hover:text-white transition-colors">Contato da Redação</Link></li>
              <li><Link href="/ajuda" className="hover:text-white transition-colors">Central de Ajuda</Link></li>
              <li><Link href="/politica-de-correcoes" className="hover:text-white transition-colors">Política de Correções</Link></li>
              <li><a href="mailto:gnldburgos@gmail.com" className="hover:text-white transition-colors">gnldburgos@gmail.com</a></li>
            </ul>
          </div>

          {/* Coluna 3: Transparência */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Transparência</h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li><Link href="/termos" className="hover:text-white transition-colors">Termos de Uso</Link></li>
              <li><Link href="/privacidade" className="hover:text-white transition-colors">Política de Privacidade</Link></li>
              <li><Link href="/politica-editorial" className="hover:text-white transition-colors">Diretrizes de IA</Link></li>
            </ul>
          </div>
        </div>

        {/* Sub-footer com Aviso de IA e Copyright */}
        <div className="mt-16 border-t border-zinc-800 pt-8 text-center text-xs text-zinc-500 space-y-4">
          <p className="max-w-3xl mx-auto leading-relaxed text-zinc-400">
            Nossos conteúdos utilizam inteligência artificial exclusivamente como ferramenta auxiliar de pesquisa e passam por rigorosa apuração e revisão humana antes da publicação.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-zinc-500 pt-4">
            <p>© 2026 Applin. Todos os direitos reservados.</p>
            <div className="flex flex-wrap gap-4">
              <Link href="/termos" className="hover:underline">Termos de Uso</Link>
              <span>·</span>
              <Link href="/privacidade" className="hover:underline">Política de Privacidade</Link>
              <span>·</span>
              <Link href="/politica-editorial" className="hover:underline">Política Editorial</Link>
              <span>·</span>
              <Link href="/politica-de-correcoes" className="hover:underline">Política de Correções</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
```
