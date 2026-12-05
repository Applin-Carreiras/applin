# Plano de SEO — Mês 1: Briefings e Auditoria Técnica

**Status**: Pronto para execução  
**Período**: Mês 1 de 6  
**Entregas**: 7 revisões + 1 criação + 15 otimizações + auditoria técnica

## 🎯 Objetivo do Mês 1

Medir a linha de partida real, corrigir o que bloqueia indexação e ranqueamento, e validar o template de página de profissão com 8 pilotos antes de escalar para 60 páginas nos Meses 2 e 3.

## 📊 Números do Plano

- **Meta anual**: 100 mil sessões orgânicas/ano (8.333/mês)
- **Meta Mês 6**: 21.400 sessões/mês
- **Mês 4**: Cruza a meta mensal (9.400 sessões)
- **Total de páginas em 6 meses**: 138 (60 profissões + 78 de clusters)

## 🗂️ Estrutura de Issues

Todas as issues estão em [`/docs/issues/mes-1/`](./issues/mes-1/):

- **6 issues** da Semana 1 (medição e destravamento) — BLOQUEANTES
- **4 issues** da Semana 2 (pilotos 1-4)
- **4 issues** da Semana 3 (pilotos 5-8)
- **4 issues** da Semana 4 (otimização e fechamento)

**Total: 18 issues**

## 🚦 Ordem Obrigatória

```
Semana 1 (Issues #01-#06)
    ↓ BLOQUEIA
Semana 2 (Issues #07-#10) + Semana 3 (Issues #11-#14)
    ↓ ALIMENTA
Semana 4 (Issues #15-#18)
    ↓ ENTREGA
Relatório Mês 1 → Início Mês 2
```

## ⚠️ Alertas Críticos

### 1. Linha de partida real (Issue #01)
A base de **cerca de 900 sessões/mês** do plano de 6 meses é uma **estimativa externa, NÃO o tráfego real** do site. A Issue #01 registra a linha de partida verdadeira antes de qualquer piloto ser publicado.

### 2. Contagem correta: 7 revisões e 1 criação
Não criar URL nova para quem já está no ar. São **7 revisões** (na URL existente) e **só 1 criação** (cozinheira):

| Piloto | Tipo | URL | Semana |
|---|---|---|---|
| Porteiro | Revisão | `/blog/curriculo-para-porteiro` | 2 |
| Vigilante | Revisão | `/blog/curriculo-para-vigilante` | 2 |
| Cuidador de idosos | Revisão | `/blog/curriculo-cuidador-de-idosos` | 2 |
| Diarista e faxineira | Revisão | `/blog/curriculo-para-diarista-e-faxineira` | 2 |
| Motorista | Revisão | `/blog/curriculo-para-motorista` | 3 |
| Auxiliar de limpeza | Revisão | `/blog/curriculo-para-auxiliar-de-limpeza` | 3 |
| **Cozinheira** | **Criação** | `/blog/curriculo-para-cozinheira` | 3 |
| Atendente/Recepcionista | Revisão | `/blog/curriculo-para-recepcionista` | 3 |

### 3. Salário do porteiro
**Nunca use R$ 1.817** — esse valor era um recorte setorial errado da saúde. O correto é **R$ 2.027** (média nacional, salario.com.br, Novo CAGED, 03/12/2026).

### 4. Lista das 15 páginas
A lista **NÃO está no PDF e não pode ser chutada**. A Issue #06 gera a lista pelo método de 5 passos usando dados reais do Search Console. Inventá-la seria repetir o erro da estimativa de tráfego.

## 📋 Template de Página de Profissão (8 blocos)

Todos os pilotos seguem esta estrutura:

1. **Resposta direta** (3 linhas) — featured snippet
2. **Exemplo completo** — nome, cidade, resumo, experiências
3. **Passo a passo** — com trecho fraco × corrigido
4. **Dados da profissão** — CBO, salário com fonte e data, certificações
5. **Palavras-chave ATS** — termos que Gupy/Kenoby procuram
6. **Erros que reprovam** — 3 específicos da profissão
7. **FAQ** — 4-6 perguntas com schema FAQPage
8. **CTA único** — ferramenta + links para profissões vizinhas

## 🎓 Papéis no Mês 1

- **Genildo**: Aprova linha de partida, padrão de URL, template e os 8 pilotos antes de publicar
- **Editor(a)**: Revisão humana, checagem de CBO, salário e norma — nenhum dado salarial sai sem fonte e data
- **Redator(a) / IA assistida**: Rascunhos dentro do template, exemplos com Fórmula da Experiência Real e FAQs
- **Dev / técnico SEO**: Sitemaps por tipo, schema, PageSpeed e eventos de conversão no GA4
- **Muse**: Briefings, rascunhos, auditorias, leitura semanal dos KPIs e cobrança do checklist

## ✅ Checklist de Fechamento

No fim da Semana 4, o Mês 1 está completo quando:

- [ ] Linha de partida real registrada e curva de 6 meses recalculada
- [ ] Correções técnicas da Semana 1 concluídas ou com prazo e responsável
- [ ] 8 pilotos publicados/revisados, indexados e na planilha de controle
- [ ] 15 páginas reescritas publicadas com data de atualização visível
- [ ] Páginas-mãe de cluster adaptadas e linkando para todos os pilotos
- [ ] **Relatório do Mês 1 (1 página) entregue e backlog do Mês 2 priorizado**

## 📚 Documentos de Referência

1. **[Issues do Mês 1](./issues/mes-1/README.md)** — 18 issues detalhadas
2. **Mês 1 Applin - Briefings e Auditoria.pdf** — 17 páginas, versão corrigida
3. **Plano SEO Applin - 6 meses.pdf** — 12 páginas, visão completa
4. **resumo-agente-mes-1-applin.md** — fonte da verdade para criação das issues

## 🚀 Próximos Passos

1. **Executar Issue #01** (Validar Search Console e GA4) — BLOQUEANTE
2. Executar Issues #02 a #06 em paralelo (Semana 1)
3. Aguardar aprovação da Semana 1 antes de publicar qualquer piloto
4. Executar pilotos na ordem (Semanas 2 e 3)
5. Fechar com otimizações e relatório (Semana 4)

---

**Regra de ouro**: Piloto que não passa no checklist não publica "para ajustar depois". O template só escala para 60 páginas se os 8 primeiros sairem iguais no padrão e diferentes no dado local de cada profissão.

**Portão de entrada para o Mês 2**: Relatório do Mês 1 entregue com linha de partida real do Search Console e do GA4 registrada.
