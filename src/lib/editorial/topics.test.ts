import { describe, expect, it } from "vitest";
import {
  normalizeTopicSlug,
  getTopicUrl,
  getPublishedTopics,
  resolveTopicDisplayName,
  getBlogPostsByTopic,
} from "./topics";
import type { BlogPost, BlogPostSlug } from "@/lib/seo/blog";

describe("editorial topic taxonomy helpers", () => {
  it("normalizes topic strings into safe URL slugs", () => {
    expect(normalizeTopicSlug("Currículo ATS")).toBe("curriculo-ats");
    expect(normalizeTopicSlug("Inteligência Artificial & Carreira")).toBe("inteligencia-artificial-carreira");
    expect(normalizeTopicSlug("  #bicos no currículo  ")).toBe("bicos-no-curriculo");
    expect(normalizeTopicSlug("transição de carreira - 40+")).toBe("transicao-de-carreira-40");
    expect(normalizeTopicSlug("")).toBe("");
  });

  it("builds consistent topic URLs", () => {
    expect(getTopicUrl("Currículo ATS")).toBe("/topico/curriculo-ats");
    expect(getTopicUrl("bicos no currículo")).toBe("/topico/bicos-no-curriculo");
  });

  it("extracts and counts published topics from post collection", () => {
    const mockPosts = [
      {
        slug: "post-1" as BlogPostSlug,
        status: "published",
        locale: "pt-BR",
        tags: ["currículo", "entrevista", "ATS"],
      },
      {
        slug: "post-2" as BlogPostSlug,
        status: "published",
        locale: "pt-BR",
        tags: ["Currículo", "carreira"],
      },
      {
        slug: "post-3" as BlogPostSlug,
        status: "draft",
        locale: "pt-BR",
        tags: ["rascunho-tag"],
      },
    ] as unknown as readonly BlogPost[];

    const topics = getPublishedTopics("pt-BR", mockPosts);
    expect(topics).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ slug: "curriculo", count: 2 }),
        expect.objectContaining({ slug: "entrevista", count: 1 }),
        expect.objectContaining({ slug: "ats", count: 1 }),
        expect.objectContaining({ slug: "carreira", count: 1 }),
      ])
    );
    expect(topics.some((t) => t.slug === "rascunho-tag")).toBe(false);
  });

  it("resolves display names with original casing or humanized fallback", () => {
    const mockPosts = [
      {
        slug: "post-1" as BlogPostSlug,
        status: "published",
        locale: "pt-BR",
        tags: ["Transição de Carreira"],
      },
    ] as unknown as readonly BlogPost[];

    expect(resolveTopicDisplayName("transicao-de-carreira", mockPosts)).toBe("Transição de Carreira");
    expect(resolveTopicDisplayName("inteligencia-artificial", [])).toBe("Inteligencia Artificial");
  });

  it("filters blog posts by topic slug accurately", () => {
    const mockPosts = [
      {
        slug: "artigo-a" as BlogPostSlug,
        status: "published",
        locale: "pt-BR",
        tags: ["saúde mental", "burnout"],
      },
      {
        slug: "artigo-b" as BlogPostSlug,
        status: "published",
        locale: "pt-BR",
        tags: ["Saúde Mental", "trabalho remoto"],
      },
      {
        slug: "artigo-c" as BlogPostSlug,
        status: "published",
        locale: "pt-BR",
        tags: ["vendas"],
      },
    ] as unknown as readonly BlogPost[];

    const results = getBlogPostsByTopic("saude-mental", "pt-BR", mockPosts);
    expect(results).toHaveLength(2);
    expect(results.map((p) => p.slug)).toEqual(["artigo-a", "artigo-b"]);

    const empty = getBlogPostsByTopic("inexistente", "pt-BR", mockPosts);
    expect(empty).toHaveLength(0);
  });
});
