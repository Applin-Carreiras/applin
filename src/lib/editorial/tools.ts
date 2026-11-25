export type ToolCategory =
  | "comunicacao-whatsapp"
  | "curriculo-ats"
  | "direitos-trabalhistas"
  | "carreira-planejamento";

export type ToolHostingMode = "native" | "external_proxy";

export interface ToolCategoryInfo {
  readonly id: ToolCategory;
  readonly label: string;
  readonly description: string;
}

export const TOOL_CATEGORIES: readonly ToolCategoryInfo[] = [
  {
    id: "comunicacao-whatsapp",
    label: "Comunicação & WhatsApp",
    description: "Mensagens formais e modelos para envio de currículo e contato com recrutadores.",
  },
  {
    id: "curriculo-ats",
    label: "Currículo & Modelos",
    description: "Estruturação de objetivos e formatação otimizada para sistemas ATS.",
  },
  {
    id: "direitos-trabalhistas",
    label: "Direitos & Cálculos",
    description: "Simuladores de verbas rescisórias e cálculos de direitos trabalhistas conforme a CLT.",
  },
  {
    id: "carreira-planejamento",
    label: "Carreira & Planejamento",
    description: "Guias práticos e ferramentas de apoio à transição de carreira e capacitação.",
  },
];

export interface EditorialTool {
  readonly slug: string;
  readonly name: string;
  readonly seoTitle: string;
  readonly shortDescription: string;
  readonly fullDescription: string;
  readonly category: ToolCategory;
  readonly categoryLabel: string;
  readonly targetArticleSlug?: string;
  readonly status: "active" | "coming_soon";
  readonly hostingMode: ToolHostingMode;
  readonly externalUrl?: string;
  readonly features: readonly string[];
  readonly iconName: string;
}

export const EDITORIAL_TOOLS: readonly EditorialTool[] = [
  {
    slug: "gerador-mensagem-whatsapp",
    name: "Gerador de Mensagem de WhatsApp para Vagas",
    seoTitle: "Gerador de Mensagem para WhatsApp de Emprego Grátis | Applin",
    shortDescription: "Gere mensagens formais, educadas e prontas para enviar seu currículo por WhatsApp.",
    fullDescription: "Ferramenta gratuita para criar mensagens profissionais adaptadas à vaga, com opções para quem tem ou não experiência e indicações.",
    category: "comunicacao-whatsapp",
    categoryLabel: "Comunicação & WhatsApp",
    targetArticleSlug: "como-enviar-curriculo-pelo-whatsapp",
    status: "coming_soon",
    hostingMode: "native",
    features: [
      "100% Gratuito e sem cadastro",
      "Modelos para comércio, serviços e indicação",
      "Cópia com um clique no celular",
    ],
    iconName: "MessageSquare",
  },
  {
    slug: "gerador-objetivo-curriculo",
    name: "Gerador de Objetivo Profissional",
    seoTitle: "Gerador de Objetivo Profissional para Currículo Grátis | Applin",
    shortDescription: "Crie objetivos profissionais claros e sem clichês para currículos operacionais e ATS.",
    fullDescription: "Escolha sua área e nível de experiência para gerar frases de objetivo direto ao ponto prontas para o currículo.",
    category: "curriculo-ats",
    categoryLabel: "Currículo & Modelos",
    targetArticleSlug: "curriculo-para-servicos-gerais",
    status: "coming_soon",
    hostingMode: "native",
    features: [
      "Sem termos corporativos em inglês",
      "Formatado para passar em leituras automáticas (ATS)",
      "Variações para primeiro emprego, 50+ e transição",
    ],
    iconName: "FileText",
  },
  {
    slug: "calculadora-rescisao-clt",
    name: "Simulador de Rescisão Trabalhista CLT",
    seoTitle: "Calculadora de Rescisão Trabalhista CLT Grátis 2026 | Applin",
    shortDescription: "Calcule aviso prévio, férias proporcionais, 13º e multa do FGTS de forma transparente.",
    fullDescription: "Simulação detalhada das verbas rescisórias conforme a CLT vigente, sem retenção de dados cadastrais.",
    category: "direitos-trabalhistas",
    categoryLabel: "Direitos & Cálculos",
    targetArticleSlug: "guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt",
    status: "coming_soon",
    hostingMode: "native",
    features: [
      "Cálculo seguro e privativo no seu aparelho",
      "Detalhamento item por item dos direitos",
      "Conforme a CLT e prazos oficiais de pagamento",
    ],
    iconName: "Calculator",
  },
];

export function getEditorialTools(): readonly EditorialTool[] {
  return EDITORIAL_TOOLS;
}

export function getEditorialToolBySlug(slug: string): EditorialTool | undefined {
  return EDITORIAL_TOOLS.find((tool) => tool.slug === slug);
}

export function getEditorialToolsByCategory(category: ToolCategory): readonly EditorialTool[] {
  return EDITORIAL_TOOLS.filter((tool) => tool.category === category);
}
