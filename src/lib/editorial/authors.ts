export interface EditorialAuthorEntity {
  id: string;
  slug: string;
  name: string;
  type: "Person" | "Organization";
  jobTitle: string;
  bio: string;
  metaDescription?: string;
  shortBio?: string;
  image: string;
  sameAs: readonly string[];
  knowsAbout: readonly string[];
  socialLinks?: readonly { label: string; href: string }[];
}

const SITE_URL = "https://applin.com.br";

export const EDITORIAL_AUTHORS: readonly EditorialAuthorEntity[] = [
  {
    id: "genildo-burgos",
    slug: "genildo-burgos",
    name: "Genildo Burgos",
    type: "Person",
    jobTitle: "Especialista em Sistemas ATS e Recrutamento Corporativo",
    bio: "Especialista em tecnologia de recrutamento, análise de algoritmos ATS (Gupy, Kenoby, Workable) e fundador do Applin. Com mais de 8 anos de experiência em engenharia de software e processos de triagem automatizada, lidera a pesquisa editorial e a formulação de guias práticos para aprovação de candidatos no mercado formal.",
    metaDescription: "Artigos e guias de Genildo Burgos sobre tecnologia de recrutamento, sistemas ATS e estratégias comprovadas para criar currículos aprovados no mercado.",
    shortBio: "Criador do Applin e especialista em tecnologia de recrutamento e sistemas ATS.",
    image: "/testimonials/prova-applin/Genildo-Burgos-Analista-De-Automacao.png",
    sameAs: [
      "https://www.linkedin.com/in/genildoburgos",
      "https://github.com/genildoburgos",
    ],
    knowsAbout: [
      "Recrutamento e Seleção",
      "Processos Seletivos",
      "Triagem de Currículos e ATS",
      "Tecnologia e Engenharia de Software",
    ],
    socialLinks: [
      { label: "LinkedIn", href: "https://www.linkedin.com/in/genildoburgos" },
      { label: "GitHub", href: "https://github.com/genildoburgos" },
    ],
  },
  {
    id: "camila-rocha",
    slug: "camila-rocha",
    name: "Camila Rocha",
    type: "Person",
    jobTitle: "Consultora de Carreira e Recrutadora Especialista em ATS",
    bio: "Consultora de carreira e recrutadora corporativa com mais de 7 anos de experiência em atração de talentos, dinâmicas de seleção e mentoria profissional. Especialista em técnicas de recolocação, estruturação de entrevistas por competências e transição estratégica de carreira.",
    metaDescription: "Artigos e análises de Camila Rocha sobre recrutamento corporativo, preparação para entrevistas e recolocação no mercado de trabalho.",
    shortBio: "Consultora de carreira e recrutadora especialista em transição e recolocação.",
    image: "/testimonials/camila-r.webp",
    sameAs: [
      "https://www.linkedin.com/in/camila-rocha-carreira",
    ],
    knowsAbout: [
      "Recrutamento Corporativo",
      "Entrevistas por Competência",
      "Transição de Carreira",
      "Mentoria Profissional",
    ],
    socialLinks: [
      { label: "LinkedIn", href: "https://www.linkedin.com/in/camila-rocha-carreira" },
    ],
  },
  {
    id: "marina-vieira",
    slug: "marina-vieira",
    name: "Marina Vieira",
    type: "Person",
    jobTitle: "Especialista em Recursos Humanos e Legislação Trabalhista",
    bio: "Especialista em Recursos Humanos e departamento pessoal com mais de 6 anos de experiência em relações trabalhistas e conformidade com a CLT. Atua na apuração de direitos trabalhistas, rescisões contratuais, benefícios e boas práticas de gestão no ambiente corporativo.",
    metaDescription: "Guias práticos de Marina Vieira sobre direitos trabalhistas CLT, rescisão, departamento pessoal e rotinas corporativas no Applin.",
    shortBio: "Especialista em RH, rotinas de departamento pessoal e direitos sob a CLT.",
    image: "/testimonials/marina-v.jpg",
    sameAs: [
      "https://www.linkedin.com/in/marina-vieira-rh",
    ],
    knowsAbout: [
      "Legislação Trabalhista (CLT)",
      "Recursos Humanos",
      "Cálculos Rescisórios e Benefícios",
      "Departamento Pessoal",
    ],
    socialLinks: [
      { label: "LinkedIn", href: "https://www.linkedin.com/in/marina-vieira-rh" },
    ],
  },
  {
    id: "paula-andreza",
    slug: "paula-andreza",
    name: "Paula Andreza",
    type: "Person",
    jobTitle: "Revisora Técnica e Especialista em Carreiras Operacionais e Técnicas",
    bio: "Engenheira e especialista em processos industriais e operacionais. Atua na validação técnica e checagem factual de guias voltados a áreas técnicas, normas regulamentadoras (NRs) e conformidade de funções operacionais no mercado formal.",
    metaDescription: "Artigos e validações técnicas de Paula Andreza para carreiras industriais, funções operacionais e normas regulamentadoras.",
    shortBio: "Revisora técnica e especialista em carreiras técnicas e normas regulamentadoras.",
    image: "/testimonials/prova-applin/Paula-Andreza-Engenheira-de-Alimentos.jpeg",
    sameAs: [
      "https://www.linkedin.com/in/paula-andreza-carreiras",
    ],
    knowsAbout: [
      "Carreiras Técnicas e Operacionais",
      "Normas Regulamentadoras",
      "Checagem Factual e Revisão",
      "Segurança e Processos",
    ],
    socialLinks: [
      { label: "LinkedIn", href: "https://www.linkedin.com/in/paula-andreza-carreiras" },
    ],
  },
  {
    id: "equipe-editorial-applin",
    slug: "equipe-editorial-applin",
    name: "Equipe Editorial Applin",
    type: "Organization",
    jobTitle: "Núcleo de Curadoria e Checagem Editorial",
    bio: "O Núcleo Editorial do Applin é composto por pesquisadores, revisores e analistas dedicados à apuração factual e produção independente de guias práticos sobre empregabilidade, tecnologia ATS e mercado de trabalho no Brasil. Nossos materiais são fundamentados em dados públicos e normas do Ministério do Trabalho e Emprego (MTE) e passam por revisão humana obrigatória.",
    metaDescription: "Guias práticos, tutoriais de formatação de currículo e análises de mercado elaborados pelo Núcleo Editorial do Applin.",
    shortBio: "Núcleo editorial especializado em carreira, sistemas ATS e diretrizes de empregabilidade.",
    image: "/images/logo-full.png",
    sameAs: [
      "https://applin.com.br",
      "https://applin.com.br/politica-editorial",
      "https://applin.com.br/politica-de-correcoes",
      "https://www.linkedin.com/company/applin-ia",
    ],
    knowsAbout: [
      "Currículo e ATS",
      "Empregabilidade e Carreira",
      "Mercado de Trabalho no Brasil",
      "Checagem Factual e E-E-A-T",
    ],
    socialLinks: [
      { label: "Política Editorial", href: "https://applin.com.br/politica-editorial" },
      { label: "Política de Correções", href: "https://applin.com.br/politica-de-correcoes" },
      { label: "LinkedIn", href: "https://www.linkedin.com/company/applin-ia" },
    ],
  },
] as const;

