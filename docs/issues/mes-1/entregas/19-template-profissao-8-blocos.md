# Semana 1 — Template Oficial de Página de Profissão (8 Blocos) & Padrão Técnico

**Status:** Aprovado como gate de produção para os 8 pilotos (Semanas 2 e 3) e escala para 60 profissões.

---

## 1. Regras Inegociáveis de Padrão
- **URL oficial para novas páginas:** `/blog/curriculo-para-[cargo]` (ex.: `/blog/curriculo-para-cozinheira`).
- **URLs existentes fora do padrão:** manter sem alteração/redirect (`curriculo-cuidador-de-idosos`, `curriculo-operador-de-caixa`).
- **Salário e CBO:** usar exclusivamente dados oficiais do briefing com **fonte (`salario.com.br` / Novo CAGED)** e **data explícita** (ex.: `03/12/2026`).
- **Linguagem humanizada:** zero jargão em inglês sem explicação; tom acolhedor e direto para o público 45+ e ofícios essenciais.
- **Schemas obrigatórios (automáticos via `StructuredData.tsx`):** `BlogPosting` + `BreadcrumbList` + `FAQPage` (quando há FAQ) + `HowTo` (apenas para passos acionáveis).
- **Tracking GA4:** todos os CTAs para ferramentas utilizam `TrackedToolCtaLink` (`data-ga-event="cta_ferramenta_click"` + `trackToolCtaClick`).

---

## 2. Estrutura Obrigatória dos 8 Blocos

1. **Bloco 1 — Resposta Direta (3 linhas no topo / `heroAnswer`):**
   - O que não pode faltar no currículo da profissão + média salarial + CBO em linguagem direta.
2. **Bloco 2 — Exemplo Completo Pronto para Copiar (`example_box`):**
   - Modelo realista (nome fictício comum, objetivo claro, 2 experiências práticas com verbos de ação, cursos/certificações).
3. **Bloco 3 — Passo a Passo para Montar pelo Celular (`list` ordenada):**
   - Como adaptar o modelo para quem tem ou não tem registro em carteira.
4. **Bloco 4 — Dados Reais da Profissão (`table` / `callout`):**
   - CBO oficial, salário médio CLT nacional (sem adicionais), fonte (`salario.com.br` + data), certificações exigidas (ex.: CNH D, CNV, NR-10, Boas Práticas).
5. **Bloco 5 — Palavras-Chave que Passam na Triagem (ATS / Gupy):**
   - Lista prática de 8–12 termos reais da profissão para incluir nas atividades.
6. **Bloco 6 — 3 Erros que Reprovam na Hora:**
   - Ex.: foto inadequada, número de documento pessoal (CPF/RG), objetivo genérico *"à disposição da empresa"*.
7. **Bloco 7 — Perguntas Frequentes (FAQ com 4 a 6 perguntas):**
   - Alimenta o bloco `faq` do artigo e gera `FAQPage` JSON-LD automaticamente.
8. **Bloco 8 — CTA Único + Linkagem Interna Bidirecional:**
   - CTA para o [Gerador de Currículo ATS](/ferramentas/gerador-curriculo-ats) via `TrackedToolCtaLink`.
   - Link de volta para a página-mãe (`/oficios-e-curriculo` ou `/negocios-e-mei`) + 2–3 profissões vizinhas em `relatedSlugs`.

---

## 3. Briefing-Padrão (30 min por profissão)

```markdown
- Profissão:
- Keyword principal:
- Secundárias (2–3):
- URL: /blog/curriculo-para-[cargo]
- Seção-mãe: oficios-e-curriculo (ou negocios-e-mei)
- CBO:
- Salário base CLT + Fonte + Data:
- Certificações / documentos obrigatórios:
- 8–12 palavras-chave da profissão:
- 3 erros específicos da área:
- 4–6 perguntas de FAQ:
- 2–3 profissões vizinhas (relatedSlugs):
```
