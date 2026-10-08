import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogArchiveGrid from "@/components/blog/BlogArchiveGrid";
import StructuredData from "@/components/seo/StructuredData";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import { BLOG_SITE_URL, getBlogAuthorSlug, getBlogAuthorUrl, getBlogAuthors, getBlogPostsByAuthor, getPublishedBlogPosts } from "@/lib/seo/blog";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";
import FloatingAction from "@/components/common/FloatingAction";

export const dynamicParams = false;
const EDITORIAL_TEAM_SLUG = "equipe-editorial-applin";
const GENILDO_SLUG = "genildo-burgos";

export function generateStaticParams() {
  return [
    ...getBlogAuthors().map((author) => ({ author: getBlogAuthorSlug(author) })),
    { author: EDITORIAL_TEAM_SLUG },
  ];
}

export async function generateMetadata({ params }: { params: Promise<{ author: string }> }): Promise<Metadata> {
  const { author } = await params;
  const isEditorialTeam = author === EDITORIAL_TEAM_SLUG;
  const posts = getBlogPostsByAuthor(author);
  const name = posts[0]?.authorName;
  const canonical = isEditorialTeam
    ? `${BLOG_SITE_URL}/autor/${EDITORIAL_TEAM_SLUG}`
    : name ? `${BLOG_SITE_URL}${getBlogAuthorUrl(name)}` : `${BLOG_SITE_URL}/autor/${author}`;
  const title = isEditorialTeam
    ? "Equipe Editorial Applin | Autoria"
    : name ? `${name} | Autoria | Blog Applin` : "Autor não encontrado | Blog Applin";
  const description = isEditorialTeam
    ? "Conheça a Equipe Editorial Applin e acesse conteúdos revisados sobre currículo, carreira e empregabilidade."
    : name ? `Artigos de ${name} sobre currículo, carreira e empregabilidade.` : "Autor não encontrado no Blog Applin.";
  const canIndex = isEditorialTeam || Boolean(name);
  return {
    metadataBase: new URL(BLOG_SITE_URL),
    title,
    description,
    alternates: { canonical },
    robots: {
      index: canIndex,
      follow: true,
      googleBot: {
        index: canIndex,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      type: isEditorialTeam ? "website" : "profile",
      siteName: "Applin",
      locale: "pt_BR",
      images: [{ url: `${BLOG_SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [`${BLOG_SITE_URL}/opengraph-image`] },
  };
}

export default async function BlogAuthorPage({ params }: { params: Promise<{ author: string }> }) {
  const { author } = await params;
  const isEditorialTeam = author === EDITORIAL_TEAM_SLUG;
  const livePosts = await fetchLiveEditorialPosts();
  const posts = isEditorialTeam
    ? getPublishedBlogPosts("pt-BR", livePosts)
    : getBlogPostsByAuthor(author, "pt-BR", livePosts);
  const name = posts[0]?.authorName;
  if (!isEditorialTeam && !name) notFound();

  const isGenildo = author === GENILDO_SLUG;
  const pageName = isEditorialTeam ? "Equipe Editorial Applin" : name;
  const pageUrl = `${BLOG_SITE_URL}/autor/${author}`;

  const entitySchema = isEditorialTeam
    ? {
      "@type": "Organization",
      name: "Equipe Editorial Applin",
      url: pageUrl,
      sameAs: [
        "https://applin.com.br",
        "https://github.com/genildoburgos"
      ],
      knowsAbout: [
        "Currículo",
        "Empregabilidade",
        "Mercado de trabalho",
        "Concursos públicos"
      ]
    }
    : isGenildo ? {
      "@type": "Person",
      name: "Genildo Burgos",
      jobTitle: "Editor Responsável e Desenvolvedor",
      url: `${BLOG_SITE_URL}${getBlogAuthorUrl(name ?? "Genildo Burgos")}`,
      sameAs: [
        "https://www.linkedin.com/in/genildoburgos",
        "https://github.com/genildoburgos"
      ],
      knowsAbout: [
        "Recrutamento e Seleção",
        "Concursos Públicos",
        "Triagem de Currículos e ATS",
        "Tecnologia e Engenharia de Software"
      ]
    } : {
      "@type": "Person",
      name: pageName,
      url: pageUrl,
      sameAs: ["https://www.linkedin.com/in/genildoburgos/"] // Fallback
    };

  return (
    <div className="editorial flex min-h-screen flex-col bg-[var(--editorial-bg)] text-[var(--editorial-body-text)]">
      <RootHeader variant="blog" />
      <StructuredData data={{ "@context": "https://schema.org", "@type": "ProfilePage", url: pageUrl, mainEntity: entitySchema, inLanguage: "pt-BR" }} />
      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-16 md:py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Autoria</p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-[var(--editorial-body-text)] md:text-5xl">{pageName}</h1>
        {isGenildo && (
          <h2 className="mt-2 text-xl text-muted-foreground">Editor Responsável e Desenvolvedor</h2>
        )}
        {isEditorialTeam && (
          <h2 className="mt-2 text-xl text-muted-foreground">Conteúdo editorial validado em português do Brasil</h2>
        )}
        <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
          {isEditorialTeam
            ? "A Equipe Editorial Applin produz e revisa conteúdos com foco em currículo, carreira e empregabilidade para o público do Brasil. Os materiais seguem critérios editoriais, linguagem clara e atualização contínua."
            : isGenildo
            ? "Genildo Burgos é desenvolvedor de software, pesquisador de produto e especialista em tecnologia de recrutamento. Com forte atuação em engenharia de software e análise de sistemas ATS, busca democratizar o acesso à informação sobre o mercado de trabalho e concursos públicos."
            : "Conteúdos práticos para preparar currículos mais claros e tomar decisões melhores na carreira."}
        </p>
        
        {isGenildo && (
          <div className="mt-6 flex gap-4 text-sm font-semibold">
            <a href="https://www.linkedin.com/in/genildoburgos" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">LinkedIn</a>
            <a href="https://github.com/genildoburgos" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">GitHub</a>
          </div>
        )}

        <div className="mt-12 border-t border-[var(--editorial-border)] pt-8">
          <h3 className="text-2xl font-bold tracking-tight text-[var(--editorial-body-text)]">{isEditorialTeam ? "Publicações da equipe editorial" : `Artigos de ${pageName}`}</h3>
          <p className="mt-2 text-sm text-muted-foreground">{posts.length} {posts.length === 1 ? "publicação" : "publicações"}</p>
          <div className="mt-8"><BlogArchiveGrid posts={posts} /></div>
        </div>
      </main>
      <Footer />
      <FloatingAction mode="top" />
    </div>
  );
}