export const EDITORIAL_AUTHORS_BY_SLUG: Readonly<Record<string, EditorialAuthorEntity>> =
  Object.fromEntries(EDITORIAL_AUTHORS.map((author) => [author.slug, author]));

export const DEFAULT_AUTHOR = EDITORIAL_AUTHORS[0];

/**
 * Normaliza uma string de nome em slug URL-friendly
 */
export function normalizeAuthorSlug(rawName: string): string {
  return rawName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Resolve a entidade do autor cadastrada ou gera uma representação segura e estável
 */
export function resolveAuthorEntity(authorNameOrSlug?: string | null): EditorialAuthorEntity {
  if (!authorNameOrSlug) return DEFAULT_AUTHOR;

  const normalized = normalizeAuthorSlug(authorNameOrSlug);
  if (EDITORIAL_AUTHORS_BY_SLUG[normalized]) {
    return EDITORIAL_AUTHORS_BY_SLUG[normalized];
  }

  // Permite encontrar autores quando um sufixo como (Editor-Chefe) foi passado
  const matchedAuthor = EDITORIAL_AUTHORS.find(
    (a) => normalized.startsWith(a.slug) || a.slug.startsWith(normalized)
  );
  if (matchedAuthor) {
    return matchedAuthor;
  }

  // Fallback para nomes não catalogados
  const safeName = authorNameOrSlug.trim() || DEFAULT_AUTHOR.name;
  return {
    id: normalized || "autor",
    slug: normalized || "autor",
    name: safeName,
    type: "Person",
    jobTitle: "Especialista em Carreira e Empregabilidade",
    bio: `Especialista em carreira e mercado de trabalho. Produz análises e orientações práticas para candidatos e profissionais no Blog Applin.`,
    metaDescription: `Confira todos os artigos e guias práticos publicados por ${safeName} no Blog Applin sobre currículo, carreira e empregabilidade no mercado.`,
    shortBio: `Especialista em carreira no Blog Applin.`,
    image: `${SITE_URL}/images/logo-full.png`,
    sameAs: [`${SITE_URL}/autor/${normalized}`],
    knowsAbout: ["Currículo", "Carreira", "Empregabilidade"],
  };
}

/**
 * Retorna a URL absoluta de uma imagem de autor para JSON-LD e OpenGraph
 */
export function getAuthorAbsoluteImageUrl(imagePathOrUrl?: string): string | undefined {
  if (!imagePathOrUrl) return undefined;
  if (imagePathOrUrl.startsWith("http://") || imagePathOrUrl.startsWith("https://")) return imagePathOrUrl;
  return `${SITE_URL}${imagePathOrUrl.startsWith("/") ? "" : "/"}${imagePathOrUrl}`;
}
