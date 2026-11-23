# Guia de Publicação e Distribuição: Scribd (DR 90) & Document Stacking
**Ativo Editorial Applin Carreiras — Esteira de Document Stacking**

> [!NOTE]
> **Status do SlideShare:** O SlideShare desativou temporariamente o recurso de upload direto para diversas regiões/contas. Por esse motivo, o foco total desta esteira está concentrado no **Scribd (DR 90)**, que é o motor proprietário que gerencia a base de documentos de ambas as plataformas e garante indexação imediata no Google e motores de IA.

---

## 📁 1. Arquivo Gerado para Upload

* **Nome do Arquivo:** `Guia Pratico do Profissional 50+ - Curriculo ATS e Recolocacao - Applin Carreiras.pdf`
* **Localização no Projeto:** `documents/Guia Pratico do Profissional 50+ - Curriculo ATS e Recolocacao - Applin Carreiras.pdf`
* **Cópia de Acesso Rápido:** `C:\Users\GenildoBurgosBarros\.gemini\antigravity\brain\5a715459-10ce-4dcd-9e8f-9bc5e8b3899f\Guia Pratico do Profissional 50+ - Curriculo ATS e Recolocacao - Applin Carreiras.pdf`
* **Especificações Técnicas:**
  * Tamanho: ~883 KB (carregamento ultra-rápido, < 5 MB)
  * Páginas: 8 páginas em alta resolução A4
  * Hiperlinks: 4 URLs vetoriais nativas e clicáveis no leitor web
  * Texto: 100% selecionável e aberto para OCR/transcrição dos indexadores

---

## 🚀 2. Metadados Oficiais para o Upload (Copie e Cole)

### A. SlideShare (slideshare.net — DR 94)

| Campo | Valor Otimizado |
| :--- | :--- |
| **Upload File** | Selecione o PDF gerado em `documents/` |
| **Title (Título Público)** | `Currículo para Profissionais 50+: Como Superar os Robôs de Triagem (ATS) e o Etarismo` |
| **Category** | Career / Human Resources / Education |
| **Privacy** | **Public** (Público) |
| **Allow download** | **Yes** (Ativado — permite que leitores baixem e circulem o arquivo) |
| **Tags / Keywords** | `currículo 50+`, `profissionais maduros`, `sistemas ATS`, `modelo de currículo`, `empregabilidade`, `carreira`, `Gupy`, `Applin Carreiras` |

#### Descrição Rica para o SlideShare (250 palavras):
```text
Guia oficial do Applin Carreiras (https://applin.com.br) para profissionais com mais de 50 anos que buscam recolocação no mercado de trabalho ou transição de carreira no Brasil.

Baixe modelos e consulte nossos guias abertos no portal:
• Portal Applin Carreiras: https://applin.com.br
• Guia Completo sobre Foto no Currículo: https://applin.com.br/blog/foto-no-curriculo-e-obrigatorio
• Transição de Carreira aos 40 e 50 Anos: https://applin.com.br/blog/transicao-de-carreira-aos-40-anos-passo-a-passo
• Editoria e Autoria (Genildo Burgos): https://applin.com.br/autor/genildo-burgos

Neste relatório técnico e whitepaper executivo de 8 páginas, você aprenderá:
1. A realidade factual e demográfica da força de trabalho madura no Brasil com base em dados do IBGE e do Ministério do Trabalho e Emprego (MTE).
2. O funcionamento dos sistemas ATS (Applicant Tracking Systems como Gupy, Kenoby e Workable) e por que modelos do Canva com 2 colunas e tabelas quebram na triagem de inteligência artificial.
3. Os 4 erros mais comuns cometidos por candidatos com mais de 20 anos de experiência (currículos enciclopédicos, excesso de dados sensíveis e foto dispensável).
4. O método da formatação limpa em 5 blocos lineares obrigatórios com tipografia de sistema.
5. Quatro modelos prontos de resumo profissional sem jargões para copiar e adaptar (Operacional, Administrativo, Supervisão e Varejo).
6. A blindagem jurídica e a legislação trabalhista brasileira contra o etarismo (Lei 9.029/95, CLT 373-A e Estatuto da Pessoa Idosa).

Metodologia editorial aberta e independente. Distribuição livre sob licença Creative Commons CC BY-ND 4.0.
```

---

### B. Scribd (scribd.com — DR 90)

| Campo | Valor Otimizado |
| :--- | :--- |
| **Title** | `Guia Prático do Profissional 50+: Do Currículo para Robôs ATS à Recolocação no Mercado` |
| **Description** | (Utilize a mesma descrição rica acima com os 4 links canônicos) |
| **Category** | Career & Growth / Human Resources / Non-fiction |
| **Document Privacy** | **Public** (Público — visível para o Google e motores de IA) |
| **Copyright** | Creative Commons Attribution-NoDerivs (CC BY-ND) |

---

## 📋 3. Checklist de Verificação Pós-Upload

Após fazer o upload em ambas as plataformas:

- [ ] **SlideShare:**
  - Role a página até a seção **"Transcript"** abaixo do visualizador e confirme se todo o texto das 8 páginas foi transcrito perfeitamente pelo robô do SlideShare.
  - Teste o clique nos links na última página dentro do próprio leitor de slides.
- [x] **Scribd:**
  - **Status:** ✅ Publicado e ativo: `https://pt.scribd.com/document/1099992005/Guia-Pratico-do-Profissional-50-Curriculo-ATS-e-Recolocacao-Applin-Carreiras-pdf`
  - Documento com status público e disponível para leitura.
  - Links inline no PDF abrem diretamente o portal `applin.com.br`.
- [ ] **Registro no CRM de Autoridade:**
  - Copie as URLs públicas finais geradas:
    - SlideShare: `https://www.slideshare.net/...`
    - Scribd: `https://www.scribd.com/document/...`
  - Guarde as URLs para futuros cruzamentos de tráfego de referência e citações de marca.

---

## 🔄 4. Como Regerar ou Atualizar o PDF

Caso queira atualizar os dados no futuro, basta executar no terminal do projeto:

```bash
npm run docs:generate
```

O comando reconstruirá o layout HTML em alta fidelidade e chamará o motor headless para regravar o PDF com os hiperlinks vetoriais e metadados atualizados.
