# Manual de Identidade Visual & Brand Guidelines — Applin Carreiras 2.0

> **Versão:** 2.2.0 (Master Release Consolidado)  
> **Status:** Aprovado e Registrado para Governança Editorial  
> **Arquitetura:** Pure Vector (Bézier Matemático), Zero Font Dependency, Zero Artifacts  

---

## 1. Visão Estratégica & Racional de Design

A identidade visual **Applin Carreiras** marca a consolidação definitiva do Applin como um grande portal editorial de autoridade nacional em empregabilidade, direitos trabalhistas, formação técnica e mercado de trabalho 45+.

A antiga estética amarela de SaaS genérico foi descontinuada. O novo posicionamento visual é:
👉 **Uma revista editorial contemporânea, acolhedora, prática e confiável sobre o mundo do trabalho brasileiro.**

Nem startup de software com visual frio e abstrato, nem jornal de economia excessivamente formal ou hermético. A autoridade visual do Applin decorre da clareza, da tipografia clássica, da organização e da utilidade imediata da informação para o trabalhador.

---

## 2. A Tríade Oficial de Logos

A identidade opera estritamente com **três variações oficiais**, cada uma com destinação funcional definida:

| Versão | Composição | Onde Usar | Onde NÃO Usar |
| :--- | :--- | :--- | :--- |
| **1. Logo Completo (Master)** | `applin` + `CARREIRAS` + `■` (em bloco) | Rodapé, capas de guias, materiais institucionais, telas desktop | Telas pequenas onde letras menores percam nitidez |
| **2. Logo Compacto (Header)** | `applin` + `■` (ou lockup calibrado) | Cabeçalho fixo (*sticky header*), barras de navegação reduzidas | Documentos solenes que exijam o nome por extenso |
| **3. Símbolo (Mark)** | **`a ■`** | Favicon do navegador, ícone PWA de celular, avatares sociais | Cabeçalho principal da publicação |

*Nota:* Todas as versões horizontais compridas (nomes lado a lado) foram permanentemente removidas do acervo oficial para preservar o equilíbrio e a força da assinatura visual.

---

## 3. Paleta Oficial de Cores (Design Tokens)

| Token | Nome | HEX | RGB | CMYK | Uso Principal |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--color-editorial-navy` | Azul Marinho Editorial | `#0A2540` | `10, 37, 64` | `98, 76, 44, 48` | Tipografia principal, cabeçalhos, fundo de badges |
| `--color-editorial-red` | Vermelho Carmim Editorial | `#BA2221` | `186, 34, 33` | `17, 98, 98, 9` | Quadrado de assinatura, destaques de categoria |
| `--color-paper-white` | Branco Papel | `#FFFFFF` | `255, 255, 255` | `0, 0, 0, 0` | Fundo principal, tipografia em modo dark |
| `--color-dark-canvas` | Deep Navy Canvas | `#061526` | `6, 21, 38` | `100, 80, 50, 70` | Fundo em modo escuro de alto contraste |
| `--color-slate-subtext` | Cinza Neutro Editorial | `#475569` | `71, 85, 105` | `68, 50, 37, 14` | Subtítulos e metadados secundários |

> [!NOTE]
> **Acessibilidade WCAG 2.2 AAA:** O contraste do Azul Marinho (`#0A2540`) sobre o fundo Branco (`#FFFFFF`) é de **13.8:1** (superando amplamente o requisito mínimo de 7:1 para nível AAA). O contraste do Vermelho Carmim (`#BA2221`) sobre o Branco é de **5.4:1** (conforme exigido para elementos gráficos e tipografia bold).

---

## 4. Sistema Tipográfico Oficial: `Source Serif 4` + `Source Sans 3`

Para superar a estética fria de SaaS da fonte anterior (`Geist`), adota-se a renomada dupla da Adobe (Google Fonts):

* **Títulos, Manchetes e Destaques (`--font-heading`):** **`Source Serif 4`**  
  Tipografia serifada de imprensa, sóbria, elegante e acolhedora. Confere gravidade editorial aos títulos e matérias sem criar distância em relação ao público 45+.
* **Corpo do Texto, Interface e Navegação (`--font-sans`):** **`Source Sans 3`**  
  Desenho humanista aberto, proporções relaxantes e legibilidade máxima para leitura contínua de guias e modelos de mensagens no celular.

---

## 5. Diretrizes de Header, Footer & Artigos

