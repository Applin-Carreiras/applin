# #151 — Sprint Quick-Wins GSC: Otimização On-Page em 3 Fases

> **Status:** referência histórica de implementação. Antes de executar qualquer item deste playbook, seguir o [Plano de Otimização Editorial do Acervo](../../docs/plano-otimizacao-editorial-acervo.md), que consolida as decisões atuais, rejeita o uso automático de ano e exige aprovação por lote. Este arquivo não autoriza publicação por si só.

## Issue
Ver GitHub Issue [#151](https://github.com/genildoburgos/applin/issues/151) e Project #4 (GB).

## Scope
- `scripts/editorial-save-article.mjs`
- `src/lib/editorial/registry.generated.ts` (regenerado via `npm run blog:sync`)
- DynamoDB `ARTICLE#como-colocar-trabalho-autonomo-no-curriculo`
- DynamoDB `ARTICLE#como-enviar-curriculo-pelo-whatsapp`
- DynamoDB `ARTICLE#curriculo-para-profissionais-acima-de-50-anos`

## Context you need
- **Fase 1 (Trabalho Autônomo e Bicos):** Consulta GSC *"como colocar bicos no curriculo"* na posição 13.4. Injetar H2 de bicos e serviços informais, tabela comparativa de tradução direta de termos populares para linguagem formal de ofícios, exemplo prático de volume/portfólio e referências com HTTPS (CBO MTE, MEI e CLT Art. 442-B).
- **Fase 2 (WhatsApp Operacional):** Consulta GSC *"texto simples para mandar curriculo no whatsapp"* na posição 9.4. Injetar H2 com 4 modelos curtos (máx. 4 linhas) para vagas operacionais/comércio local com qualificações na 1ª frase (CNH, NRs, bairro), checklist de envio seguro e referências com HTTPS (LGPD e CDC).
- **Fase 3 (Currículo 50+ e Idade):** Consultas sobre data de nascimento e idade. Injetar H2 sobre exigência legal de idade, Framework da Janela dos Últimos 15 Anos (eliminação do efeito denúncia de datas de faculdade/primeiro emprego antigo), tabela de mitos vs. dados salariais (60,7% equivalentes) e referências oficiais com HTTPS (Lei 9.029/95 e CF/88 Art. 7º XXX).

## Do NOT
- NÃO usar URLs com `http://` nas fontes (violação do teste `src/lib/seo/seo-quality.test.ts`).
- NÃO usar jargões de IA proibidos no linter (`scripts/validate-blog-articles.mjs`).
- NÃO editar manualmente `src/lib/editorial/registry.generated.ts` (sempre rodar `npm run blog:sync`).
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
- [ ] Fase 1 concluída no DynamoDB com tabela de tradução de bicos e fontes oficiais HTTPS.
- [ ] Fase 2 concluída no DynamoDB com 4 modelos operacionais curtos para WhatsApp e checklist.
- [ ] Fase 3 concluída no DynamoDB com framework da Janela de 15 Anos e fundamentação na Lei 9.029/95.
- [ ] Snapshots auditados em `REVISION#slug` para os 3 artigos.
- [ ] 100% de aprovação na suíte de testes (`npm run verify`).
- [ ] IndexNow e purga On-Demand ISR disparados com sucesso via `scripts/seo-reindex.mjs --revalidate`.
