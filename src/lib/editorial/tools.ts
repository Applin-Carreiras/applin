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
  readonly isNew?: boolean;
  readonly isFeatured?: boolean;
}

export const EDITORIAL_TOOLS: readonly EditorialTool[] = [
  {
    slug: "gerador-curriculo-ats",
    name: "Gerador de Currículo ATS Grátis (PDF e Word)",
    seoTitle: "Gerador de Currículo ATS Grátis para Gupy (PDF/Word) | Applin",
    shortDescription:
      "Importe seu currículo ou preencha passo a passo para baixar em PDF e Word (1 coluna) compatível com Gupy e sistemas ATS, sem cadastro.",
    fullDescription:
      "Crie ou converta seu currículo para o formato linear de 1 coluna aceito por robôs de triagem (ATS) como Gupy, Kenoby e Sólides, com prévia ao vivo e download gratuito.",
    category: "curriculo-ats",
    categoryLabel: "Currículo & Modelos",
    targetArticleSlug: "curriculo-para-servicos-gerais",
    status: "active",
    hostingMode: "native",
    features: [
      "100% gratuito, sem cadastro e privado no seu aparelho",
      "Importa seu PDF ou Word atual para formatar em 1 coluna",
      "Download imediato em PDF, Word (.docx) e Texto (.md)",
    ],
    iconName: "FileText",
    isNew: true,
    isFeatured: true,
  },
  {
    slug: "calculadora-rescisao-clt",
    name: "Calculadora de Rescisão Trabalhista CLT",
    seoTitle: "Calculadora de Rescisão Trabalhista CLT Grátis 2026 | Applin",
    shortDescription: "Calcule aviso prévio, férias proporcionais, 13º e multa do FGTS com precisão.",
    fullDescription: "Simule os valores exatos da sua rescisão de contrato de trabalho conforme as regras da CLT vigente.",
    category: "direitos-trabalhistas",
    categoryLabel: "Direitos & Cálculos",
    targetArticleSlug: "guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt",
    status: "active",
    hostingMode: "native",
    features: [
      "Cálculo seguro e privativo no seu aparelho",
      "Detalhamento item por item dos direitos",
      "Conforme a CLT e prazos oficiais de pagamento",
    ],
    iconName: "Calculator",
    isNew: true,
  },
  {
    slug: "calculadora-salario-liquido-clt",
    name: "Calculadora de Salário Líquido CLT",
    seoTitle: "Calculadora de Salário Líquido CLT 2026 Grátis | Applin",
    shortDescription: "Descubra o valor exato que cai na conta no 5º dia útil após descontos de INSS, IRRF e benefícios.",
    fullDescription: "Simule seu salário líquido oficial com faixas progressivas do INSS 2026, tabela do Imposto de Renda e deduções legais.",
    category: "direitos-trabalhistas",
    categoryLabel: "Direitos & Cálculos",
    targetArticleSlug: "guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt",
    status: "active",
    hostingMode: "native",
    features: [
      "Tabela progressiva oficial do INSS 2026",
      "Cálculo inteligente do IRRF com desconto simplificado",
      "Demonstrativo completo de holerite em tempo real",
    ],
    iconName: "Coins",
    isNew: true,
  },
  {
    slug: "gerador-mensagem-whatsapp",
    name: "Gerador de Mensagem de WhatsApp para Vagas",
    seoTitle: "Gerador de Mensagem para WhatsApp de Emprego Grátis | Applin",
    shortDescription: "Gere mensagens profissionais e educadas prontas para enviar currículo no WhatsApp.",
    fullDescription: "Crie abordagens personalizadas e formais para enviar currículo e falar com recrutadores no WhatsApp.",
    category: "comunicacao-whatsapp",
    categoryLabel: "Comunicação & WhatsApp",
    targetArticleSlug: "como-enviar-curriculo-pelo-whatsapp",
    status: "active",
    hostingMode: "native",
    features: [
      "100% Gratuito e sem cadastro",
      "Modelos para comércio, serviços e indicação",
      "Cópia com um clique no celular",
    ],
    iconName: "MessageSquare",
    isNew: true,
  },
  {
    slug: "gerador-objetivo-curriculo",
    name: "Gerador de Objetivo Profissional",
    seoTitle: "Gerador de Objetivo Profissional para Currículo Grátis | Applin",
    shortDescription: "Crie frases de objetivo direto ao ponto para currículos operacionais e sistemas ATS.",
    fullDescription: "Gere objetivos profissionais objetivos e sem jargões corporativos para seu currículo.",
    category: "curriculo-ats",
    categoryLabel: "Currículo & Modelos",
    targetArticleSlug: "curriculo-para-servicos-gerais",
    status: "active",
    hostingMode: "native",
    features: [
      "Sem termos corporativos em inglês",
      "Formatado para passar em leituras automáticas (ATS)",
      "Variações para primeiro emprego, 50+ e transição",
    ],
    iconName: "FileText",
    isNew: true,
  },
  {
    slug: "buscador-vagas-nacionais",
    name: "Buscador de Vagas Nacionais",
    seoTitle: "Buscador de Vagas de Emprego no Brasil Grátis | Applin",
    shortDescription:
      "Encontre vagas presenciais, híbridas e remotas em todo o Brasil sem cadastro e com envio direto.",
    fullDescription:
      "Pesquise oportunidades de emprego atualizadas por cargo, cidade e modalidade em todo o Brasil, com apoio de ferramentas gratuitas de currículo ATS e WhatsApp.",
    category: "carreira-planejamento",
    categoryLabel: "Carreira & Planejamento",
    status: "active",
    hostingMode: "native",
    features: [
      "Vagas presenciais, híbridas e remotas em todo o Brasil",
      "Busca rápida por cargo, empresa ou cidade sem cadastro",
      "Integrado ao Gerador de Currículo ATS e WhatsApp",
    ],
    iconName: "Briefcase",
    isNew: true,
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
