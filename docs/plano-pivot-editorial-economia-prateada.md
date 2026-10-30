# Plano Estratégico de Pivot Editorial: Economia Prateada e Trabalho Informal

> **Diretriz de Transição e Posicionamento do Portal Applin (`applin.com.br`)**  
> *Versão:* 1.0 — Outubro de 2026  
> *Status:* Em execução

---

## 1. Visão Geral e Tese do Pivot

O Applin opera a transição de um portal genérico de dicas de recrutamento e emprego para se consolidar como o **portal de maior autoridade e utilidade prática do Brasil voltado à Carreira Madura (40+/50+) e à Valorização do Trabalho Informal e Autônomo**.

```mermaid
flowchart LR
    A["Modelo Anterior<br/>(Oceano Vermelho)"] -->|Transição Estratégica| B["Novo Applin<br/>(Oceano Azul)"]
    A --- C["• Blog genérico de RH<br/>• CTR 0,27%<br/>• Disputa com Catho/Vagas<br/>• Artigos genéricos para jovens"]
    B --- D["• Autoridade em Carreira 40+/50+<br/>• Valorização de Bicos e Autônomos<br/>• WhatsApp como canal principal<br/>• Acessibilidade WCAG 2.2 AAA"]
```

---

## 2. Diagnóstico de Telemetria Fática (Google Search Console)

Dados consolidados extraídos diretamente da API oficial do Google Search Console referente aos últimos 28 dias (`2026-10-02` a `2026-10-29`):

- **Volume de Impressões:** 2.977 impressões na busca orgânica.
- **Cliques Totais:** 8 cliques.
- **CTR Médio Geral:** 0,27% (indicativo de snippets e títulos genéricos que não capturam a intenção específica).
- **Posição Média Ponderada:** 12.6 (páginas posicionadas entre o final da 1ª página e início da 2ª página do Google).

### As Páginas com Maior Tração e Demanda Latente:

| URL do Blog | Impressões (28d) | Cliques | CTR | Posição Média | Diagnóstico & Oportunidade |
|---|---|---|---|---|---|
| `/blog/como-enviar-curriculo-pelo-whatsapp` | **1.052** | 3 | 0,29% | 12.7 | **Maior volume absoluto.** O público do Applin busca contato direto e simples via WhatsApp, evitando burocracias de plataformas complexas. |
| `/blog/curriculo-para-servicos-gerais` | **628** | 0 | 0,00% | 9.1 | Top 10 orgânico. Grande vazamento de cliques por título pouco persuasivo. Demanda alta de trabalho operacional. |
| `/blog/como-colocar-trabalho-autonomo-no-curriculo` | **330** | 0 | 0,00% | 7.3 | Posição 7 do Google! Candidatos buscam ativamente como formalizar experiência sem carteira assinada. |
| `/blog/curriculo-para-profissionais-acima-de-50-anos` | **101** | 2 | **1,98%** | 11.2 | **Melhor taxa de conversão do site.** Quase 8x superior ao CTR médio. Validação indiscutível da tese 50+. |
| `/blog/curriculo-para-porteiro` | **91** | 0 | 0,00% | 8.4 | Posição 8 do Google. Profissão com alta aderência a homens 45+/50+. |
| `/blog/curriculo-eletricista-industrial-predial` | **90** | 0 | 0,00% | 8.2 | Posição 8 do Google. Ofício técnico autônomo e de grande demanda no mercado. |

---

## 3. Arquitetura Hub-and-Spoke (3 Grandes Pilares)

A reestruturação editorial organiza o ecossistema em três pilares mestres interligados:

```mermaid
flowchart TD
    Applin["Applin: Carreira Madura & Trabalho Informal"]

    Hub1["Hub 1: Carreira Madura (40+ e 50+)<br/>/blog/carreira-madura"]
    Hub2["Hub 2: Trabalho Informal & Autônomo<br/>/blog/trabalho-informal"]
    Hub3["Hub 3: Concursos Públicos 50+<br/>/blog/concurso-publico-50-anos"]

    Applin --> Hub1
    Applin --> Hub2
    Applin --> Hub3

    Hub1 --- H1_Topics["• Como blindar currículo contra filtros etaristas de ATS<br/>• Como resumir 25 anos de carreira em 2 páginas<br/>• Como justificar lacunas de 2 a 5 anos no mercado<br/>• Setores que contratam maduros em 2026"]
    Hub2 --- H2_Topics["• Como colocar bicos no currículo funcional<br/>• Textos prontos de apresentação para WhatsApp<br/>• Como transformar serviços em portfólio profissional<br/>• Quando vale a pena abrir MEI sendo informal"]
    Hub3 --- H3_Topics["• Concursos sem limite de idade (jurisprudência STF)<br/>• Como voltar a estudar após 20 anos afastado<br/>• Processos Seletivos Simplificados (PSS) para seniores<br/>• Estabilidade na maturidade"]
```

