# Guia Operacional: Indexação e Submissão no Brave Search

Este guia estabelece o procedimento operacional padrão para indexação, submissão de URLs e monitoramento de tráfego orgânico no **Brave Search** para o portal **Applin Carreiras** (`https://applin.com.br`).

---

## 1. Por que o Brave Search é Estratégico para o Applin (2026)?

1. **Índice Web 100% Independente:** Ao contrário de DuckDuckGo, Yahoo e Ecosia (que dependem e espelham os dados do Bing/Google), o Brave construiu e mantém seu próprio índice web global e seu próprio crawler ativo (**`Bravebot`**).
2. **Motor de IA Generativa (AEO / GEO):** A **Anthropic (Claude)**, assistentes autônomos e diversas ferramentas de IA utilizam a **Brave Search API** como fonte primária para busca em tempo real na web. Estar indexado no Brave garante que o Applin seja citado quando usuários perguntam ao Claude ou agentes inteligentes sobre modelos de currículo, cálculo trabalhista, perfis no LinkedIn e formatação para sistemas ATS no Brasil.
3. **Submissão Direta sem Barreiras:** O Brave não impõe cadastro corporativo burocrático, verificação por DNS ou upload de arquivos HTML; opera com um portal oficial de submissão direta pública com desafio antispam.

---

## 2. Governança de Rastreamento (Robots.txt)

O arquivo `src/app/robots.ts` declara explicitamente permissão irrestrita ao crawler do Brave:

- **User-Agent:** `Bravebot`
- **Allow:** `/`
- **Disallow:** `["/api/", "/checkout/", "/v1/", "/drafts/"]`
- **Sitemap Indicado:** `https://applin.com.br/sitemap.xml`

Essa regra garante que qualquer camada de WAF/CDN (como Cloudflare) ou regras de proxy reconheçam o `Bravebot` como bot de busca institucional prioritário.

---

## 3. Roteiro de Submissão Direta

O Brave disponibiliza a submissão no endpoint público:
👉 **URL Oficial:** `https://search.brave.com/submit-url`

### Passo 1: Submissão do Sitemap Central
Submeta primeiro a URL raiz do sitemap do Applin:
- `https://applin.com.br/sitemap.xml`

### Passo 2: Submissão das URLs Âncora e Hubs Principais
Submeta a página inicial e os hubs de navegação editorial:
- `https://applin.com.br`
- `https://applin.com.br/blog`

### Passo 3: Submissão dos Artigos Campeões de Busca (Alta Tração)
Para acelerar a descoberta pelo `Bravebot`, submeta o primeiro lote dos artigos de maior relevância prática e autoridade:

1. **Foto no Currículo:**
   `https://applin.com.br/blog/foto-no-curriculo-e-obrigatorio`
2. **Currículo para Auxiliar de Limpeza:**
   `https://applin.com.br/blog/curriculo-para-auxiliar-de-limpeza`
3. **Currículo para Porteiro:**
   `https://applin.com.br/blog/curriculo-para-porteiro`
4. **Currículo para Cuidador de Idosos:**
   `https://applin.com.br/blog/curriculo-cuidador-de-idosos`
5. **Currículo para Recepcionista:**
   `https://applin.com.br/blog/curriculo-para-recepcionista`
6. **Currículo para Mecânico / Manutenção:**
   `https://applin.com.br/blog/curriculo-mecanico-tecnico-manutencao`
7. **Currículo para Logística e Estoque:**
   `https://applin.com.br/blog/curriculo-auxiliar-logistica-estoque`
8. **Como Preencher Perfil na Gupy:**
   `https://applin.com.br/blog/como-preencher-perfil-na-gupy-para-passar-nos-testes`
9. **Currículo por WhatsApp:**
   `https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp`
10. **Resultados no Currículo sem Números:**
    `https://applin.com.br/blog/resultados-no-curriculo-sem-numeros`
11. **Currículo no Canva e ATS:**
    `https://applin.com.br/blog/alternativa-ao-canva-para-curriculo-ats`
12. **Cálculo de Rescisão Trabalhista CLT:**
    `https://applin.com.br/blog/guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt`
13. **Perfil no LinkedIn para Recrutadores:**
    `https://applin.com.br/blog/como-usar-o-linkedin-para-ser-encontrado-por-recrutadores-e-headhunters`
14. **Palavras-Chave no Currículo:**
    `https://applin.com.br/blog/como-escolher-palavras-chave-da-vaga`

---

## 4. Auditoria e Validação de Indexação

Após a submissão, a descoberta e indexação pelo `Bravebot` leva de 24 horas a alguns dias:

1. **Verificação no Buscador:**
   Pesquise no Brave Search:
   ```text
   site:applin.com.br
   ```
   Ou por termos específicos:
   ```text
   site:applin.com.br "currículo para auxiliar de limpeza"
   site:applin.com.br "foto no curriculo"
   ```

2. **Monitoramento no Google Analytics 4 (GA4):**
   - Acesse **Relatórios > Aquisição > Aquisição de tráfego**.
   - Defina a dimensão primária como **Origem / Mídia da sessão**.
   - Filtre por `brave` ou `search.brave.com / referral`.
   - Crie um segmento ou público de busca alternativa para rastrear conversões e tempo de leitura.

3. **Monitoramento no Microsoft Clarity:**
   - Acesse o painel do Clarity do Applin.
   - Aplique o filtro **Referrer URL** contendo `search.brave.com`.
   - Analise os mapas de calor e gravações de sessão de usuários vindos do Brave Browser para validar a ergonomia e tempo de permanência na página.
