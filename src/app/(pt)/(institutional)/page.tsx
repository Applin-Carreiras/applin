import type { Metadata } from "next";
import InstitutionalLandingClient, { EDITORIAL_PORTAL_FAQ } from "./InstitutionalLandingClient";
import StructuredData, { buildInstitutionalHomeStructuredData } from "@/components/seo/StructuredData";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";

export const revalidate = 3600;

const title = "Applin — Guias Práticos de Currículo e Emprego";
const description =
  "Modelos práticos de currículo, mensagens para WhatsApp e orientações para profissionais maduros, autônomos e ofícios essenciais.";

export const metadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title,
  description,
  alternates: { canonical: "https://applin.com.br/" },
  openGraph: {
    title,
    description,
    url: "https://applin.com.br/",
    type: "website",
    siteName: "Applin",
    locale: "pt_BR",
    images: [{ url: "https://applin.com.br/opengraph-image", width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://applin.com.br/opengraph-image"],
  },
  robots: { index: true, follow: true },
};

interface HomePageProps {
  searchParams?: Promise<{ categoria?: string; pagina?: string; ordem?: string }>;
}

export default async function HomePage(props: HomePageProps) {
  const searchParams = props.searchParams ? await props.searchParams : undefined;

  let livePosts: readonly BlogRegistryPost[];
  try {
    livePosts = (await fetchLiveEditorialPosts()) as readonly BlogRegistryPost[];
  } catch {
    livePosts = blogPostsFromRegistry as readonly BlogRegistryPost[];
  }

  return (
    <>
      <StructuredData data={buildInstitutionalHomeStructuredData(EDITORIAL_PORTAL_FAQ)} />
      <InstitutionalLandingClient posts={livePosts} searchParams={searchParams} />
    </>
  );
}
