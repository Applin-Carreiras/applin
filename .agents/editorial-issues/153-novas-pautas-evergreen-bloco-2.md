# #153 — Sprint Expansão Evergreen (Bloco 2): 4 Novas Pautas de Alta Intenção

## Issue
Ver GitHub Issue [#153](https://github.com/genildoburgos/applin/issues/153) e Project #4 (GB).

## Scope
- `scripts/editorial-save-article.mjs`
- `scripts/editorial-upload-cover.mjs`
- `src/lib/editorial/registry.generated.ts` (regenerado exclusivamente via `npm run blog:sync`)
- DynamoDB `ARTICLE#como-pedir-retorno-de-entrevista-de-emprego-mensagem-pronta`
- DynamoDB `ARTICLE#mensagem-para-vaga-de-emprego-operacional-whatsapp`
- DynamoDB `ARTICLE#modelo-curriculo-funcional-para-profissionais-50-anos`
- DynamoDB `ARTICLE#deve-se-colocar-idade-no-curriculo-regras-e-cuidados`

## Context you need
- **Fase 1 (Job Ghosting & Retorno):** `como-pedir-retorno-de-entrevista-de-emprego-mensagem-pronta`. Foco em busca sobre retorno de processos seletivos e follow-up. Injetar régua de prazos reais de RH (5, 10, 15 dias), 4 scripts para WhatsApp/e-mail e referências oficiais com HTTPS (ABRH Brasil, MTE, Harvard FAS).
- **Fase 2 (WhatsApp Operacional):** `mensagem-para-vaga-de-emprego-operacional-whatsapp`. Foco no trabalhador operacional de ofícios práticos abordando encarregados e pequenos comércios no WhatsApp. Injetar linguagem direta sem jargões corporativos em inglês, qualificações eliminatórias na 1ª mensagem (CNH, NRs, bairro) e checklist de envio em PDF seguro.
- **Fase 3 (Currículo Funcional 50+):** `modelo-curriculo-funcional-para-profissionais-50-anos`. Foco no profissional maduro que precisa destacar competências e entregas práticas sem expor lacunas cronológicas. Injetar layout linear em coluna única para ATS e matriz de habilidades antes das datas.
- **Fase 4 (Idade e Dados Pessoais):** `deve-se-colocar-idade-no-curriculo-regras-e-cuidados`. Foco em regras jurídicas e comportamento de ATS na leitura de idade. Injetar fundamentação legal na Lei Federal nº 9.029/1995, CF/88 Art. 7º XXX, LGPD e orientação para campos obrigatórios em plataformas.

## Do NOT
- NÃO usar fontes com protocolo `http://` (violação do teste `src/lib/seo/seo-quality.test.ts`).
- NÃO usar jargões de IA proibidos no linter (`scripts/validate-blog-articles.mjs`).
- NÃO editar manualmente `src/lib/editorial/registry.generated.ts`.
- NÃO ultrapassar o teto diário de geração do pipeline (`EDITORIAL_DAILY_GENERATION_LIMIT`).
- NÃO introduzir botões de WhatsApp comercial ou fluxos de checkout.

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
- [ ] 4 artigos produzidos com volume textual superior a 2.000 palavras e anatomia completa de 12 seções.
- [ ] Capas geradas em 16:9, processadas em WebP (16:9 e 1:1) e hospedadas no S3/CDN pública.
- [ ] Artigos salvos e publicados no DynamoDB com histórico em `REVISION#slug`.
- [ ] 100% de aprovação na suíte de testes (`npm run verify`).
- [ ] IndexNow e purga On-Demand ISR disparados com sucesso via `scripts/seo-reindex.mjs --revalidate`.
- [ ] URLs submetidas ao Google Search Console Indexing API via MCP `gsc`.
