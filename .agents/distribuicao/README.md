# Hub de Distribuição Multicanal & Sindicação Editorial do Applin

Este repositório centraliza os clusters estratégicos de **distribuição externa, sindicação editorial, document stacking (Scribd DR 90) e co-ocorrência em domínios de alta reputação (DR 50 a 98)** do portal **Applin Carreiras** (`https://applin.com.br`).

A esteira de distribuição visa romper o teto de vidro de artigos com alto volume de impressões no Google Search Console que demandam autoridade off-page e citações em modelos de linguagem (GEO / RAG).

---

## 📊 Single Source of Truth & Auditoria CLI

Todo o histórico de publicações ativas no Medium (DR 95) e nos canais de autoridade externa é centralizado no arquivo JSON auditável:
* **Registro Oficial:** [registry.json](file:///c:/Users/GenildoBurgosBarros/Desktop/bitbucket/teste/applin/.agents/distribuicao/registry.json)
* **Comando CLI de Auditoria:**
  ```bash
  npm run distribution:status          # Visualizar dashboard completo no terminal
  npm run distribution:status --check  # Validar existência dos arquivos locais
  npm run distribution:status --medium # Filtrar apenas artigos sindicados no Medium
  npm run distribution:status --json   # Exportar dados estruturados em JSON
  ```

---

## 🗺️ Clusters Ativos de Distribuição

| Cluster | Artigo Pilar no Applin | Objetivo Estratégico & GSC | Ativos Prontos | Diretório |
| :--- | :--- | :--- | :--- | :--- |
| **Currículo 50 Anos** | `/blog/curriculo-para-profissionais-acima-de-50-anos` | Superar barreira de etarismo algorítmico, ATS em coluna única e transição 40+/50+ | 8 Ativos + Scribd DR 90 + TabNews | [Acessar Cluster](file:///c:/Users/GenildoBurgosBarros/Desktop/bitbucket/teste/applin/.agents/distribuicao/curriculo-50-anos/README.md) |
| **Currículo pelo WhatsApp** | `/blog/como-enviar-curriculo-pelo-whatsapp` | Alavancar líder de 3.669 impressões no GSC (pos. 10,7) rumo ao Top 3 definitivo | 8 Ativos + Whitepaper PDF + Document Stacking | [Acessar Cluster](file:///c:/Users/GenildoBurgosBarros/Desktop/bitbucket/teste/applin/.agents/distribuicao/curriculo-whatsapp/README.md) |
| **Trabalho Autônomo / Bicos** | `/blog/como-colocar-trabalho-autonomo-no-curriculo` | Capturar demanda orgânica massiva de transição do trabalho informal para a CLT | 9 Ativos (Substack, LinkedIn, Quora, TabNews, Medium Ensaio, Jusbrasil, Contábeis, Scribd, Reddit) | [Acessar Cluster](file:///c:/Users/GenildoBurgosBarros/Desktop/bitbucket/teste/applin/.agents/distribuicao/trabalho-autonomo-bicos/README.md) |

---

## 🛡️ Regras de Ouro de Edição, Colagem e Assinatura

Para assegurar 100% de integridade e clicabilidade ao copiar/colar em cada plataforma:

1. **TabNews:** Utilizar **URLs puras explícitas** (`https://applin.com.br/blog/...`). Nunca usar `[âncora](url)`. A URL pura é autolinkada pelo parser do TabNews com total transparência.
2. **Portal Contábeis:** Enviar em **TEXTO LIMPO** (sem marcações `#`, sem tabelas Markdown e sem links embutidos em palavras). Usar quebras de linha limpas e **URLs puras explícitas**.
3. **LinkedIn Pulse, Substack, Medium e Quora:** Links contextuais limpos embutidos de forma natural.
4. **Reddit:** Zero links no corpo do post principal.
5. **Interlinking Obrigatório:** Incluir 1 link canônico do cluster + **1 link complementar** para outro artigo-chave do Applin.
6. **Assinatura Padronizada:** Todo artigo (exceto Reddit) encerra com:
   > *Artigo publicado originalmente no [Nome da Plataforma] por Genildo Burgos, especialista em empregabilidade e fundador do Applin Carreiras (https://applin.com.br).*

---

## 🛠️ Comandos de Geração de Document Stacking (PDF Vetorial)

* **Cluster 50 Anos:** `npm run docs:generate` (gera em `documents/Guia Pratico do Profissional 50+ - Curriculo ATS e Recolocacao - Applin Carreiras.pdf`).
* **Cluster WhatsApp:** `npm run docs:generate:whatsapp` (gera em `documents/Manual Pratico de Candidatura por WhatsApp - Protocolo de Envio e Modelos - Applin Carreiras.pdf`).
