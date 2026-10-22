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
    jobTitle: "Editor Responsável e Desenvolvedor",
    bio: "Genildo Burgos é desenvolvedor de software, pesquisador de produto e especialista em tecnologia de recrutamento. Com forte atuação em engenharia de software e análise de sistemas ATS, busca democratizar o acesso à informação sobre o mercado de trabalho e processos seletivos.",
    metaDescription: "Artigos e guias de Genildo Burgos sobre tecnologia de recrutamento, sistemas ATS e estratégias comprovadas para criar currículos aprovados no mercado.",
    shortBio: "Criador do Applin e especialista em tecnologia de recrutamento e sistemas ATS.",
    image: `${SITE_URL}/testimonials/prova-applin/Genildo-Burgos-Analista-De-Automacao.png`,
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
    id: "equipe-editorial-applin",
    slug: "equipe-editorial-applin",
    name: "Equipe Editorial Applin",
    type: "Organization",
    jobTitle: "Redação e Curadoria Editorial",
    bio: "A Equipe Editorial Applin produz e revisa conteúdos com foco em currículo, carreira e empregabilidade para o público do Brasil. Os materiais seguem critérios editoriais, linguagem clara e atualização contínua.",
    metaDescription: "Guias práticos, análises de empregabilidade e tutoriais da Equipe Editorial Applin para ajudar você a conquistar sua vaga ideal no mercado de trabalho.",
    shortBio: "Equipe responsável por guias, tutoriais e notícias sobre empregabilidade no Applin.",
    image: `${SITE_URL}/images/logo-full.png`,
    sameAs: [
      "https://applin.com.br",
      "https://github.com/genildoburgos",
    ],
    knowsAbout: [
      "Currículo",
      "Empregabilidade",
      "Mercado de trabalho",
      "Processos seletivos",
    ],
    socialLinks: [
      { label: "Site", href: "https://applin.com.br" },
      { label: "GitHub", href: "https://github.com/genildoburgos" },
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
    jobTitle: "Autor Convidado / Redação Applin",
    bio: `Conteúdos práticos preparados por ${safeName} para orientar candidatos e profissionais no Blog Applin.`,
    metaDescription: `Confira todos os artigos e guias práticos publicados por ${safeName} no Blog Applin sobre currículo, carreira e empregabilidade no mercado.`,
    shortBio: `Conteúdos práticos preparados por ${safeName}.`,
    image: `${SITE_URL}/images/logo-full.png`,
    sameAs: [`${SITE_URL}/autor/${normalized}`],
    knowsAbout: ["Currículo", "Carreira", "Empregabilidade"],
  };
}
