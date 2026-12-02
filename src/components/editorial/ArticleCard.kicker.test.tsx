import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ArticleCard from "./ArticleCard";
import type { BlogRegistryPost } from "@/lib/editorial/registry";

const baseNews = {
  articleId: "escala-6x1-esocial-atualizacao-15-janeiro",
  slug: "escala-6x1-esocial-atualizacao-15-janeiro",
  status: "published",
  title: "Fim da escala 6x1",
  description: "Descrição",
  excerpt: "Resumo",
  type: "news",
  category: "Carreira & Nichos",
  section: "direitos-e-dinheiro",
  publishedSection: "direitos-e-dinheiro",
  cluster: "carreira",
  locale: "pt-BR",
  updatedAt: "2026-12-02T02:06:36.302Z",
} as unknown as BlogRegistryPost;

describe("ArticleCard kicker", () => {
  it("notícia mostra a editoria de publicação", () => {
    const html = renderToStaticMarkup(<ArticleCard article={baseNews} showImage={false} />);
    expect(html).toContain("Direitos &amp; Dinheiro");
    expect(html).not.toContain("Carreira &amp; Nichos");
  });

  it("guia mantém o rótulo derivado da categoria", () => {
    const guide = { ...baseNews, type: "guide", slug: "como-passar-na-gupy", category: "Gupy & Plataformas" } as unknown as BlogRegistryPost;
    const html = renderToStaticMarkup(<ArticleCard article={guide} showImage={false} />);
    expect(html).toContain("Currículo ATS");
  });
});
