# Semana 1 — Validar linkagem das 6 páginas-mãe de cluster

## Tipo
Arquitetura de conteúdo

## Semana
1

## Prioridade
🟡 Alta — os pilotos precisam linkar para as páginas-mãe

## Descrição
As **6 páginas-mãe de cluster** são criadas/adaptadas na Issue #19. Esta issue valida que:
- As páginas-mãe estão prontas e acessíveis
- Os 8 pilotos do Mês 1 estão listados na página-mãe correta
- A linkagem bidirecional (mãe ↔ filhas) está funcional
- O Schema CollectionPage ou ItemList está implementado

## Objetivo
Garantir que os pilotos tenham onde linkar e que a navegação por cluster esteja funcional antes de publicá-los.

## Tarefas

### Validar que as 6 páginas-mãe existem

- [ ] Confirmar URLs das 6 páginas-mãe (criadas/adaptadas na Issue #19):
  1. Profissões (ex.: `/guias-por-profissao`)
  2. ATS / Gupy (ex.: `/guias-ats-gupy`)
  3. WhatsApp e entrevista (ex.: `/mensagens-e-entrevistas`)
  4. Salário / CBO / CAGED (ex.: `/salarios-por-profissao`)
  5. Maturidade 45+ (ex.: `/carreira-45-mais`)
  6. Direitos, CLT e MEI (ex.: `/direitos-trabalhistas`)

- [ ] Acessar cada URL e verificar:
  - Página carrega sem erro 404
  - Título H1 com keyword do cluster
  - Parágrafo de intro presente
  - Seção de lista de guias implementada

### Validar linkagem dos 8 pilotos

- [ ] Para cada piloto (#07-#14), verificar que:
  - Aparece listado na página-mãe correta
  - Tem link "← Voltar para [Cluster]" funcionando
  - Breadcrumb correto: Home > Cluster > Profissão
  - Está na categoria/cluster correto

- [ ] Listar pilotos esperados na página-mãe de Profissões:
  1. Porteiro (#07)
  2. Vigilante (#08)
  3. Cuidador de idosos (#09)
  4. Diarista/Faxineira (#10)
  5. Motorista (#11)
  6. Auxiliar de limpeza (#12)
  7. Cozinheira (#13)
  8. Atendente/Recepcionista (#14)

### Validar Schema estruturado

- [ ] Testar Schema CollectionPage ou ItemList em cada página-mãe:
  - Usar [Teste de Resultados Ricos](https://search.google.com/test/rich-results)
  - Verificar que a lista de itens está marcada
  - Verificar que cada item tem `name` e `url`
  - Zero erros críticos

### Validar navegação manual

- [ ] Percorrer caminho completo de navegação:
  1. Home → Página-mãe → Piloto
  2. Piloto → Página-mãe → Home
  3. Piloto → Profissão vizinha (via linkagem interna)

- [ ] Confirmar que breadcrumb é clicável em todos os níveis

## Critério de pronto
✅ 6 páginas-mãe acessíveis e com estrutura implementada  
✅ 8 pilotos listados corretamente na página-mãe de Profissões  
✅ Linkagem bidirecional (mãe ↔ filhas) testada e funcional  
✅ Schema CollectionPage/ItemList validado sem erros críticos  
✅ Breadcrumb clicável em todos os níveis  
✅ Navegação manual percorrida com sucesso

## Fora do escopo
❌ Criar as páginas-mãe (isso é feito na Issue #19)  
❌ Design visual ou refinamento de UX (apenas validar funcionalidade)  
❌ Listar todas as 138 páginas filhas (apenas os 8 pilotos do Mês 1)

## Dependências
- Issue #19 (criar/adaptar as 6 páginas-mãe) deve estar concluída antes desta validação

## Referências
- Documento: Mês 1, página 4 (Auditoria técnica inicial - parte 2: "Páginas-mãe de cluster")
- Documento: Mês 1, página 5 (Calendário - Semana 1: "template e padrao de URL aprovados")
- Plano de 6 meses, página 5 (Arquitetura: 6 clusters, 138 páginas)
- Documento: Mês 2, página 2 (Backlog: "Criar as 6 páginas-mãe de cluster e refazer a linkagem interna de todo o blog para elas")

**Nota**: O PDF do Mês 2 (página 7, linha "Mês 2 - Ligar a máquina de profissões") menciona "Criar as 6 páginas-mãe de cluster" como entrega do Mês 2, mas a auditoria do Mês 1 (página 4) já sinaliza que "o site tem páginas de tema mas não as 6 páginas-mãe". Para evitar que os 8 pilotos fiquem órfãos, esta issue antecipa a estrutura básica na Semana 1, deixando o refinamento para o Mês 2.
