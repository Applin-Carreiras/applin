# Plano e Execução de Fusão Editorial — Par 2: ATS / Canva

**Data:** 18 de novembro de 2026  
**Artigo Principal (Mantido):** `https://applin.com.br/blog/alternativa-ao-canva-para-curriculo-ats` (Matéria #7)  
**Artigo Secundário (Eliminado):** `https://applin.com.br/blog/curriculo-ats-o-que-e` (Matéria #8)  
**Redirecionamento 301 Configurado:**  
- `/blog/curriculo-ats-o-que-e` → `/blog/alternativa-ao-canva-para-curriculo-ats` (HTTP 301)  
- Redirecionamentos correlatos atualizados para evitar chains:
  - `/blog/como-formatar-curriculo-para-leitura-de-robo-ats` → `/blog/alternativa-ao-canva-para-curriculo-ats` (HTTP 301)  
  - `/topico/ats-fundamentos` → `/blog/alternativa-ao-canva-para-curriculo-ats` (HTTP 301)  
  - `/en/blog/what-is-an-ats-resume` → `/blog/alternativa-ao-canva-para-curriculo-ats` (HTTP 301)  
  - `/es/blog/que-es-un-curriculum-ats` → `/blog/alternativa-ao-canva-para-curriculo-ats` (HTTP 301)

---

## 1. Diagnóstico e Racional de SEO
- **Volume Agregado:** A matéria secundária #8 acumulava 110 impressões com 0% de CTR (posição média 40.2), sofrendo de posição degradada, enquanto a matéria #7 ranqueava na 1ª página (posição 6.3) com intenção direta de busca ("currículo no canva").
- **Canibalização:** Forte divisão de intenção entre "o que é ATS" e "por que o Canva reprova no ATS".
- **Objetivo da Fusão:** Criar o guia definitivo sobre formatação técnica de currículo contra reprovações automatizadas.

---

## 2. Conteúdo Único Migrado
Foram migrados para a matéria principal #7 os seguintes blocos estratégicos:
1. **O Teste do Bloco de Notas para ATS (Validação Rápida em 3 Etapas):**
   - Tutorial passo a passo para o candidato copiar e colar o texto no Notepad e verificar se os blocos textuais quebram ou sobrepõem.
2. **Tabela Comparativa Word (.docx) vs PDF Limpo:**
   - Compatibilidade de leitura por robôs de recrutamento antigos vs novos.
   - Preservação visual exata e riscos de desconfiguração de layout.
3. **Tags Atualizadas no DynamoDB:**
   - Adicionadas: `'word ou pdf'`, `'formatação ats'`, `'teste bloco de notas'`.

---

## 3. Backup e Rastreabilidade
- **Arquivo de Backup:** `backups/curriculo-ats-o-que-e-2026-11-18.html`
- **Total de Blocos no Principal:** 37 blocos AST estruturados salvos no DynamoDB.
- **Status do Secundário:** Atualizado para `archived` no DynamoDB.
