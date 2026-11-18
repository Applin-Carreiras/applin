# Plano e Execução de Fusão Editorial — Par 3: Motorista Profissional

**Data:** 18 de novembro de 2026  
**Artigo Principal (Mantido):** `https://applin.com.br/blog/curriculo-para-motorista` (Matéria #25)  
**Artigo Secundário (Eliminado):** `https://applin.com.br/blog/curriculo-motorista-de-caminhao` (Matéria #46)  
**Redirecionamento 301 Configurado:**  
- `/blog/curriculo-motorista-de-caminhao` → `/blog/curriculo-para-motorista` (HTTP 301)

---

## 1. Diagnóstico e Racional de SEO
- **Volume Agregado:** A matéria principal #25 acumulava **1.134 impressões** (posição média 23.84) no GSC, enquanto a matéria secundária #46 possuía **73 impressões** (posição média 17.3). Volume conjunto de **1.207 impressões**.
- **Canibalização:** Forte competição nas consultas do Google para `currículo para motorista`, `curriculo motorista de caminhao`, `cnh no curriculo`, `categoria d`, `categoria e`.
- **Objetivo da Fusão:** Consolidar toda a demanda de motoristas (veículos leves, transporte de passageiros e carga pesada) no guia mais completo do Brasil.

---

## 2. Conteúdo Único Migrado
Foram integrados ao artigo principal #25 os seguintes blocos específicos de caminhão e carga pesada:
1. **Especialização em Carga Pesada (Categorias D e E):**
   - Diretrizes para Carreta, Bitrem, Cavalo Mecânico (6x2/6x4) e caminhão Toco/Truck.
   - Inclusão correta do curso MOPP (Movimentação e Operação de Produtos Perigosos) e Cargas Indivisíveis.
   - Importância do exame toxicológico periódico com data de validade atualizada.
2. **Gerenciamento de Risco e Rastreadores:**
   - Citação prática de sistemas de telemetria e rastreamento (Autotrac, Sascar, OnixSat) e gerenciadoras de risco (Buonny, Brasil Risk).
3. **Tags Atualizadas no DynamoDB:**
   - Adicionadas: `'motorista de caminhão'`, `'cnh d e'`, `'mopp'`, `'transporte de cargas'`.

---

## 3. Backup e Rastreabilidade
- **Arquivo de Backup:** `backups/curriculo-motorista-de-caminhao-2026-11-18.html`
- **Total de Blocos no Principal:** 63 blocos AST estruturados salvos no DynamoDB.
- **Status do Secundário:** Atualizado para `archived` no DynamoDB.
