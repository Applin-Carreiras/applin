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
    jobTitle: "Pesquisador de Ergonomia Digital e Editor do Applin",
    bio: "Pesquisador de ergonomia digital, especialista em arquitetura de software e tecnologia de recrutamento (sistemas ATS), e editor do Applin. Com sólida experiência no desenvolvimento de soluções escaláveis de ponta a ponta (Java Spring Boot, Next.js, Node.js e nuvem AWS), pesquisa os impactos de algoritmos de triagem automatizada (Gupy, Kenoby, Workable) e projeta orientações que simplificam a empregabilidade no Brasil. Autor e articulista convidado em portais de referência em Recursos Humanos e Carreira, incluindo o portal RH Pra Você (Grupo TopRH), alia visão computacional e desenho de processos para orientar profissionais de todos os níveis a superarem barreiras tecnológicas nos processos seletivos.",
    metaDescription: "Conheça Genildo Burgos, pesquisador de ergonomia digital, especialista em sistemas ATS e editor do Applin. Artigos práticos e análises de mercado.",
    shortBio: "Pesquisador de ergonomia digital, especialista em sistemas ATS e editor do Applin. Articulista convidado no RH Pra Você (Grupo TopRH).",
    image: "/testimonials/prova-applin/Genildo-Burgos-Analista-De-Automacao.png",
    sameAs: [
      "https://www.linkedin.com/in/genildo-burgos/",
      "https://github.com/genildoburgos",
      "https://medium.com/@genildob",
      "https://substack.com/@genildoburgos",
      "https://x.com/GenildoBurgos_",
      "https://gnldburgos925952.jusbrasil.com.br/",
      "https://applin.com.br/politica-editorial",
      "https://rhpravoce.com.br/colab/erros-em-curriculos-no-ats-e-triagem-por-ia",
      "https://www.tabnews.com.br/genildoburgos",
    ],
    knowsAbout: [
      "Sistemas ATS e Algoritmos de Recrutamento",
      "Ergonomia Digital e Acessibilidade",
      "Formatação de Currículo para IA",
      "Engenharia de Software e Nuvem AWS",
      "Mercado de Trabalho e Empregabilidade",
    ],
    socialLinks: [
      { label: "LinkedIn", href: "https://www.linkedin.com/in/genildo-burgos/" },
      { label: "GitHub", href: "https://github.com/genildoburgos" },
      { label: "TabNews", href: "https://www.tabnews.com.br/genildoburgos" },
      { label: "Medium", href: "https://medium.com/@genildob" },
      { label: "Substack", href: "https://substack.com/@genildoburgos" },
      { label: "X", href: "https://x.com/GenildoBurgos_" },
      { label: "Jusbrasil", href: "https://gnldburgos925952.jusbrasil.com.br/" },
    ],
  },
  {
    id: "applin-editorial",
    slug: "applin-editorial",
    name: "Applin Editorial",
    type: "Organization",
    jobTitle: "Redação e Núcleo de Pesquisa em Empregabilidade",
    bio: "A equipe editorial do Applin é composta por pesquisadores e analistas dedicados à apuração factual e produção independente de guias práticos sobre empregabilidade, tecnologia ATS e mercado de trabalho no Brasil. Nossos materiais são fundamentados em dados públicos e normas do Ministério do Trabalho e Emprego (MTE) e passam por revisão humana rigorosa.",
    metaDescription: "Guias práticos, tutoriais de currículo para sistemas ATS e análises do mercado de trabalho elaborados pela equipe editorial especializada do Applin.",
    shortBio: "Redação do Applin especializada em carreira, sistemas ATS e mercado de trabalho.",
    image: "/images/logo-full.png",
    sameAs: [
      "https://applin.com.br",
      "https://applin.com.br/politica-editorial",
      "https://applin.com.br/politica-de-correcoes",
      "https://www.linkedin.com/in/genildoburgos/",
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
      { label: "LinkedIn", href: "https://www.linkedin.com/in/genildoburgos/" },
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
] as const;

export const EDITORIAL_AUTHORS_BY_SLUG: Readonly<Record<string, EditorialAuthorEntity>> =
  Object.fromEntries(EDITORIAL_AUTHORS.map((author) => [author.slug, author]));

export const DEFAULT_AUTHOR =
  EDITORIAL_AUTHORS.find((a) => a.slug === "applin-editorial") || EDITORIAL_AUTHORS[0];

/**
 * Normaliza uma string de nome em slug URL-friendly
 */
export function normalizeAuthorSlug(rawName: string): string {
  const slug = rawName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (
    slug === "equipe-editorial-applin" ||
    slug === "equipe-editorial" ||
    slug === "redacao-applin" ||
    slug === "redacao"
  ) {
    return "applin-editorial";
  }
  return slug;
}

/**
 * Resolve a entidade do autor cadastrada ou gera uma representação segura e estável
 */
export function resolveAuthorEntity(authorNameOrSlug?: string | null): EditorialAuthorEntity {
  if (!authorNameOrSlug) return DEFAULT_AUTHOR;

  const normalized = normalizeAuthorSlug(authorNameOrSlug);
  if (
    normalized === "applin-editorial" ||
    normalized === "equipe-editorial-applin" ||
    normalized === "equipe-editorial" ||
    normalized === "redacao-applin" ||
    normalized === "redacao"
  ) {
    return DEFAULT_AUTHOR;
  }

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
    type: "Organization",
    jobTitle: "Redação e Núcleo de Pesquisa em Empregabilidade",
    bio: `Equipe editorial especializada em carreira e mercado de trabalho. Produz análises e orientações práticas para candidatos e profissionais no Blog Applin.`,
    metaDescription: `Confira todos os artigos e guias práticos publicados por ${safeName} no Blog Applin sobre currículo, carreira e empregabilidade no mercado.`,
    shortBio: `Redação especializada do Blog Applin.`,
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
