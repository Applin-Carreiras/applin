import { describe, expect, it } from "vitest";
import { BLOG_HUBS, CLUSTER_TO_HUB } from "./hubs";
import {
  AVAILABLE_SERVICES,
  BLOG_NAVIGATION,
  HEADER_CLUSTER_LINKS,
  MAIN_NAV_LINKS,
  MOBILE_DRAWER_LINKS,
  getPrimaryNavigation,
} from "./navigation";
import { blogPostsFromRegistry } from "./registry";
import { EDITORIAL_SECTIONS } from "./taxonomy";

describe("editorial navigation (Applin 3.0)", () => {
  it("configures the six canonical editorial sections", () => {
    expect(EDITORIAL_SECTIONS).toHaveLength(6);
    expect(BLOG_NAVIGATION.map((item) => item.href)).toEqual(
      EDITORIAL_SECTIONS.map((section) => `/${section.slug}`),
    );
    expect(
      BLOG_NAVIGATION.every(({ label, href }) => Boolean(label && href)),
    ).toBe(true);
  });

  it("prioritizes Ofícios & Currículo and Direitos & Dinheiro at the top of Guias", () => {
    expect(HEADER_CLUSTER_LINKS).toHaveLength(6);
    expect(HEADER_CLUSTER_LINKS[0].href).toBe("/oficios-e-curriculo");
    expect(HEADER_CLUSTER_LINKS[1].href).toBe("/direitos-e-dinheiro");
  });

  it("builds a single unified tree for desktop and mobile without Services during pilot", () => {
    const pilotTree = getPrimaryNavigation(false);
    expect(pilotTree.map((item) => item.id)).toEqual([
      "guias",
      "noticias",
      "profissoes-e-salarios",
    ]);

    const guias = pilotTree.find((item) => item.id === "guias");
    expect(guias?.subItems?.map((sub) => sub.href)).toContain("/blog/recentes");
    expect(guias?.subItems?.map((sub) => sub.href)).toContain("/videos");
    expect(guias?.subItems?.map((sub) => sub.href)).toContain("/podcasts");
    expect(guias?.subItems?.map((sub) => sub.href)).toContain("/web-stories");

    const noticias = pilotTree.find((item) => item.id === "noticias");
    expect(noticias?.href).toBe("/noticias");
    expect(noticias?.subItems).toBeUndefined();

    const profissoes = pilotTree.find(
      (item) => item.id === "profissoes-e-salarios",
    );
    expect(profissoes?.subItems?.map((sub) => sub.href)).toEqual([
      "/profissoes",
      "/ferramentas/consulta-cbo",
      "/ferramentas/comparador-profissoes",
      "/indicadores",
    ]);
  });

  it("exposes Services group only when promotion is enabled and omits catalog link with 1 service", () => {
    const commercialTree = getPrimaryNavigation(true);
    const servicos = commercialTree.find((item) => item.id === "servicos");
    expect(servicos).toBeDefined();
    expect(servicos?.label).toBe("Serviços");
    expect(servicos?.subItems).toHaveLength(AVAILABLE_SERVICES.length);
    expect(servicos?.subItems?.[0]).toMatchObject({
      label: "Analisar currículo",
      href: "/servicos/analisar-curriculo",
      description: "Prévia grátis e análise completa paga",
    });
    expect(
      servicos?.subItems?.some((sub) => sub.label.includes("Ver todos os serviços")),
    ).toBe(false);
  });

  it("keeps MAIN_NAV_LINKS and MOBILE_DRAWER_LINKS free of footer-only routes", () => {
    expect(MAIN_NAV_LINKS.map((item) => item.href)).toContain("/");
    expect(MAIN_NAV_LINKS.map((item) => item.href)).toContain("/ferramentas");
    expect(MAIN_NAV_LINKS.map((item) => item.href)).toContain("/salvos");
    expect(MAIN_NAV_LINKS.map((item) => item.href)).not.toContain("/contato-redacao");
    expect(MAIN_NAV_LINKS.map((item) => item.href)).not.toContain("/recursos-gratuitos");

    const drawerPaths = MOBILE_DRAWER_LINKS.map((item) => item.href);
    expect(drawerPaths).not.toContain("/ajuda");
    expect(drawerPaths).not.toContain("/politica-editorial");
    expect(drawerPaths).not.toContain("/contato-redacao");
  });

  it("associates every published article cluster with a valid hub", () => {
    const ids = new Set(BLOG_HUBS.map((hub) => hub.id));
    for (const post of blogPostsFromRegistry.filter(
      (post) => post.status === "published",
    )) {
      expect(ids.has(CLUSTER_TO_HUB[post.cluster])).toBe(true);
    }
  });
});
