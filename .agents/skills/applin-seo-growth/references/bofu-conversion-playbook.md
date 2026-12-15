# Playbook BOFU 2.0 & Intenção de Decisão via GSC — Applin

Este guia documenta o padrão proprietário do **Applin** para mineração, priorização analítica e otimização de conteúdo de **Fundo de Funil (BOFU — Bottom of Funnel)** e intenção comparativa utilizando telemetria direta do **Google Search Console (GSC)**.

---

## 1. Fundamentos & Princípios do BOFU 2.0 no Applin

O tráfego de fundo de funil representa usuários em momento de **decisão e comparação**:
- O usuário já sabe qual é a sua dor básica; ele não busca uma enciclopédia geral (*"o que é currículo"* — ToFu).
- Ele busca resolver um dilema de escolha prático: *"qual melhor IA para currículo"*, *"ChatGPT vs Claude"*, *"alternativa ao Canva para passar na Gupy"*, *"quanto custa revisão profissional"*.

### 1.1 Correções Conceituais Rigorosas
1. **Tabelas e Experiência do Usuário (Não Garantia de Rich Snippets):** A inserção de tabelas comparativas serve prioritariamente para **reduzir a carga cognitiva do leitor**, acelerar a resposta e entregar alta clareza de decisão. Embora o Google possa usar tabelas estruturadas para enriquecer snippets na SERP, **não há garantia algorítmica** de exibição direta.
2. **Resolução da Intenção vs. "Pogo-Sticking":** O foco não deve ser presumir telemetria algorítmica direta de botões de navegação, mas assegurar a **conclusão satisfatória da tarefa do usuário (Task Completion)**. Entregar a resposta no início previne que o leitor saia frustrado para procurar concorrentes.
3. **IndexNow vs. Google:** O protocolo **IndexNow** despacha notificações ativas exclusivamente para mecanismos participantes (**Bing, Yandex, Naver**). Para o **Google**, a indexação e o re-crawl dependem de **sitemap.xml atualizado, links internos consistentes, purga de cache ISR no Cloudflare Workers** e inspeção no Search Console quando necessário.

---

## 2. A Fórmula Ponderada do Score de Oportunidade (0 a 100)

Em vez de olhar apenas para termos que contêm o regex, o BOFU 2.0 utiliza um **sistema de pontuação ponderada** para ordenar as páginas do portal com maior potencial de ganho de cliques:

$$\text{Opportunity Score} = (S_{\text{imp}} \times 0.30) + (S_{\text{gap}} \times 0.30) + (S_{\text{pos}} \times 0.25) + (S_{\text{intent}} \times 0.15)$$

### Os 4 Critérios de Pontuação:

| Critério | Peso | O que Mede | Lógica de Cálculo |
| :--- | :---: | :--- | :--- |
| **Volume de Impressões** | **30%** | Demanda real existente | Normalizado em relação à página de maior volume do acervo. |
| **CTR Opportunity Gap** | **30%** | Cliques represados | Distância entre o CTR real da URL e o CTR benchmark esperado para sua posição. |
| **Posição Crítica (3 a 15)** | **25%** | Alavancagem imediata | Pico de pontuação para URLs entre a 3ª e a 12ª posição (onde pequenas melhorias no snippet geram grandes saltos de clique). |
| **Intenção BOFU** | **15%** | Clareza de decisão | Bônus máximo se a consulta contiver termos de decisão (*vs, melhor, alternativa, preço, avaliação*). |

### Curva de CTR Benchmark de Referência (Posição 1 a 20):
- **Posição 1:** 28.5% | **Posição 2:** 15.7% | **Posição 3:** 11.0% | **Posição 4:** 8.0% | **Posição 5:** 6.1%
- **Posições 6 a 10:** 4.8% decaindo até 2.0%
- **Posições 11 a 15:** 1.6% decaindo até 0.9%
- **Posições 16 a 20:** 0.8% decaindo até 0.4%

---

## 3. O Ciclo em 4 Fases do BOFU 2.0

```mermaid
flowchart LR
    F1["Fase 1: Mineração & Score<br/>(npm run seo:bofu -- --opportunities)"] --> F2["Fase 2: Diagnóstico da SERP<br/>(Concorrentes, Gaps, Snippets)"]
    F2 --> F3["Fase 3: Otimização On-Page<br/>(Title + Hero Verdict + Matriz)"]
    F3 --> F4["Fase 4: Validação Controlada<br/>(Telemetria Before/After 28d)"]
```

### Fase 1: Mineração Analítica via CLI
Executar o comando oficial no terminal:
```bash
# Mineração com priorização ponderada (top oportunidades do acervo)
npm run seo:bofu -- --opportunities

# Analisar todas as URLs do site ranqueadas por Score
npm run seo:bofu -- --opportunities --all --limit 10

# Filtrar período e mercado específico (ex: Brasil)
npm run seo:bofu -- --opportunities --days 28 --country bra
```

### Fase 2: Diagnóstico da SERP
Antes de escrever, inspecionar os concorrentes que ocupam o Top 3 para as consultas líderes da URL:
1. O que os títulos dos concorrentes prometem? (Eles trazem comparativos, anos atualizados ou rankings?).
2. O que falta nos conteúdos líderes? (Ex: falta de considerações sobre ATS brasileiros, LGPD ou adaptações para profissionais 50+).

### Fase 3: Otimização Editorial Cirúrgica
Aplicar a anatomia padronizada nos blocos do artigo:
1. **`<title>` e `seoTitle`:** Mudar de didático genérico para foco em decisão (ex: *"Qual a Melhor IA para Currículo? Comparativo 2026 e Testes ATS"*).
2. **Hero Verdict (Primeiros 100 caracteres):** Um resumo direto de 35 a 55 palavras com o veredito objetivo antes de qualquer introdução extensa.
3. **Matriz Comparativa de Decisão:** Tabela clara destacando:
   - *Opção* | *Indicação Ideal* | *Pontos Fortes* | *Limitações Reais* | *Compatibilidade ATS*.
4. **Módulo de Objeções:** Tratamento de segurança de dados (LGPD), armadilhas de modelos visuais (Canva) e custos ocultos.

### Fase 4: Validação Controlada (Before vs. After)
- Aguardar janela mínima de **14 a 28 dias** para permitir re-crawl e estabilização de dados no Search Console.
- Comparar:
  - Variação do CTR médio da URL.
  - Variação da posição média para a consulta líder.
  - Saldo líquido de cliques conquistados em períodos equivalentes.

---

## 4. Checklist de Quality Gates

- [ ] **Alinhamento com o Pivot Editorial:** Proibido reintroduzir ofertas comerciais, botões de checkout ou formulários de envio de arquivos. O Applin opera como autoridade editorial e metodológica.
- [ ] **Fontes Oficiais HTTPS:** Todas as fontes e normas regulatórias devem usar `https://` (CBO/MTE, CLT, Harvard FAS, LGPD).
- [ ] **Zero AI Clichés:** O texto não pode conter frases proibidas pelo linter (`scripts/validate-blog-articles.mjs`).
- [ ] **Snapshot de Auditoria:** Gravação no DynamoDB via `npm run blog:save` gerando histórico em `REVISION#slug`.
- [ ] **Revalidação Imediata:** Disparar `npm run seo:reindex -- --revalidate` para purgar a página no Cloudflare Workers e notificar o IndexNow.
