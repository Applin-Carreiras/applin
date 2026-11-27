---
name: applin-adsense-monetization
description: Master skill e guia operacional para gestão, auditoria via Google AdSense Management API (v2), engenharia de blocos de anúncios, conformidade com políticas do Google (AdSense Policies), estabilidade de layout (CLS zero) e estratégias de alto RPM para o portal Applin (applin.com.br). Ative ao auditar receita, gerenciar blocos de anúncios, configurar novas unidades ou otimizar a monetização editorial.
---

# Applin AdSense Monetization: Gestão, API v2 & Engenharia de Anúncios

Guia definitivo e especificação canônica para governança, auditoria programática e otimização de receita via **Google AdSense** no portal **Applin Carreiras** (`https://applin.com.br`).

O modelo de negócios do Applin é fundamentado em **jornalismo e guias de alta autoridade gratuitos** monetizados através de mídia programática qualificada, sem venda de serviços, sem checkout e sem cobrança do leitor.

---

## 1. Arquitetura da API do AdSense (v2 CLI)

O Applin opera uma esteira de monitoramento via terminal conectada diretamente à **Google AdSense Management API v2**.

### 1.1 Comandos Disponíveis
```bash
npm run adsense:audit
```
* **O que faz:** Consulta o status da conta, alertas de políticas ativas, consolidado financeiro (Hoje, Ontem, Últimos 7 dias, Este mês), evolução diária, divisão por dispositivo (Mobile vs Desktop) e o inventário de blocos de anúncios.

### 1.2 Localização dos Arquivos
* `scripts/adsense-audit.mjs`: Script executável principal.
* `scripts/adsense/auth.mjs`: Gerenciador de ciclo de vida OAuth 2.0 (renovação automática via `refresh_token` e servidor de loopback local para autenticação interativa).
* `scripts/adsense/adsenseService.mjs`: Camada de serviço que encapsula chamadas para endpoints `v2/accounts`, `alerts`, `adunits` e `reports:generate`.
* `.credentials/adsense-client.json` e `.credentials/adsense-tokens.json`: Credenciais OAuth e tokens de acesso (blindados no `.gitignore`).

### 1.3 Gestão de Ciclo de Vida do Token OAuth (GCP)
> [!IMPORTANT]
> Se o aplicativo no Google Cloud Platform estiver em modo **"Em teste"** (*Testing*), o Google revoga o `refresh_token` a cada **7 dias** por segurança.
> **Solução definitiva:** No Console GCP > **Google Auth Platform** > **Público-alvo**, mude o status de "Teste" para **"Publicar aplicativo"** (*Production*). Como é uma ferramenta interna de auditoria usada pelo próprio proprietário da conta, a publicação não exige auditoria de segurança pública e o token de renovação passa a ter validade permanente.

---

## 2. Inventário Canônico de Blocos de Anúncios (Auto Ads Desativado)

> [!IMPORTANT]
> Os **Anúncios Automáticos (Auto Ads)** do AdSense estão **desativados** no portal. Toda a monetização é controlada manualmente pelos **4 blocos oficiais** abaixo em `src/components/blog/AdSenseUnit.tsx`, garantindo zero poluição visual e CLS zero.

O portal possui 4 unidades oficiais mapeadas no AdSense sob o cliente `AFC` (*AdSense For Content*):

| Bloco / Identificador | ID da Unidade | Componente | Posicionamento Editorial |
|---|---|---|---|
| `applin-artigo-topo` | `4005549296` | `AdSenseDisplay` | Abaixo da capa/índice e antes do início do texto em `BlogArticleLayout.tsx` |
| `applin-artigo-meio` | `8867546047` | `AdSenseInArticle` | Injetado automaticamente no miolo do artigo via `BlogRouteViews.tsx` &rarr; `BlogBlockRenderer.tsx` |
| `applin-multiplex-rodape` | `6049811016` | `AdSenseMultiplex` | No rodapé de `BlogArticleLayout.tsx`, após comentários e antes das ferramentas/relacionados |
| `applin-sidebar-desktop` | `3689832443` | `AdSenseSidebar` | Barra lateral fixa (*sticky*) exclusiva para telas largas (`hidden xl:block`) |