### Regras de Linkagem Interna:
1. **Spoke para Hub:** Todo artigo satélite (spoke) inclui obrigatoriamente um link contextual para o seu Hub-Mãe logo no primeiro terço da leitura (introdução).
2. **Hub para Spoke:** A página do Hub lista e contextualiza seus artigos-satélites com âncoras ricas e descritivas.
3. **Linkagem Cruzada Temática:** Artigos com forte sinergia (ex.: *"Como passar no ATS aos 50"* e *"Palavras que revelam idade no currículo"*) apontam entre si de forma natural.

---

## 4. Governança Editorial: O Teste dos 3 Filtros

Toda nova publicação ou revisão no acervo do Applin deve atender cumulativamente aos 3 critérios:

> [!IMPORTANT]
> 1. **Filtro da Idade ou Informalidade na Intenção de Busca:**  
>    A busca contém termos como `45 anos`, `50 anos`, `aposentado`, `bicos`, `autônomo`, `sem carteira`, `whatsapp` ou `idade no currículo`? Se a resposta for genérica para qualquer pessoa de 20 anos, o tema é recusado ou deve ser reformulado sob a ótica sênior.
> 2. **Filtro da Dor Aguda com Potencial de CTR > 2%:**  
>    O título e a promessa atacam uma ansiedade concreta (ex.: medo de descarte por idade, vergonha por falta de registro formal, insegurança com robôs da Gupy)?
> 3. **Filtro da Falha dos Concorrentes Massivos:**  
>    Os grandes portais (Catho, Vagas, Gupy) responderam com textos robóticos e corporativos? O Applin entrega a resposta humana, empática, em passos simples e com modelos acionáveis.

---

## 5. Estratégia de Preservação e Recalibração do Acervo (73 Artigos)

**Regra Absoluta:** Nenhuma página será excluída ou receberá código 404. O patrimônio de autoridade e indexação do domínio será 100% preservado e recalibrado:

| Grupo | Volume | Ação Operacional | Exemplos de Slugs |
|---|---|---|---|
| **Grupo A (Tração Imediata)** | ~15 artigos | Reescrita urgente de Title Tag, Meta Description e inclusão de FAQ estruturada com Schema.org para capturar cliques imediatos. | `como-enviar-curriculo-pelo-whatsapp`, `curriculo-para-profissionais-acima-de-50-anos`, `como-colocar-trabalho-autonomo-no-curriculo`, `curriculo-para-servicos-gerais` |
| **Grupo B (Recalibração)** | ~35 artigos | Inclusão de kicker sênior e seção dedicada *"Aplicação para profissionais 45+ e experientes"* dentro do conteúdo existente. | `alternativa-ao-canva-para-curriculo-ats`, `perguntas-comportamentais-entrevista-metodo-star`, `como-usar-o-linkedin-para-ser-encontrado` |
| **Grupo C (Suporte & Satélites)** | ~23 artigos | Manutenção como páginas de apoio e cálculo de direitos trabalhistas, linkando para os hubs principais. | `guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt`, `confianca-no-trabalho-menor-nivel-historia` |

---

## 6. Sinergia com as Skills Técnicas Instaladas

A esteira de desenvolvimento do Applin conta com 4 skills operacionais que garantem a aderência total aos requisitos deste público:

- **`accessibility-seniors`:**  
  Garante conformidade WCAG 2.2 AAA: corpo de texto com fonte base confortável (`text-lg` / 18px), contraste visual mínimo de 7:1, áreas de toque generosas (>= 48px), rótulos claros com ícone + texto e ritmo de navegação calmo.
- **`editorial-design`:**  
  Estrutura os artigos como revista digital de alta legibilidade: largura de linha confortável (`60–75ch`), kickers temáticos claros, lead paragraphs envolventes e blocos de destaque *"Resumo Prático em 1 Minuto"*.
- **`nextjs-app-router-patterns`:**  
  Server Components puros para máxima performance, carregamento instantâneo via CDN Cloudflare, ISR com purga On-Demand e dados estruturados JSON-LD (`Article`, `BreadcrumbList`, `FAQPage`).
- **`refactoring-ui`:**  
  Design visual limpo com escala de espaçamento de 8px, eliminando poluição visual, popups invasivos e excesso de bordas pesadas.

---

## 7. Metas e Indicadores de Sucesso (KPIs para 60 Dias)

| Indicador (KPI) | Situação Atual (Linha de Base) | Meta em 60 Dias | Como Aferir |
|---|---|---|---|
| **CTR Médio Global** | 0,27% | **> 1,80%** | GSC API (`site_snapshot`) |
| **Cliques Orgânicos Mensais** | 8 cliques / 28 dias | **> 200 cliques / 28 dias** | GSC API (`advanced_search_analytics`) |
| **Impressões no Cluster Maduro** | ~1.500 / 28 dias | **> 15.000 / 28 dias** | GSC API (Filtro por queries 50+, autônomo, whatsapp) |
| **Top 3 do Google em Termos-Chave** | 0 termos | **>= 5 termos no Top 3** | Queries: *"currículo 50 anos"*, *"como colocar bico no currículo"*, *"texto whatsapp currículo"* |
