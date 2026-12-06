# Semana 1 — Separar sitemaps por tipo e confirmar padrão de URL

## Tipo
SEO técnico / Arquitetura

## Semana
1

## Prioridade
🟡 Alta — impacta orçamento de rastreamento

## Descrição
Separar o sitemap principal em sitemaps específicos por tipo de conteúdo (guias evergreen, notícias datadas, indicadores, ferramentas) e confirmar o padrão de URL das páginas de profissão.

Atualmente o mesmo sitemap carrega guias evergreen de `/blog` e dezenas de notícias datadas de `/noticias`, que disputam orçamento de rastreamento. Cada tipo de conteúdo deve ter seu próprio sitemap com `lastmod` honesto.

## Objetivo
Melhorar a eficiência de rastreamento e facilitar o acompanhamento de cobertura de cada tipo de conteúdo no Search Console.

## Tarefas

### Auditar sitemap atual
- [ ] Consultar `/sitemap.xml` e listar todos os sitemaps declarados
- [ ] Identificar quantos guias evergreen (`/blog`) vs. notícias (`/noticias`) estão no mesmo sitemap
- [ ] Verificar se `lastmod` está sendo atualizado corretamente

### Confirmar padrão de URL de profissão
- [ ] Verificar no sitemap atual quais padrões de URL coexistem:
  - `/blog/curriculo-para-[cargo]` (padrão a manter)
  - `/blog/curriculo-[cargo]` (sem "para", ex.: cuidador de idosos)
- [ ] Confirmar que o padrão oficial é `/blog/curriculo-para-[cargo]`
- [ ] Listar exceções existentes (ex.: `/blog/curriculo-cuidador-de-idosos`)
- [ ] Decidir: revisar exceções na URL atual OU criar redirect 301

### Separar sitemaps por tipo
Criar sitemaps específicos:
- [ ] `sitemap-blog.xml` — guias evergreen de `/blog` (profissões, ATS, direitos, maturidade)
- [ ] `sitemap-noticias.xml` — notícias datadas de `/noticias` (já existe como `news-sitemap.xml`?)
- [ ] `sitemap-indicadores.xml` — páginas de `/indicadores`
- [ ] `sitemap-ferramentas.xml` — páginas de `/ferramentas`
- [ ] `sitemap-institucional.xml` — páginas de `/quem-somos`, `/ajuda`, `/termos`, etc.
- [ ] Atualizar `sitemap.xml` principal como índice dos sitemaps acima

### Validar no Search Console
- [ ] Enviar novos sitemaps ao Google Search Console
- [ ] Confirmar que todos foram descobertos e estão sendo processados
- [ ] Monitorar cobertura de cada sitemap separadamente

## Critério de pronto
✅ Sitemaps separados por tipo criados e enviados ao Search Console  
✅ Padrão de URL de profissão documentado e confirmado  
✅ Decisão sobre URLs fora do padrão registrada (revisar ou redirecionar)  
✅ `lastmod` honesto em todos os sitemaps

## Fora do escopo
❌ Criar redirects 301 agora (apenas documentar decisão)  
❌ Mudar URLs de páginas existentes sem planejamento  
❌ Submeter sitemaps a outros buscadores além do Google (opcional)

## Dependências
Nenhuma — pode ser executada em paralelo com outras issues da Semana 1

## Referências
- Documento: Mês 1, página 4 (Auditoria técnica inicial - parte 2)
- Item: "Sitemap mistura evergreen e notícia datada" (status: Atenção)
- Item: "Padrão de URL de profissão" (status: Atenção)
- Correção aplicada, página 2: "URLs erradas de cuidador e de atendente"