---

## 3. Diretrizes Técnicas de Engenharia (CLS Zero & WCAG 2.2 AAA)

A monetização do Applin é desenhada para **proteger rigorosamente o Core Web Vitals** e a leitura da persona madura (45+):

### 3.1 Reserva de Espaço para Anúncios (Anti-CLS)
> [!WARNING]
> Nunca permita que um banner empurre o conteúdo repentinamente para baixo enquanto o leitor está no meio de um parágrafo (*Cumulative Layout Shift*).
* Todo container de anúncio no Next.js/Tailwind deve conter altura mínima reservada:
  ```tsx
  <div className="w-full my-8 flex justify-center items-center overflow-hidden min-h-[250px] sm:min-h-[280px] bg-zinc-50 dark:bg-zinc-900/50 rounded-lg">
    {/* Script / Slot do Google AdSense */}
  </div>
  ```
* Isso garante pontuação verde no **Lighthouse e no Google Search Console (CLS < 0.1)**.

### 3.2 Respeito à Persona 45+
* **Zero Interstitials Agressivos:** Proibido ativar vinhetas em tela cheia que bloqueiem a leitura repentina no smartphone.
* **Espaçamento Respiração:** Manter margens confortáveis (`my-8` a `my-10`) entre o texto explicativo e os blocos de anúncio.
* **Contraste de Identificação:** Os blocos devem conter o rótulo sutil "Publicidade" em `text-xs text-zinc-400` para total transparência visual.

---

## 4. Governança e Políticas do Google (Anti-Bloqueio)

Para garantir saúde contínua e evitar o temido *"Ad Serving Limit"* (limite de veiculação de anúncios):

1. **Proibição de Incentivo ao Clique:** Jamais escrever textos como *"Clique no anúncio para apoiar o portal"* ou *"Ajude o Applin clicando abaixo"*.
2. **Distância de Cliques Acidentais:** Manter pelo menos `32px` de distância entre um bloco de anúncio e elementos clicáveis (botões de "Copiar Texto", menus dropdown ou downloads de PDF).
3. **Conteúdo de Pouco Valor (*Thin Content*):** Anúncios só devem ser veiculados em páginas com densidade editorial real (>800 palavras ou ferramentas interativas acompanhadas de instruções completas e FAQs).

---

## 5. Estratégia de Alto RPM & Otimização Contínua

### 5.1 O Motor Mobile (Smartphone)
Dados reais da API do AdSense comprovaram:
* **Desktop:** RPM médio de ~US$ 0,58 (baixo engajamento em cliques).
* **Mobile:** RPM de **US$ 3,30** (quase 6x maior que o Desktop e responsável por 100% dos cliques iniciais).
* **Diretriz:** Todo layout de anúncio deve ser priorizado e testado primeiro no celular (telas de 360px a 414px).

### 5.2 Clusters Temáticos de Maior CPC no Brasil
1. **Capacitação Profissional & Cursos Técnicos:** (Senac, Senai, Graduação EAD, Certificações NR) — CPC de R$ 2,50 a R$ 6,00.
2. **Cálculos Trabalhistas & Direitos CLT:** (Simuladores de Rescisão, Seguro-Desemprego, Salário Líquido) — atrai fintechs, cooperativas e bancos.
3. **Formalização & MEI:** (Abertura de empresa, contabilidade online e contas digitais PJ).

### 5.3 Marcos Financeiros da Conta
* **Marco 1 (US$ 10,00):** Limiar obrigatório do Google para desbloquear a adição dos dados bancários (PIX / Remessa Online / Banco Inter Internacional).
* **Marco 2 (US$ 100,00):** Limiar de emissão automática mensal de pagamento para a conta bancária do titular.
