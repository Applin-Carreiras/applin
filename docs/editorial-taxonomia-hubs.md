# Decisão Estratégica de Taxonomia Editorial — Rebalanceamento de Hubs (#11)

Este documento registra a decisão editorial e arquitetural sobre a estrutura de taxonomia dos hubs do Blog Applin, atendendo à Issue #11 (Fase 2 · Estrutural, Epic #2).

---

## 1. Contexto & Diagnóstico

Originalmente, a taxonomia do portal apresentava assimetria estrutural severa:
- **`curriculo`**: 3 clusters (`ats-fundamentos`, `formatacao-legibilidade`, `palavras-chave`)
- **`mercado-de-trabalho`**: 3 clusters (`profissionais-50-plus`, `experiencia-informal-autonomo`, `retorno-mercado`)
- **`carreira`**: 1 único cluster (`carreira`)
- **`emprego`**: 1 único cluster (`plataformas-recrutamento`)
- **`profissoes`**: 1 único cluster (`profissoes-oficios`)

### Impacto Negativo Anterior
Hubs de 1 cluster funcionavam efetivamente como uma lista plana, sem entregar o modelo hub-and-spoke (`CollectionPage > ItemList`) e diluindo a autoridade tópica (E-E-A-T) de termos altamente procurados no Brasil.

---

## 2. Decisão por Hub (Expandir vs. Fundir vs. Rebaixar)

| Hub | Rota Canônica | Decisão | Justificativa Estratégica | Novos Clusters ($\ge 2$) |
|---|---|---|---|---|
| **`carreira`** | `/blog/carreira` | **EXPANDIR** | URL consolidada, volume de 11 artigos abrangendo momentos de vida profissional diferentes (início vs. transição vs. planejamento com IA). Fundir destruiria intenção de busca de alto volume. | 1. `carreira` (Planejamento e evolução)<br>2. `primeiro-emprego-estagio`<br>3. `transicao-de-carreira` |
| **`emprego`** | `/blog/emprego` | **EXPANDIR** | URL consolidada, foco em etapas transacionais de seleção. Abrange tanto triagem algorítmica/ATS quanto dinâmicas e entrevistas humanas. | 1. `plataformas-recrutamento`<br>2. `processos-seletivos` |
| **`profissoes`** | `/blog/profissoes` | **EXPANDIR** | URL consolidada com 14 artigos específicos por profissão. Separar por eixos de mercado organiza a navegação e reforça topical authority de ofícios técnicos e de atendimento. | 1. `servicos-atendimento`<br>2. `operacional-tecnico`<br>3. `profissoes-oficios` |
| **`curriculo`** | `/blog/curriculo` | **MANTER** | Já possuía 3 clusters maduros e equilibrados. | `ats-fundamentos`, `formatacao-legibilidade`, `palavras-chave` |
| **`mercado-de-trabalho`** | `/blog/mercado-de-trabalho` | **MANTER** | Já possuía 3 clusters maduros e equilibrados. | `profissionais-50-plus`, `experiencia-informal-autonomo`, `retorno-mercado` |

---

## 3. Detalhamento dos Clusters Expandidos

### A. Hub Carreira (`/blog/carreira`)
1. **`carreira` (Planejamento e evolução de carreira)**
   - *Foco:* Metas profissionais, desenvolvimento contínuo e uso de inteligência artificial na preparação de carreira.
   - *Artigos:* `curriculo-com-ia`, `como-estruturar-a-secao-de-habilidades-...`, `como-usar-inteligencia-artificial-para-treinar-entrevistas-de-emprego`, `entrevistas-video-ia-processos-seletivos`.
2. **`primeiro-emprego-estagio` (Primeiro emprego e estágio)**
   - *Foco:* Guias para quem busca a primeira inserção profissional, estágio, jovem aprendiz ou posições júnior.
   - *Artigos:* `curriculo-primeiro-emprego-sem-experiencia`, `curriculo-para-estagio-como-fazer`, `como-fazer-curriculo-para-jovem-aprendiz-sem-experiencia`, `curriculo-para-programador-junior`, `curriculo-estagio-tecnologia`.
3. **`transicao-de-carreira` (Transição e recolocação)**
   - *Foco:* Pivotagem profissional, aproveitamento de competências transferíveis e mudança de área profissional em diferentes idades.
   - *Artigos:* `curriculo-para-quem-quer-mudar-de-area-profissional`, `transicao-de-carreira-aos-40-anos-passo-a-passo`.

### B. Hub Emprego (`/blog/emprego`)
1. **`plataformas-recrutamento` (Plataformas de recrutamento e ATS)**
   - *Foco:* Otimização de candidaturas na Gupy, portais de vagas e superação de filtros de triagem algorítmica.
   - *Artigos:* `como-preencher-perfil-na-gupy-para-passar-nos-testes`, `como-passar-na-gupy-dicas-curriculo`, `guerra-algoritmos-ia-recrutamento`.
2. **`processos-seletivos` (Processos seletivos e entrevistas)**
   - *Foco:* Preparação para entrevistas, dinâmicas de seleção e fatores críticos de sucesso perante recrutadores humanos.
   - *Artigos:* `fatores-criticos-de-sucesso-fcs-o-que-sao-e-como-definir`.

### C. Hub Profissões (`/blog/profissoes`)
1. **`servicos-atendimento` (Serviços, comércio e atendimento)**
   - *Foco:* Profissões de atendimento ao público, vendas no varejo, recepção e rotinas administrativas.
   - *Artigos:* `curriculo-operador-de-caixa`, `curriculo-para-recepcionista`, `curriculo-vendedor-de-loja`, `curriculo-auxiliar-administrativo`, `curriculo-cuidador-de-idosos`.
2. **`operacional-tecnico` (Funções técnicas e operacionais)**
   - *Foco:* Ofícios técnicos e operacionais que requerem certificações, CNH ou habilidades manuais práticas.
   - *Artigos:* `curriculo-para-porteiro`, `curriculo-para-motorista`, `curriculo-para-eletricista`, `curriculo-motorista-de-caminhao`, `curriculo-mecanico-tecnico-manutencao`, `curriculo-para-servicos-gerais`, `curriculo-auxiliar-de-producao`, `curriculo-eletricista-industrial-predial`.
3. **`profissoes-oficios` (Profissões e ofícios gerais)**
   - *Foco:* Artigos gerais e metodologias transversais de contratação profissional.
   - *Artigos:* `skills-first-contratacao-habilidades`.

---

## 4. Roteamento, Redirecionamentos e Compatibilidade

- **Preservação Canônica:** Como todos os 5 hubs foram mantidos e expandidos, **nenhum redirecionamento 301 de rotas de hub foi necessário**. As rotas `/blog/curriculo`, `/blog/carreira`, `/blog/emprego`, `/blog/profissoes` e `/blog/mercado-de-trabalho` permanecem 100% ativas e canônicas.
- **Retrocompatibilidade de Dados:** `CLUSTER_TO_HUB` mapeia tanto os identificadores legados quanto os novos subclusters para seus hubs correspondentes, sem quebrar dados existentes nem requerer edição manual no registro estático gerado.
