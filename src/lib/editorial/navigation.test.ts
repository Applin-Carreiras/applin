import { describe, expect, it } from "vitest";
import { BLOG_HUBS, CLUSTER_TO_HUB } from "./hubs";
import { BLOG_NAVIGATION, MAIN_NAV_LINKS, MOBILE_DRAWER_LINKS } from "./navigation";
import { blogPostsFromRegistry } from "./registry";

describe("editorial navigation", () => {
  it("configures exactly five hubs and derives navigation from them", () => {
    expect(BLOG_HUBS).toHaveLength(5);
    expect(BLOG_NAVIGATION.map((item) => item.href)).toEqual(BLOG_HUBS.map((hub) => hub.path));
    expect(BLOG_NAVIGATION.every(({ label, href }) => Boolean(label && href))).toBe(true);
  });

  it("configures direct main navigation links with valid routes", () => {
    expect(MAIN_NAV_LINKS.length).toBeGreaterThanOrEqual(3);
    expect(MAIN_NAV_LINKS.map((item) => item.href)).toContain("/");
    expect(MAIN_NAV_LINKS.map((item) => item.href)).toContain("/#feed-artigos");
    expect(MAIN_NAV_LINKS.map((item) => item.href)).toContain("/salvos");
    expect(MAIN_NAV_LINKS.map((item) => item.href)).not.toContain("/contato-redacao");
    expect(MAIN_NAV_LINKS.map((item) => item.href)).not.toContain("/recursos-gratuitos");
  });

  it("configures mobile drawer links with institutional routes", () => {
    const paths = MOBILE_DRAWER_LINKS.map((item) => item.href);
    expect(paths).toContain("/");
    expect(paths).toContain("/#feed-artigos");
    expect(paths).toContain("/salvos");
    expect(paths).toContain("/ajuda");
    expect(paths).toContain("/politica-editorial");
    expect(paths).not.toContain("/contato-redacao");
    expect(paths).not.toContain("/recursos-gratuitos");
  });

  it("associates every published article cluster with a valid hub", () => {
    const ids = new Set(BLOG_HUBS.map((hub) => hub.id));
    for (const post of blogPostsFromRegistry.filter((post) => post.status === "published")) {
      expect(ids.has(CLUSTER_TO_HUB[post.cluster])).toBe(true);
    }
  });
});