### Header Editorial: "O visitante é um leitor, não um usuário de software"
- **Navegação simplificada:** `Início`, `Guias`, `Temas` (rótulos de publicação de conteúdo).
- **Artigos Salvos:** Representado por um ícone discreto de marcador (bookmark), e não como botão central do menu.
- **Login / Conta:** Discreto e elegante (`Entrar ou Cadastrar`), acionando o sistema passwordless sem dar a impressão de que o site exige cadastro obrigatório para leitura.

### Footer Institucional Transparente & E-E-A-T
- Fundo Azul Marinho Editorial (`#0A2540`) com logo negativo em branco e ponto vermelho.
- 4 blocos de links: **Manifesto da Marca**, **Editorial**, **Redação & Suporte** (com e-mail institucional `redacao@applin.com.br`) e **Transparência** (Termos, Privacidade e Diretrizes de IA).
- Declaração explícita sobre uso ético de IA com rigorosa apuração humana.
- Botão flutuante unicamente como "Voltar ao topo" (zero botões comerciais de WhatsApp).

### Anatomia Editorial dos Artigos
- **Kicker / Chapéu Temático:** Caixa alta no topo do artigo (ex: `DIREITOS TRABALHISTAS & CLT`).
- **Título Serifado com Hierarquia Visual:** `Source Serif 4` em tamanho generoso.
- **Boxes de Orientação Prática:** Destaques com borda lateral Azul Marinho `#0A2540` e acento Vermelho Carmim `#BA2221`.
- **Largura de Leitura Confortável:** 680 a 720px para garantir ergonomia visual em leitura profunda.

---

## 6. Estrutura do Pacote de Arquivos Oficial

```text
brand-kit-applin-carreiras/
├── BRAND_GUIDELINES.md                  # Este manual técnico oficial
├── applin-carreiras-brand-kit.zip       # Pacote ZIP completo consolidado
├── svg/                                 # Vetores puros matemáticos (Bézier puro)
│   ├── applin-carreiras-primary-stacked.svg  # Logo principal (em cima e em baixo)
│   ├── applin-carreiras-dark-stacked.svg     # Logo modo escuro
│   ├── applin-carreiras-monochrome-black.svg # Versão 100% preta
│   ├── applin-carreiras-monochrome-white.svg # Versão 100% branca
│   ├── applin-icon-primary.svg               # Ícone 'a ■' Navy
│   ├── applin-icon-dark.svg                  # Ícone 'a ■' White
│   ├── applin-icon-badge-navy.svg            # Squircle Navy
│   ├── applin-icon-badge-white.svg           # Squircle White
│   └── og-editorial-masthead.svg             # Card de cabeçalho editorial
├── png/                                 # Bitmaps renderizados em ultra-resolução
│   ├── logo-primary-stacked-4096px.png  # Master para impressos e outdoors 4K
│   ├── logo-primary-stacked-2048px.png  # Telas Retina 2K
│   ├── logo-primary-stacked-1024px.png  # Web padrão
│   ├── logo-primary-stacked-512px.png   # Layouts compactos
│   ├── logo-dark-stacked-4096px.png     # Dark mode 4K
│   ├── logo-dark-stacked-2048px.png     # Dark mode 2K
│   ├── logo-dark-stacked-1024px.png     # Dark mode padrão
│   ├── avatar-social-navy-1080x1080.png # Perfil YouTube / LinkedIn / Instagram
│   ├── avatar-social-navy-800x800.png
│   ├── avatar-social-white-1080x1080.png
│   ├── avatar-social-white-800x800.png
│   └── og-editorial-masthead-1200x630.png # Card OpenGraph redes sociais
├── favicons/                            # Pacote completo de ícones web & PWA
│   ├── favicon.ico                      # Multi-res (16x16, 32x32, 48x48)
│   ├── apple-touch-icon-180x180.png     # iOS Safari
│   ├── favicon-512x512.png              # Android PWA Splash
│   ├── favicon-192x192.png              # Android PWA Home Screen
│   ├── favicon-128x128.png              # Chrome Web Store
│   ├── favicon-64x64.png                # Windows Tiles
│   ├── favicon-48x48.png
│   ├── favicon-32x32.png                # Desktop Tabs
│   └── favicon-16x16.png                # Classic Browser Favicon
├── layout-editorial-blueprint/          # Especificações de Header, Hero e Rodapé
│   ├── EDITORIAL_LAYOUT_BLUEPRINT.md    # Blueprint técnico e código React/Tailwind
│   ├── header-hero-concept.jpg          # Mockup de referência Header & Hero
│   └── footer-concept.jpg               # Mockup de referência Footer Institucional
└── react/                               # Código TypeScript/React pronto para Next.js
    └── ApplinCarreirasLogo.tsx          # Componente React autossuficiente
```
