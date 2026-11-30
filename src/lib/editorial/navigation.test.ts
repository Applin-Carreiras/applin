import { describe, expect, it } from "vitest";
import { BLOG_HUBS, CLUSTER_TO_HUB } from "./hubs";
import { BLOG_NAVIGATION, HEADER_CLUSTER_LINKS, MAIN_NAV_LINKS, MOBILE_DRAWER_LINKS } from "./navigation";
import { blogPostsFromRegistry } from "./registry";
import { EDITORIAL_SECTIONS } from "./taxonomy";

describe("editorial navigation", () => {
  it("configures the six canonical editorial sections", () => {
    expect(EDITORIAL_SECTIONS).toHaveLength(6);
    expect(BLOG_NAVIGATION.map((item) => item.href)).toEqual(EDITORIAL_SECTIONS.map((section) => `/${section.slug}`));
    expect(BLOG_NAVIGATION.every(({ label, href }) => Boolean(label && href))).toBe(true);
  });

  it("configures direct main navigation links with valid routes", () => {
    expect(MAIN_NAV_LINKS.length).toBeGreaterThanOrEqual(4);
    expect(MAIN_NAV_LINKS.map((item) => item.href)).toContain("/");
    expect(MAIN_NAV_LINKS.map((item) => item.href)).toContain("/#feed-artigos");
    expect(MAIN_NAV_LINKS.map((item) => item.href)).toContain("/ferramentas");
    expect(MAIN_NAV_LINKS.map((item) => item.href)).toContain("/salvos");
    expect(MAIN_NAV_LINKS.map((item) => item.href)).not.toContain("/contato-redacao");
    expect(MAIN_NAV_LINKS.map((item) => item.href)).not.toContain("/recursos-gratuitos");
  });

  it("configures mobile drawer links without institutional footer-only routes", () => {
    const paths = MOBILE_DRAWER_LINKS.map((item) => item.href);
    expect(paths).toContain("/");
    expect(paths).toContain("/#feed-artigos");
    expect(paths).toContain("/ferramentas");
    expect(paths).toContain("/salvos");
    expect(paths).not.toContain("/ajuda");
    expect(paths).not.toContain("/politica-editorial");
    expect(paths).not.toContain("/contato-redacao");
    expect(paths).not.toContain("/recursos-gratuitos");
  });

  it("exposes editorial clusters for header subnav and drawer", () => {
    expect(HEADER_CLUSTER_LINKS).toHaveLength(6);
    expect(HEADER_CLUSTER_LINKS.every((item) => item.href.startsWith("/"))).toBe(true);

    const guiasNav = MAIN_NAV_LINKS.find((item) => item.label === "Guias & Artigos");
    expect(guiasNav?.subItems?.length).toBeGreaterThanOrEqual(5);
    const applinLeNav = MAIN_NAV_LINKS.find((item) => item.label === "Applin Lê");
    expect(applinLeNav?.subItems?.length).toBeGreaterThanOrEqual(3);
  });

  it("associates every published article cluster with a valid hub", () => {
    const ids = new Set(BLOG_HUBS.map((hub) => hub.id));
    for (const post of blogPostsFromRegistry.filter((post) => post.status === "published")) {
      expect(ids.has(CLUSTER_TO_HUB[post.cluster])).toBe(true);
    }
  });
});
