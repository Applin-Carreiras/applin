# #152 — Otimização BoFu e Conversão GSC do Pilar /blog/curriculo-com-ia

## Issue
Ver GitHub Issue [#152](https://github.com/genildoburgos/applin/issues/152) e Project #4 (GB).

## Scope
- `scripts/editorial-save-article.mjs`
- `src/lib/editorial/registry.generated.ts` (regenerado via `npm run blog:sync`)
- DynamoDB `ARTICLE#curriculo-com-ia`

## Context you need
- **Diagnóstico GSC Oficial (sc-domain:applin.com.br):**
  - *"qual gerador de currículos garante a privacidade dos meus dados pessoais em 2026?"* (Posição **2.5** - Top 3).
  - *"quais geradores de currículo possuem as melhores sugestões de texto geradas por ia?"* (Posição **6.3** - Top 10).
  - *"quais plataformas ajudam a condensar informações longas para criar um currículo para profissionais seniores com o tamanho ideal?"* (Posição **7.3** - Top 10).
  - *"qual é o melhor criador de currículos com ia para quem está mudando de carreira?"* (Posição **9.0** - Top 10).
  - *"melhor ia para curriculo"* / *"qual a melhor ia para fazer curriculo"* (Posição **10.0** - Top 10).
  - *"ia para criar curriculo"* / *"criar curriculo com ia"* (**102 impressões** entre posições 12 e 15).
- **Invariantes do Pivot Editorial:**
  - O artigo atual ainda tem textos legados citando o Applin como software de upload/score automático.
  - O Applin deve ser posicionado com autoridade 100% editorial e independente.
- **Entregáveis On-Page:**
  1. **Hero Comparativo BoFu no Topo:** Veredito direto em tabela comparativa (ChatGPT vs Claude vs Gemini vs Ferramentas Especializadas).
  2. **Módulo de Privacidade e LGPD:** Protocolo de anonimização (nunca inserir CPF, endereço completo ou dados sigilosos em IAs públicas).
  3. **Módulo para Profissionais Seniores (50+):** Método de condensação de 20 a 30 anos em 2 páginas sem perder marcos técnicos.
  4. **Módulo de Transição de Carreira:** Mapeamento de habilidades transferíveis sem invenção de dados.
  5. **Biblioteca de Prompts Copiáveis:** Fórmulas sintáticas para ATS (Ação + Ferramenta + Impacto).
  6. **Interlinkagem Estratégica:** Link contextual para `/blog/alternativa-ao-canva-para-curriculo-ats`.

## Do NOT
- NÃO usar URLs com `http://` nas fontes (violação de `src/lib/seo/seo-quality.test.ts`).
- NÃO usar jargões de IA proibidos no linter (`scripts/validate-blog-articles.mjs`).
- NÃO editar manualmente `src/lib/editorial/registry.generated.ts` (sempre rodar `npm run blog:sync`).
- NÃO reintroduzir linguagem de software/SaaS de upload ou precificações no artigo.

## Verification
```bash
npm run blog:sync -- --check
npm run blog:validate
npm run validate:links
npm run validate:redirects
npm test
npm run typecheck
npm run lint
```

## Acceptance
- [ ] Veredito e tabela comparativa BoFu implementados no terço superior do artigo.
- [ ] Módulos de Privacidade LGPD, Seniores 50+ e Transição de Carreira ativos.
- [ ] Expurgo total de referências a SaaS/software comercial no texto, FAQ e heroAnswer.
- [ ] Snapshot auditado em `REVISION#curriculo-com-ia` gravado no DynamoDB.
- [ ] 100% de aprovação na suíte de testes (`npm run verify`).
- [ ] IndexNow e purga On-Demand ISR disparados com sucesso via `npm run seo:reindex --revalidate`.
