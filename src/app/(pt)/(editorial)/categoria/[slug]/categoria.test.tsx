import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import EditorialClusterPage, { generateMetadata } from "./page";
import {
  EDITORIAL_CLUSTERS,
  getAllEditorialClusterSlugs,
} from "@/lib/editorial/editorialClusters";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";

describe("Editorial Cluster Pages (/categoria/[slug])", () => {
  it("exposes all 6 editorial clusters with non-empty published articles", () => {
    const slugs = getAllEditorialClusterSlugs();
    expect(slugs).toEqual([
      "carreira",
      "mercado-e-dados",
      "oficios-e-curriculo",
      "maturidade-50",
      "negocios-e-mei",
      "direitos-e-dinheiro",
    ]);

    const published = blogPostsFromRegistry.filter(
      (p) => p.status === "published" && p.locale === "pt-BR"
    );

    for (const cluster of EDITORIAL_CLUSTERS) {
      const matched = published.filter((p) => cluster.match(p));
      expect(matched.length).toBeGreaterThan(0);
    }
  });

  it("generates indexable metadata with canonical URL for each cluster", async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ slug: "carreira" }),
    });
    expect(meta.title).toContain("Carreira & Recolocação");
    expect(meta.alternates?.canonical).toBe("https://applin.com.br/categoria/carreira");
  });

  it("renders cluster hero, search bar, and filtered articles", async () => {
    const html = renderToStaticMarkup(
      await EditorialClusterPage({ params: Promise.resolve({ slug: "maturidade-50" }) })
    );
    expect(html).toContain("Maturidade 45+ e 50+");
    expect(html).toContain("Buscar guia para 45+ e 50+");
  });
});
