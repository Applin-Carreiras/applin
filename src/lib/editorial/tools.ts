import {
  getCareerRecommendationById,
  type CareerRecommendationItem,
} from "./careerRecommendations";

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
    description: "Criação, revisão e formatação de currículos para processos seletivos.",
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
    slug: "calculadora-pis-pasep",
    name: "Calculadora de PIS/PASEP 2027: Valor e Calendário",
    seoTitle: "Calculadora PIS/PASEP 2027 Grátis: Valor e Calendário | Applin",
    shortDescription:
      "Descubra em segundos — sem informar CPF — se você cumpre os critérios do Abono Salarial 2027, quanto recebe pelos meses trabalhados e quando saca.",
    fullDescription:
      "Simule gratuitamente sua elegibilidade ao Abono Salarial PIS/PASEP 2027 (ano-base 2025) conforme a Lei nº 7.998/1990, veja o valor proporcional de 1/12 a 12/12 sobre o salário mínimo e confira o calendário previsto por mês de nascimento.",
    category: "direitos-trabalhistas",
    categoryLabel: "Direitos & Cálculos",
    targetArticleSlug: "abono-salarial-pis-pasep-2026-prazo-saque-dezembro",
    status: "active",
    hostingMode: "native",
    features: [
      "Checklist dos 4 requisitos oficiais (Lei nº 7.998/1990) sem pedir CPF",
      "Valor proporcional de 1/12 a 12/12 com base no salário mínimo (R$ 1.621)",
      "Data prevista de pagamento 2027 e indicação Caixa (PIS) ou BB (PASEP)",
    ],
    iconName: "CalendarCheck2",
    isNew: true,
    isFeatured: true,
  },
  {
    slug: "simulador-escala-6x1",
    name: "Simulador de Escala 6x1 e Valor da Hora Extra",
    seoTitle: "Simulador Escala 6x1 e Valor da Hora Extra CLT Grátis | Applin",
    shortDescription:
      "Calcule quanto vale sua hora hoje na escala 6x1 (44h), quanto sobe em 40h ou 36h e quanto você recebe de hora extra, noturno e DSR.",
    fullDescription:
      "Descubra na hora o valor da sua hora normal, hora extra 50% e 100%, adicional noturno com hora reduzida (52m30s) e reflexo no DSR, comparando a escala 6x1 (divisor 220) com jornadas de 42h, 40h (5x2) e 36h.",
    category: "direitos-trabalhistas",
    categoryLabel: "Direitos & Cálculos",
    targetArticleSlug: "escala-6x1-jornada-clt-2027-direitos",
    status: "active",
    hostingMode: "native",
    features: [
      "Comparativo instantâneo entre divisores CLT 220 (6x1), 210, 200 (5x2) e 180",
      "Cálculo de hora extra 50%, 100%, adicional noturno (20% + 52m30s) e DSR",
      "Memória de cálculo detalhada para conferir no holerite e copiar no WhatsApp",
    ],
    iconName: "Clock",
    isNew: true,
    isFeatured: true,
  },
  {
    slug: "simulador-clt-x-mei",
    name: "Simulador CLT x MEI 2027: Quanto Sobra no Bolso",
    seoTitle: "Simulador CLT x MEI 2027 Grátis: Quanto Sobra no Bolso | Applin",
    shortDescription:
      "Compare quanto cai na conta no mês e no ano todo (com 13º, 1/3 de férias, FGTS e isenção do IRPF até R$ 5.000) para decidir entre CLT e MEI.",
    fullDescription:
      "Coloque uma vaga CLT e uma proposta MEI lado a lado com a tabela INSS 2026, isenção de IRPF até R$ 5.000 (Lei nº 15.270/2025), DAS mensal, benefícios e ponto de equilíbrio anual.",
    category: "carreira-planejamento",
    categoryLabel: "Carreira & Planejamento",
    targetArticleSlug: "como-abrir-mei-gratuito-gov-br-passo-a-passo",
    status: "active",
    hostingMode: "native",
    features: [
      "Visão no mês isolado vs. acumulado anual (13º, 1/3 férias e FGTS)",
      "Regras vigentes INSS 2026, isenção IRPF até R$ 5 mil e DAS-MEI",
      "Ponto de equilíbrio (12 e 11 meses) e alerta de limite anual do MEI",
    ],
    iconName: "Scale",
    isNew: true,
    isFeatured: true,
  },
  {
    slug: "analisador-curriculo",
    name: "Analisador de Currículo Grátis",
    seoTitle: "Analisador de Currículo Grátis: Confira seu CV Online",
    shortDescription: "Analise seu currículo em PDF ou Word gratuitamente. Confira a estrutura, identifique pontos de melhoria e receba orientações práticas sem cadastro.",
    fullDescription: "Revise contatos, experiência, formação e habilidades. Compare o texto com uma vaga e imprima o resultado sem enviar o documento ao servidor.",
    category: "curriculo-ats",
    categoryLabel: "Currículo & Modelos",
    targetArticleSlug: "alternativa-ao-canva-para-curriculo-ats",
    status: "active",
    hostingMode: "native",
    features: ["PDF, Word ou texto colado", "Análise local sem cadastro", "Comparação opcional com uma vaga"],
    iconName: "FileText",
    isNew: true,
  },
  {
    slug: "calculadora-rescisao-clt",
    name: "Calculadora de Rescisão Trabalhista CLT",
    seoTitle: "Calculadora de Rescisão Trabalhista CLT Grátis 2026 | Applin",
    shortDescription:
      "Simule grátis e sem cadastro aviso prévio, saldo de salário, férias proporcionais, 13º e multa de 40% do FGTS conforme as regras da CLT.",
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
    slug: "calculadora-seguro-desemprego",
    name: "Calculadora de Seguro-Desemprego Grátis",
    seoTitle: "Calculadora de Seguro-Desemprego 2027 Grátis | Simulador",
    shortDescription:
      "Simule se você tem direito, quantas parcelas vai receber (3, 4 ou 5) e o valor estimado do Seguro-Desemprego.",
    fullDescription:
      "Calcule em segundos o valor das parcelas e a elegibilidade do Seguro-Desemprego conforme a Lei 7.998/1990 e a tabela oficial do MTE/CODEFAT.",
    category: "direitos-trabalhistas",
    categoryLabel: "Direitos & Cálculos",
    targetArticleSlug: "seguro-desemprego-2027-regras-valores-como-pedir",
    status: "active",
    hostingMode: "native",
    features: [
      "Verifica elegibilidade na 1ª, 2ª ou 3ª solicitação",
      "Calcula 3, 4 ou 5 parcelas com piso e teto oficiais",
      "100% gratuito, sem cadastro e privativo no celular",
    ],
    iconName: "ShieldCheck",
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
    shortDescription:
      "Gere grátis e sem cadastro mensagens profissionais prontas para copiar e enviar seu currículo em PDF pelo WhatsApp com boa impressão ao RH.",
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
    slug: "consulta-cbo",
    name: "Consulta de Código CBO 2002 Grátis",
    seoTitle: "Consulta CBO 2002 Grátis por Cargo ou Código | Applin",
    shortDescription:
      "Encontre o código oficial da CBO 2002 pelo nome do cargo, sinônimo popular ou número, com média salarial de admissão do Novo CAGED.",
    fullDescription:
      "Pesquise entre mais de 2.700 ocupações ativas e 7.700 sinônimos oficiais da Classificação Brasileira de Ocupações (CBO 2002 / MTE), copie o código em 1 clique e confira o salário de admissão nos últimos 12 meses.",
    category: "carreira-planejamento",
    categoryLabel: "Carreira & Planejamento",
    targetArticleSlug: "curriculo-para-servicos-gerais",
    status: "active",
    hostingMode: "native",
    features: [
      "Busca instantânea por cargo, sinônimo popular ou código CBO",
      "Cópia do código oficial (XXXX-XX) em 1 clique no celular",
      "Dados oficiais da CBO 2002 e Novo CAGED 12 meses (MTE)",
    ],
    iconName: "Search",
    isNew: true,
  },
  {
    slug: "comparador-profissoes",
    name: "Comparador de Profissões e Salários (CBO + CAGED 45+)",
    seoTitle: "Comparador de Profissões e Salários (CBO/CAGED) | Applin",
    shortDescription:
      "Compare duas ocupações CBO lado a lado: faixa salarial de admissão (P25–P75), contratações 45+, saldo de vagas e atividades oficiais.",
    fullDescription:
      "Coloque duas profissões da CBO 2002 lado a lado com dados oficiais do Novo CAGED (12 meses) para comparar salário mediano, geração de vagas 45+, melhores estados e atividades exigidas.",
    category: "carreira-planejamento",
    categoryLabel: "Carreira & Planejamento",
    targetArticleSlug: "estados-que-mais-contratam-45-mais",
    status: "active",
    hostingMode: "native",
    features: [
      "Comparação lado a lado de faixa salarial (P25, mediana e P75)",
      "Recorte de admissões e saldo de vagas para profissionais 45+",
      "Top estados que mais contratam e atividades oficiais da CBO",
    ],
    iconName: "Scale",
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

export interface ToolNextStepLink {
  readonly label: string;
  readonly description: string;
  readonly href: string;
  readonly badge: "Ferramenta grátis" | "Guia 2027" | "Guia prático";
}

export interface ToolNextStepsConfig {
  readonly heading: string;
  readonly primary: ToolNextStepLink;
  readonly secondary: ToolNextStepLink;
  readonly recommendationsHeading?: string;
  readonly recommendations?: readonly CareerRecommendationItem[];
  readonly footerLink?: {
    readonly prefix: string;
    readonly label: string;
    readonly href: string;
  };
}

export const TOOL_NEXT_STEPS: Readonly<Record<string, ToolNextStepsConfig>> = {
  "analisador-curriculo": {
    heading: "Como aplicar as sugestões",
    recommendationsHeading: "Cursos para desenvolver novas habilidades",
    recommendations: [
      getCareerRecommendationById("ead-mec-gratuitos"),
      getCareerRecommendationById("ead-senac-servicos"),
    ],
    primary: {
      label: "Editar o currículo no gerador gratuito",
      description: "Importe o arquivo no gerador, revise os campos e baixe uma nova versão em PDF ou Word.",
      href: "/ferramentas/gerador-curriculo-ats",
      badge: "Ferramenta grátis",
    },
    secondary: {
      label: "Ver como deixar o PDF legível",
      description: "Confira a ordem de leitura e a formatação do currículo antes de enviá-lo.",
      href: "/blog/alternativa-ao-canva-para-curriculo-ats",
      badge: "Guia prático",
    },
  },
  "gerador-curriculo-ats": {
    heading: "Próximos passos após baixar seu currículo",
    primary: {
      label: "Revisar meu currículo grátis",
      description: "Confira as informações que o analisador consegue ler no arquivo que você baixou.",
      href: "/ferramentas/analisador-curriculo",
      badge: "Ferramenta grátis",
    },
    secondary: {
      label: "Criar mensagem educada para WhatsApp",
      description: "Vai enviar o currículo pelo celular? Gere uma abordagem pronta para recrutadores.",
      href: "/ferramentas/gerador-mensagem-whatsapp",
      badge: "Ferramenta grátis",
    },
    recommendationsHeading: "Trilhas gratuitas e oficiais para fortalecer seu currículo",
    recommendations: [
      getCareerRecommendationById("ead-mec-gratuitos"),
      getCareerRecommendationById("nr-guia-eletricista"),
    ],
  },
  "calculadora-rescisao-clt": {
    heading: "O que fazer agora com o resultado da rescisão",
    primary: {
      label: "Conferir regras e valores do Seguro-Desemprego 2027",
      description: "Foi demitido sem justa causa? Veja parcelas, prazos e como pedir pelo aplicativo.",
      href: "/blog/seguro-desemprego-2027-regras-valores-como-pedir",
      badge: "Guia 2027",
    },
    secondary: {
      label: "Montar currículo grátis em 1 coluna (sem cadastro)",
      description: "Precisa voltar rápido ao mercado? Baixe seu currículo limpo em PDF e Word.",
      href: "/ferramentas/gerador-curriculo-ats",
      badge: "Ferramenta grátis",
    },
    recommendationsHeading: "Caminhos oficiais para formalização e qualificação",
    recommendations: [
      getCareerRecommendationById("mei-portal-gov"),
      getCareerRecommendationById("ead-sebrae-gestao"),
    ],
    footerLink: {
      prefix: "Pensando em trabalhar por conta própria com a rescisão?",
      label: "Veja como abrir MEI de graça no Gov.br (7 passos seguros) →",
      href: "/blog/como-abrir-mei-gratuito-gov-br-passo-a-passo",
    },
  },
  "calculadora-salario-liquido-clt": {
    heading: "Continue conferindo seus direitos na CLT",
    primary: {
      label: "Ver 5 direitos na Escala 6x1 e Jornada CLT 2027",
      description: "Trabalha em comércio ou turnos? Entenda folgas, horas extras e adicional noturno.",
      href: "/blog/escala-6x1-jornada-clt-2027-direitos",
      badge: "Guia 2027",
    },
    secondary: {
      label: "Simular rescisão trabalhista completa",
      description: "Vai sair da empresa ou fazer acordo? Calcule aviso prévio, férias, 13º e multa do FGTS.",
      href: "/ferramentas/calculadora-rescisao-clt",
      badge: "Ferramenta grátis",
    },
    recommendationsHeading: "Capacitação e formalização para ampliar sua renda",
    recommendations: [
      getCareerRecommendationById("ead-senac-servicos"),
      getCareerRecommendationById("mei-portal-gov"),
    ],
  },
  "gerador-mensagem-whatsapp": {
    heading: "Prepare os anexos antes de enviar a mensagem",
    primary: {
      label: "Gerar currículo limpo em PDF ou Word agora",
      description: "Falta o arquivo anexo? Monte seu currículo em 1 coluna sem cadastro.",
      href: "/ferramentas/gerador-curriculo-ats",
      badge: "Ferramenta grátis",
    },
    secondary: {
      label: "Copiar modelo de Carta de Apresentação Simples",
      description: "A vaga pediu envio por e-mail? Use 5 modelos prontos para adaptar no celular.",
      href: "/blog/carta-de-apresentacao-simples",
      badge: "Guia 2027",
    },
    recommendationsHeading: "Cursos e certificações valorizados por recrutadores",
    recommendations: [
      getCareerRecommendationById("ead-senac-servicos"),
      getCareerRecommendationById("nr-normas-mte"),
    ],
  },
  "gerador-objetivo-curriculo": {
    heading: "Coloque seu objetivo em ação no currículo",
    primary: {
      label: "Colocar objetivo no currículo pronto em PDF e Word",
      description: "Monte o currículo completo em 1 coluna compatível com Gupy e sistemas de seleção.",
      href: "/ferramentas/gerador-curriculo-ats",
      badge: "Ferramenta grátis",
    },
    secondary: {
      label: "Ver 15 modelos de Objetivo no Currículo 2027",
      description: "Quer comparar outros estilos por área de atuação? Veja exemplos prontos para copiar.",
      href: "/blog/objetivo-no-curriculo-modelos-prontos",
      badge: "Guia 2027",
    },
    recommendationsHeading: "Qualificação técnica e EAD para destacar no currículo",
    recommendations: [
      getCareerRecommendationById("ead-mec-gratuitos"),
      getCareerRecommendationById("ead-senai-tecnicos"),
    ],
  },
  "calculadora-seguro-desemprego": {
    heading: "Próximos passos para garantir seu benefício e recolocação",
    primary: {
      label: "Ver prazos, documentos e passo a passo para pedir no aplicativo",
      description: "Confira como dar entrada na Carteira de Trabalho Digital sem errar nenhum prazo.",
      href: "/blog/seguro-desemprego-2027-regras-valores-como-pedir",
      badge: "Guia 2027",
    },
    secondary: {
      label: "Preparar currículo limpo em PDF e Word (sem cadastro)",
      description: "Enquanto recebe o benefício, monte um currículo em 1 coluna pronto para Gupy e WhatsApp.",
      href: "/ferramentas/gerador-curriculo-ats",
      badge: "Ferramenta grátis",
    },
    recommendationsHeading: "Qualificação gratuita e formalização durante a transição",
    recommendations: [
      getCareerRecommendationById("mei-portal-gov"),
      getCareerRecommendationById("ead-mec-gratuitos"),
    ],
    footerLink: {
      prefix: "Prefere trabalhar por conta própria usando a rescisão?",
      label: "Veja como abrir MEI de graça no Gov.br (7 passos seguros) →",
      href: "/blog/como-abrir-mei-gratuito-gov-br-passo-a-passo",
    },
  },
  "consulta-cbo": {
    heading: "Próximos passos com o seu código CBO",
    primary: {
      label: "Montar currículo grátis com este cargo (PDF e Word)",
      description: "Use o título oficial da CBO no seu currículo em 1 coluna compatível com Gupy e sistemas ATS.",
      href: "/ferramentas/gerador-curriculo-ats",
      badge: "Ferramenta grátis",
    },
    secondary: {
      label: "Ver contratações 45+ por estado no Novo CAGED",
      description: "Confira o painel oficial do Novo CAGED com ranking de admissões formais nas 27 UFs.",
      href: "/indicadores/caged",
      badge: "Guia 2027",
    },
    recommendationsHeading: "Cursos gratuitos e qualificação oficial para valorizar sua ocupação",
    recommendations: [
      getCareerRecommendationById("ead-mec-gratuitos"),
      getCareerRecommendationById("ead-senac-servicos"),
    ],
  },
  "comparador-profissoes": {
    heading: "Próximos passos após comparar as profissões",
    primary: {
      label: "Montar currículo grátis para o cargo escolhido",
      description: "Definiu qual ocupação faz mais sentido? Gere seu currículo limpo em PDF e Word em 1 coluna.",
      href: "/ferramentas/gerador-curriculo-ats",
      badge: "Ferramenta grátis",
    },
    secondary: {
      label: "Consultar código CBO e sinônimos oficiais",
      description: "Pesquise entre mais de 2.700 cargos e 7.700 sinônimos oficiais do MTE.",
      href: "/ferramentas/consulta-cbo",
      badge: "Ferramenta grátis",
    },
    recommendationsHeading: "Qualificação técnica e EAD gratuita para transição de carreira",
    recommendations: [
      getCareerRecommendationById("ead-mec-gratuitos"),
      getCareerRecommendationById("ead-senai-tecnicos"),
    ],
  },
  "calculadora-pis-pasep": {
    heading: "Próximos passos com a sua simulação do PIS/PASEP",
    primary: {
      label: "Conferir regras, prazos e consulta oficial do Abono Salarial",
      description: "Veja como checar seus dados no app Carteira de Trabalho Digital e evitar erros no eSocial.",
      href: "/blog/calendario-pis-pasep-2027-datas-valor-regras",
      badge: "Guia 2027",
    },
    secondary: {
      label: "Calcular seu Salário Líquido CLT 2026/2027",
      description: "Confira descontos oficiais de INSS, isenção de IRPF até R$ 5.000 e valor líquido no holerite.",
      href: "/ferramentas/calculadora-salario-liquido-clt",
      badge: "Ferramenta grátis",
    },
    recommendationsHeading: "Qualificação gratuita e formalização para ampliar sua renda",
    recommendations: [
      getCareerRecommendationById("ead-mec-gratuitos"),
      getCareerRecommendationById("mei-portal-gov"),
    ],
  },
  "simulador-clt-x-mei": {
    heading: "Próximos passos para decidir entre CLT e MEI",
    primary: {
      label: "Veja como abrir MEI de graça no Gov.br (7 passos seguros)",
      description: "Decidiu empreender? Evite golpes de sites pagos e abra seu CNPJ gratuitamente no portal oficial.",
      href: "/blog/como-abrir-mei-gratuito-gov-br-passo-a-passo",
      badge: "Guia 2027",
    },
    secondary: {
      label: "Simular Rescisão Trabalhista CLT completa",
      description: "Vai sair do emprego formal? Calcule aviso prévio, férias, 13º e multa do FGTS antes de decidir.",
      href: "/ferramentas/calculadora-rescisao-clt",
      badge: "Ferramenta grátis",
    },
    recommendationsHeading: "Caminhos oficiais para formalização e gestão do seu negócio",
    recommendations: [
      getCareerRecommendationById("mei-portal-gov"),
      getCareerRecommendationById("ead-sebrae-gestao"),
    ],
  },
  "simulador-escala-6x1": {
    heading: "Continue conferindo seus direitos na jornada CLT",
    primary: {
      label: "Ver 5 direitos na Escala 6x1 e Jornada CLT 2027",
      description: "Entenda folgas semanais, intervalos obrigatórios, horas extras e adicional noturno na prática.",
      href: "/blog/escala-6x1-jornada-clt-2027-direitos",
      badge: "Guia 2027",
    },
    secondary: {
      label: "Calcular Salário Líquido CLT com INSS e IRPF",
      description: "Descubra quanto sobra líquido na conta no 5º dia útil considerando os descontos oficiais.",
      href: "/ferramentas/calculadora-salario-liquido-clt",
      badge: "Ferramenta grátis",
    },
    recommendationsHeading: "Qualificação técnica e normas oficiais para valorizar sua hora",
    recommendations: [
      getCareerRecommendationById("nr-normas-mte"),
      getCareerRecommendationById("ead-senac-servicos"),
    ],
  },
};

export function getToolNextSteps(slug: string): ToolNextStepsConfig | undefined {
  return TOOL_NEXT_STEPS[slug];
}
