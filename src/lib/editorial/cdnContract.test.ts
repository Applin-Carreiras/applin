import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { CDN_BASE_URL } from "../aws/s3";
import { CLUSTER_TO_HUB } from "./hubs";
import {
  EDITORIAL_CDN_DRAFTS_PREFIX,
  EDITORIAL_CDN_INBOX_PREFIX,
  EDITORIAL_CDN_INDEX_KEY,
  EDITORIAL_CDN_PUBLISHED_PREFIX,
  EDITORIAL_CDN_REVISIONS_PREFIX,
  MOST_READ_CDN_KEY,
  WEB_STORIES_CDN_INDEX_KEY,
  WEB_STORIES_CDN_PUBLISHED_PREFIX,
  WEB_STORIES_CDN_REVISIONS_PREFIX,
  computeContentHash,
  type EditorialCdnArticlePayload,
  type EditorialCdnIndex,
  type EditorialCdnIndexEntry,
  type MostReadCdnPayload,
  type WebStoryCdnIndex,
  type WebStoryCdnIndexEntry,
} from "./cdnStore";

const contract = JSON.parse(
  readFileSync(resolve(process.cwd(), "contracts/editorial-cdn.contract.json"), "utf8"),
);

function assertRequiredKeys(obj: Record<string, unknown>, requiredKeys: string[]) {
  for (const key of requiredKeys) {
    expect(obj, `Campo obrigatório ausente no contrato: ${key}`).toHaveProperty(key);
    expect(obj[key], `Campo obrigatório undefined no contrato: ${key}`).not.toBeUndefined();
  }
}

describe("Contrato Compartilhado CDN Editorial (contracts/editorial-cdn.contract.json)", () => {
  it("mantém schemaVersion = 1 e CDN_BASE_URL alinhado com o contrato", () => {
    expect(contract.schemaVersion).toBe(1);
    expect(CDN_BASE_URL).toBe(contract.cdnBaseUrl);
  });

  it("mantém todas as chaves e prefixos S3 do cdnStore sincronizados com o contrato", () => {
    expect(EDITORIAL_CDN_INDEX_KEY).toBe(contract.s3Keys.editorialIndex);
    expect(EDITORIAL_CDN_PUBLISHED_PREFIX).toBe(contract.s3Keys.editorialPublishedPrefix);
    expect(EDITORIAL_CDN_REVISIONS_PREFIX).toBe(contract.s3Keys.editorialRevisionsPrefix);
    expect(EDITORIAL_CDN_DRAFTS_PREFIX).toBe(contract.s3Keys.editorialDraftsPrefix);
    expect(EDITORIAL_CDN_INBOX_PREFIX).toBe(contract.s3Keys.editorialInboxPrefix);
    expect(MOST_READ_CDN_KEY).toBe(contract.s3Keys.editorialMostRead);
    expect(WEB_STORIES_CDN_INDEX_KEY).toBe(contract.s3Keys.webStoriesIndex);
    expect(WEB_STORIES_CDN_PUBLISHED_PREFIX).toBe(contract.s3Keys.webStoriesPublishedPrefix);
    expect(WEB_STORIES_CDN_REVISIONS_PREFIX).toBe(contract.s3Keys.webStoriesRevisionsPrefix);
  });

  it("valida payloads de EditorialCdnIndex, EditorialCdnIndexEntry e EditorialCdnArticlePayload contra o contrato", () => {
    const payload: EditorialCdnArticlePayload = {
      schemaVersion: 1,
      contentHash: computeContentHash({ slug: "guia-teste", title: "Guia Teste" }),
      slug: "guia-teste",
      title: "Guia Teste",
      status: "published",
      type: "guide",
    };

    const entry: EditorialCdnIndexEntry = {
      id: "art-1",
      slug: payload.slug,
      type: "guide",
      status: "published",
      cluster: "curriculo",
      category: "Currículo",
      title: payload.title,
      updatedAt: "2026-11-29T12:00:00.000Z",
      outboundLinks: [],
      contentHash: payload.contentHash,
      payloadPath: `${EDITORIAL_CDN_PUBLISHED_PREFIX}/${payload.slug}.${payload.contentHash}.json`,
    };

    const index: EditorialCdnIndex = {
      schemaVersion: 1,
      generatedAt: "2026-11-29T12:00:00.000Z",
      totalCount: 1,
      items: [entry],
    };

    assertRequiredKeys(payload as unknown as Record<string, unknown>, contract.entities.EditorialCdnArticlePayload.required);
    assertRequiredKeys(entry as unknown as Record<string, unknown>, contract.entities.EditorialCdnIndexEntry.required);
    assertRequiredKeys(index as unknown as Record<string, unknown>, contract.entities.EditorialCdnIndex.required);
    expect(contract.entities.EditorialCdnIndexEntry.enumValues.type).toContain(entry.type);
    expect(contract.entities.EditorialCdnIndexEntry.enumValues.status).toContain(entry.status);
  });

  it("valida MostReadCdnPayload e WebStoryCdnIndex contra o contrato", () => {
    const mostRead: MostReadCdnPayload = {
      schemaVersion: 1,
      slugs: ["guia-teste"],
      updatedAt: "2026-11-29T12:00:00.000Z",
      source: "gsc",
    };
    assertRequiredKeys(mostRead as unknown as Record<string, unknown>, contract.entities.MostReadCdnPayload.required);

    const wsEntry: WebStoryCdnIndexEntry = {
      slug: "story-teste",
      title: "Story Teste",
      description: "Descrição",
      status: "published",
      posterPortraitUrl: "https://cdn.applin.com.br/media/story.webp",
      outlinkUrl: "https://applin.com.br/blog/guia-teste",
      updatedAt: "2026-11-29T12:00:00.000Z",
      contentHash: "12345678",
      payloadPath: `${WEB_STORIES_CDN_PUBLISHED_PREFIX}/story-teste.12345678.json`,
    };
    const wsIndex: WebStoryCdnIndex = {
      schemaVersion: 1,
      generatedAt: "2026-11-29T12:00:00.000Z",
      totalCount: 1,
      items: [wsEntry],
    };

    assertRequiredKeys(wsEntry as unknown as Record<string, unknown>, contract.entities.WebStoryCdnIndexEntry.required);
    assertRequiredKeys(wsIndex as unknown as Record<string, unknown>, contract.entities.WebStoryCdnIndex.required);
  });

  it("mantém todos os clusters da taxonomia P9 mapeados em CLUSTER_TO_HUB", () => {
    const contractClusters: string[] = contract.taxonomy.clusters;
    expect(Object.keys(CLUSTER_TO_HUB).sort()).toEqual([...contractClusters].sort());
    for (const cluster of contractClusters) {
      expect(contract.taxonomy.sections).toContain(contract.taxonomy.clusterToSection[cluster]);
    }
  });
});
