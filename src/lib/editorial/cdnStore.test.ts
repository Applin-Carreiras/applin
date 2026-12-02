import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import {
  computeContentHash,
  extractOutboundLinks,
  fetchCdnEditorialIndex,
  fetchCdnArticleBySlug,
  publishArticleToCdn,
  removeArticleFromCdn,
  updateEditorialIndexWithRetry,
  fetchCdnMostReadSlugs,
  publishMostReadToCdn,
  fetchCdnWebStoriesIndex,
  fetchCdnWebStoryBySlug,
  publishWebStoryToCdn,
  IMMUTABLE_CACHE_CONTROL,
  INDEX_CACHE_CONTROL,
  PRIVATE_CACHE_CONTROL,
  type EditorialCdnIndex,
} from "./cdnStore";
import type { EditorialBlock } from "./editorial-ast";

function createBodyStream(jsonObj: unknown) {
  return {
    transformToString: async () => JSON.stringify(jsonObj),
  };
}

describe("cdnStore", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("computes deterministic 8-char content hashes", () => {
    const h1 = computeContentHash({ slug: "teste", title: "Titulo A" });
    const h2 = computeContentHash({ slug: "teste", title: "Titulo A" });
    const h3 = computeContentHash({ slug: "teste", title: "Titulo B" });

    expect(h1).toHaveLength(8);
    expect(h1).toBe(h2);
    expect(h1).not.toBe(h3);
  });

  it("extracts and deduplicates internal outbound links from AST blocks", () => {
    const blocks = [
      {
        type: "paragraph",
        text: "Veja o [guia ATS](/blog/curriculo-ats-o-que-e) e use a [calculadora](/ferramentas/calculadora-rescisao-clt#topo).",
      },
      {
        type: "paragraph",
        text: "Confira também [indicadores](/indicadores/salario-minimo) e novamente [guia ATS](/blog/curriculo-ats-o-que-e).",
      },
    ] as unknown as EditorialBlock[];

    const links = extractOutboundLinks(blocks);
    expect(links).toEqual([
      "/blog/curriculo-ats-o-que-e",
      "/ferramentas/calculadora-rescisao-clt",
      "/indicadores/salario-minimo",
    ]);
  });

  it("fetches index and resolves immutable article payload from CDN", async () => {
    const mockIndex: EditorialCdnIndex = {
      schemaVersion: 1,
      generatedAt: "2026-11-28T14:00:00.000Z",
      totalCount: 1,
      items: [
        {
          id: "art-1",
          slug: "guia-teste",
          type: "guide",
          status: "published",
          cluster: "carreira",
          category: "Carreira & Nichos",
          title: "Guia Teste",
          updatedAt: "2026-11-28T14:00:00.000Z",
          outboundLinks: [],
          contentHash: "abc12345",
          payloadPath: "editorial/published/guia-teste.abc12345.json",
        },
      ],
    };

    const mockArticle = {
      schemaVersion: 1,
      contentHash: "abc12345",
      slug: "guia-teste",
      title: "Guia Teste",
      status: "published",
      contentBlocks: [{ type: "paragraph", text: "Conteúdo completo." }],
    };

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockIndex,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockIndex,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockArticle,
      });

    vi.stubGlobal("fetch", fetchMock);

    const index = await fetchCdnEditorialIndex();
    expect(index?.totalCount).toBe(1);

    const article = await fetchCdnArticleBySlug("guia-teste");
    expect(article?.slug).toBe("guia-teste");
    expect(article?.contentHash).toBe("abc12345");
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("keeps the original news section in both published objects and rejects a conflicting update", async () => {
    const article = {
      slug: "noticia-nova", title: "Notícia nova", cluster: "carreira",
      type: "news" as const, status: "published", section: "carreira" as const,
    };
    const objects = new Map<string, string>();
    vi.spyOn(S3Client.prototype, "send").mockImplementation(async (command: unknown) => {
      if (command instanceof GetObjectCommand) {
        const body = objects.get(command.input.Key!) || JSON.stringify({ items: [] });
        return { ETag: '"catalog"', Body: createBodyStream(JSON.parse(body)) } as never;
      }
      if (command instanceof PutObjectCommand) objects.set(command.input.Key!, String(command.input.Body));
      return {} as never;
    });
    const options = { saveRevision: false, purgeCloudflare: false };
    await publishArticleToCdn(article, options);
    const reclassified = { ...article, section: "mercado-e-dados" as const, publishedSection: article.section };
    const result = await publishArticleToCdn(reclassified, options);
    const index = objects.get("editorial/index.json")!;
    expect(JSON.parse(index).items[0]).toMatchObject(reclassified);
    expect(JSON.parse(objects.get(result.payloadPath)!)).toMatchObject(reclassified);
    await expect(publishArticleToCdn({ ...reclassified, publishedSection: reclassified.section }, options))
      .rejects.toThrow("editoria de publicação");
    expect(objects.get("editorial/index.json")).toBe(index);
  });

  it("publishes revision, immutable payload, and updates index with If-Match ETag", async () => {
    const existingIndex: EditorialCdnIndex = {
      schemaVersion: 1,
      generatedAt: "2026-11-28T13:00:00.000Z",
      totalCount: 1,
      items: [
        {
          id: "art-1",
          slug: "guia-teste",
          type: "guide",
          status: "published",
          cluster: "carreira",
          category: "Carreira & Nichos",
          title: "Guia Teste Antigo",
          updatedAt: "2026-11-28T13:00:00.000Z",
          outboundLinks: [],
          contentHash: "oldhash1",
          payloadPath: "editorial/published/guia-teste.oldhash1.json",
        },
      ],
    };

    const sendMock = vi
      .spyOn(S3Client.prototype, "send")
      .mockImplementation(async (command: unknown) => {
        if (command instanceof GetObjectCommand) {
          return {
            ETag: '"etag-v1"',
            Body: createBodyStream(existingIndex),
          } as never;
        }
        return { ETag: '"etag-v2"' } as never;
      });

    const result = await publishArticleToCdn(
      {
        articleId: "art-1",
        slug: "guia-teste",
        title: "Guia Teste Novo",
        status: "published",
        type: "guide",
        cluster: "carreira",
        category: "Carreira & Nichos",
        contentBlocks: [
          {
            type: "paragraph",
            text: "Confira [ferramenta](/ferramentas/calculadora-salario-liquido-clt).",
          },
        ] as unknown as EditorialBlock[],
      },
      { purgeCloudflare: false }
    );

    expect(result.indexUpdated).toBe(true);
    expect(result.payloadPath).toBe(
      `editorial/published/guia-teste.${result.contentHash}.json`
    );
    expect(result.revisionPath).toMatch(/^editorial\/revisions\/guia-teste\//);

    const putCalls = sendMock.mock.calls
      .map((c) => c[0] as unknown)
      .filter((cmd): cmd is PutObjectCommand => cmd instanceof PutObjectCommand);

    expect(putCalls).toHaveLength(3);
    expect(putCalls[0].input.CacheControl).toBe(PRIVATE_CACHE_CONTROL);
    expect(putCalls[1].input.CacheControl).toBe(IMMUTABLE_CACHE_CONTROL);
    expect(putCalls[2].input.Key).toBe("editorial/index.json");
    expect(putCalls[2].input.CacheControl).toBe(INDEX_CACHE_CONTROL);
    expect(putCalls[2].input.IfMatch).toBe('"etag-v1"');

    const deleteCalls = sendMock.mock.calls
      .map((c) => c[0] as unknown)
      .filter(
        (cmd): cmd is DeleteObjectCommand => cmd instanceof DeleteObjectCommand
      );
    expect(deleteCalls).toHaveLength(1);
    expect(deleteCalls[0].input.Key).toBe(
      "editorial/published/guia-teste.oldhash1.json"
    );
  });

  it("retries index update when S3 returns PreconditionFailed (412)", async () => {
    const emptyIndex: EditorialCdnIndex = {
      schemaVersion: 1,
      generatedAt: "2026-11-28T13:00:00.000Z",
      totalCount: 0,
      items: [],
    };

    let putAttempt = 0;
    vi.spyOn(S3Client.prototype, "send").mockImplementation(
      async (command: unknown) => {
        if (command instanceof GetObjectCommand) {
          return {
            ETag: `"etag-${putAttempt}"`,
            Body: createBodyStream(emptyIndex),
          } as never;
        }
        if (command instanceof PutObjectCommand) {
          putAttempt++;
          if (putAttempt === 1) {
            const err = new Error("PreconditionFailed");
            err.name = "PreconditionFailed";
            throw err;
          }
          return { ETag: '"etag-final"' } as never;
        }
        return {} as never;
      }
    );

    const updated = await updateEditorialIndexWithRetry((curr) => ({
      ...curr,
      items: [
        {
          id: "n1",
          slug: "noticia-1",
          type: "news",
          status: "published",
          cluster: "carreira",
          category: "Carreira & Nichos",
          title: "Notícia 1",
          updatedAt: "2026-11-28T14:00:00.000Z",
          outboundLinks: [],
          contentHash: "11223344",
          payloadPath: "editorial/published/noticia-1.11223344.json",
        },
      ],
    }));

    expect(putAttempt).toBe(2);
    expect(updated.totalCount).toBe(1);
  });

  it("removes pruned article from CDN and reports inbound backlinks", async () => {
    const indexWithLinks: EditorialCdnIndex = {
      schemaVersion: 1,
      generatedAt: "2026-11-28T13:00:00.000Z",
      totalCount: 2,
      items: [
        {
          id: "a1",
          slug: "artigo-podado",
          type: "article",
          status: "published",
          cluster: "carreira",
          category: "Carreira & Nichos",
          title: "Artigo Podado",
          updatedAt: "2026-11-28T13:00:00.000Z",
          outboundLinks: [],
          contentHash: "aaaa1111",
          payloadPath: "editorial/published/artigo-podado.aaaa1111.json",
        },
        {
          id: "a2",
          slug: "artigo-ativo",
          type: "article",
          status: "published",
          cluster: "carreira",
          category: "Carreira & Nichos",
          title: "Artigo Ativo",
          updatedAt: "2026-11-28T13:00:00.000Z",
          outboundLinks: ["/blog/artigo-podado"],
          contentHash: "bbbb2222",
          payloadPath: "editorial/published/artigo-ativo.bbbb2222.json",
        },
      ],
    };

    const sendMock = vi
      .spyOn(S3Client.prototype, "send")
      .mockImplementation(async (command: unknown) => {
        if (command instanceof GetObjectCommand) {
          return {
            ETag: '"etag-1"',
            Body: createBodyStream(indexWithLinks),
          } as never;
        }
        return {} as never;
      });

    const res = await removeArticleFromCdn("artigo-podado", {
      purgeCloudflare: false,
    });

    expect(res.removed).toBe(true);
    expect(res.inboundBacklinks).toEqual(["artigo-ativo"]);

    const deleteCalls = sendMock.mock.calls
      .map((c) => c[0] as unknown)
      .filter(
        (cmd): cmd is DeleteObjectCommand => cmd instanceof DeleteObjectCommand
      );
    expect(deleteCalls).toHaveLength(1);
    expect(deleteCalls[0].input.Key).toBe(
      "editorial/published/artigo-podado.aaaa1111.json"
    );
  });

  it("publishes and fetches most-read slugs from CDN", async () => {
    const sendMock = vi
      .spyOn(S3Client.prototype, "send")
      .mockResolvedValue({ ETag: '"mr-etag"' } as never);

    const pubRes = await publishMostReadToCdn(["slug-1", "slug-2"], {
      purgeCloudflare: false,
    });
    expect(pubRes.key).toBe("editorial/most-read.json");
    expect(sendMock).toHaveBeenCalledTimes(1);

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          schemaVersion: 1,
          slugs: ["slug-1", "slug-2"],
          updatedAt: "2026-11-28T21:00:00.000Z",
        }),
      })
    );

    const slugs = await fetchCdnMostReadSlugs();
    expect(slugs).toEqual(["slug-1", "slug-2"]);
  });

  it("publishes and fetches Web Stories from CDN with immutable hash", async () => {
    const emptyStoriesIndex = {
      schemaVersion: 1,
      generatedAt: "2026-11-28T20:00:00.000Z",
      totalCount: 0,
      items: [],
    };

    vi.spyOn(S3Client.prototype, "send").mockImplementation(
      async (command: unknown) => {
        if (command instanceof GetObjectCommand) {
          return {
            ETag: '"ws-etag-1"',
            Body: createBodyStream(emptyStoriesIndex),
          } as never;
        }
        return { ETag: '"ws-etag-2"' } as never;
      }
    );

    const pub = await publishWebStoryToCdn(
      {
        slug: "story-teste",
        title: "Story Teste",
        description: "Descrição do story",
        status: "published",
        posterPortraitUrl: "https://cdn.applin.com.br/web-stories/story-teste/poster.webp",
        outlinkUrl: "https://applin.com.br/blog/teste",
        slides: [
          {
            id: "s1",
            title: "Slide 1",
            text: "Corpo",
            imageUrl: "https://cdn.applin.com.br/web-stories/story-teste/bg.webp",
            imageAlt: "Fundo",
          },
        ],
        updatedAt: "2026-11-28T21:00:00.000Z",
      },
      { purgeCloudflare: false }
    );

    expect(pub.payloadPath).toBe(
      `web-stories/published/story-teste.${pub.contentHash}.json`
    );
    expect(pub.revisionPath).toMatch(/^web-stories\/revisions\/story-teste\//);

    const mockIndex = {
      schemaVersion: 1,
      generatedAt: "2026-11-28T21:00:00.000Z",
      totalCount: 1,
      items: [
        {
          slug: "story-teste",
          title: "Story Teste",
          description: "Descrição do story",
          status: "published",
          posterPortraitUrl: "https://cdn.applin.com.br/web-stories/story-teste/poster.webp",
          outlinkUrl: "https://applin.com.br/blog/teste",
          updatedAt: "2026-11-28T21:00:00.000Z",
          contentHash: pub.contentHash,
          payloadPath: pub.payloadPath,
        },
      ],
    };

    const mockPayload = {
      schemaVersion: 1,
      contentHash: pub.contentHash,
      slug: "story-teste",
      title: "Story Teste",
      description: "Descrição do story",
      status: "published",
      posterPortraitUrl: "https://cdn.applin.com.br/web-stories/story-teste/poster.webp",
      outlinkUrl: "https://applin.com.br/blog/teste",
      slides: [
        {
          id: "s1",
          title: "Slide 1",
          text: "Corpo",
          imageUrl: "https://cdn.applin.com.br/web-stories/story-teste/bg.webp",
          imageAlt: "Fundo",
        },
      ],
      updatedAt: "2026-11-28T21:00:00.000Z",
    };

    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({ ok: true, json: async () => mockIndex })
        .mockResolvedValueOnce({ ok: true, json: async () => mockIndex })
        .mockResolvedValueOnce({ ok: true, json: async () => mockPayload })
    );

    const idx = await fetchCdnWebStoriesIndex();
    expect(idx?.totalCount).toBe(1);

    const story = await fetchCdnWebStoryBySlug("story-teste");
    expect(story?.slug).toBe("story-teste");
    expect(story?.contentHash).toBe(pub.contentHash);
  });
});
