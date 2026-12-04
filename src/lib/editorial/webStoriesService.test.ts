import { describe, expect, it } from "vitest";
import type { WebStoryRecord } from "./webStories";
import { filterWebStoriesForSection, findWebStoryForPost } from "./webStoriesService";

function makeStory(slug: string, sourceSlug?: string, outlinkUrl?: string): WebStoryRecord {
  return {
    slug,
    title: `Story ${slug}`,
    description: "Descrição",
    status: "published",
    locale: "pt-BR",
    category: "Carreira",
    authorName: "Applin Editorial",
    sourceSlug,
    sourceType: "article",
    posterPortraitUrl: `https://cdn.applin.com.br/web-stories/${slug}/poster-3x4.webp`,
    outlinkUrl: outlinkUrl || `https://applin.com.br/blog/${sourceSlug || slug}`,
    outlinkLabel: "Ler matéria completa",
    slides: [],
    publishedAt: "2026-12-03T12:00:00.000Z",
    updatedAt: "2026-12-03T12:00:00.000Z",
  };
}

describe("webStoriesService", () => {
  it("filtra Web Stories pertinentes à seção via sourceSlug e outlinkUrl respeitando o limite", () => {
    const stories = [
      makeStory("s1", "guia-cnh"),
      makeStory("s2", "outro-tema"),
      makeStory("s3", "noticia-piso", "https://applin.com.br/noticias/direitos-e-dinheiro/noticia-piso"),
      makeStory("s4", "guia-clt"),
    ];

    const filtered = filterWebStoriesForSection(
      stories,
      [{ slug: "guia-cnh" }, { slug: "guia-clt" }],
      "direitos-e-dinheiro",
      2,
    );

    expect(filtered.map((s) => s.slug)).toEqual(["s1", "s3"]);
  });

  it("retorna array vazio quando não há Stories na seção", () => {
    const stories = [makeStory("s1", "guia-cnh")];
    const filtered = filterWebStoriesForSection(stories, [{ slug: "outro-artigo" }], "maturidade-50", 4);
    expect(filtered).toEqual([]);
  });

  it("encontra Web Story vinculado ao post pelo sourceSlug ou slug", () => {
    const stories = [makeStory("story-whatsapp", "como-enviar-curriculo-pelo-whatsapp")];
    expect(findWebStoryForPost(stories, "como-enviar-curriculo-pelo-whatsapp")?.slug).toBe("story-whatsapp");
    expect(findWebStoryForPost(stories, "inexistente")).toBeUndefined();
  });
});
