import { describe, expect, it } from "vitest";
import {
  paginateItems,
  buildPaginatedMetadata,
  POSTS_PER_PAGE_RECENTES,
  POSTS_PER_PAGE_HUB,
} from "./pagination";

describe("editorial pagination helpers", () => {
  it("correctly calculates pagination for recent articles", () => {
    const dummyItems = Array.from({ length: 45 }, (_, i) => ({ id: i + 1 }));
    const page1 = paginateItems(dummyItems, 1, POSTS_PER_PAGE_RECENTES);

    expect(page1.totalItems).toBe(45);
    expect(page1.totalPages).toBe(4);
    expect(page1.currentPage).toBe(1);
    expect(page1.items).toHaveLength(12);
    expect(page1.items[0]).toEqual({ id: 1 });
    expect(page1.items[11]).toEqual({ id: 12 });

    const page4 = paginateItems(dummyItems, 4, POSTS_PER_PAGE_RECENTES);
    expect(page4.currentPage).toBe(4);
    expect(page4.items).toHaveLength(9);
    expect(page4.items[0]).toEqual({ id: 37 });
    expect(page4.items[8]).toEqual({ id: 45 });
  });

  it("handles boundary pages and empty lists gracefully", () => {
    const empty = paginateItems([], 1, 10);
    expect(empty.totalItems).toBe(0);
    expect(empty.totalPages).toBe(1);
    expect(empty.currentPage).toBe(1);
    expect(empty.items).toHaveLength(0);

    const items = [{ id: 1 }, { id: 2 }];
    const clampedOver = paginateItems(items, 999, 10);
    expect(clampedOver.currentPage).toBe(1);

    const clampedUnder = paginateItems(items, 0, 10);
    expect(clampedUnder.currentPage).toBe(1);
  });

  it("builds consistent SEO metadata for paginated pages", () => {
    const metaPage1 = buildPaginatedMetadata({
      title: "Publicações recentes",
      description: "Arquivo do Blog Applin",
      canonicalPath: "/blog/recentes",
      page: 1,
      totalPages: 4,
    });

    expect(metaPage1.title).toBe("Publicações recentes | Blog Applin");
    expect(metaPage1.alternates?.canonical).toBe(
      "https://applin.com.br/blog/recentes"
    );
    expect(metaPage1.robots).toMatchObject({
      index: true,
      follow: true,
    });

    const metaPage2 = buildPaginatedMetadata({
      title: "Publicações recentes",
      description: "Arquivo do Blog Applin",
      canonicalPath: "/blog/recentes/page/2",
      page: 2,
      totalPages: 4,
    });

    expect(metaPage2.title).toBe(
      "Publicações recentes — Página 2 de 4 | Blog Applin"
    );
    expect(metaPage2.alternates?.canonical).toBe(
      "https://applin.com.br/blog/recentes/page/2"
    );
  });

  it("defines appropriate page size constants", () => {
    expect(POSTS_PER_PAGE_RECENTES).toBe(12);
    expect(POSTS_PER_PAGE_HUB).toBe(8);
  });
});
