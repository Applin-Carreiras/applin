import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET } from "./feed.xml/route";

describe("🛡️ RSS Feed 2.0 Hardening & W3C Integrity", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("retorna HTTP 200 com Content-Type application/xml; charset=utf-8 e cache headers", async () => {
    const request = new Request("https://applin.com.br/feed.xml");
    const response = await GET(request);

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toContain("application/xml");
    expect(response.headers.get("Cache-Control")).toContain("max-age=300");
    expect(response.headers.get("Cache-Control")).toContain("stale-while-revalidate=86400");
    expect(response.headers.get("ETag")).toBeDefined();
  });

  it("contém declaração XML e estrutura canônica do canal RSS 2.0", async () => {
    const request = new Request("https://applin.com.br/feed.xml");
    const response = await GET(request);
    const xml = await response.text();

    expect(xml).toMatch(/^<\?xml version="1.0" encoding="utf-8"\?>/);
    expect(xml).toContain('<rss version="2.0"');
    expect(xml).toContain("<channel>");
    expect(xml).toContain("<title>Blog Applin Carreiras</title>");
    expect(xml).toContain("<link>https://applin.com.br/blog</link>");
    expect(xml).toContain("<language>pt-BR</language>");
    expect(xml).toContain('atom:link href="https://applin.com.br/feed.xml" rel="self" type="application/rss+xml"');
    expect(xml).toContain("</channel>");
    expect(xml).toContain("</rss>");
  });

  it("garante que todos os itens possuem tags obrigatórias: title, link, guid, pubDate, description", async () => {
    const request = new Request("https://applin.com.br/feed.xml");
    const response = await GET(request);
    const xml = await response.text();

    const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
    expect(itemMatches.length).toBeGreaterThan(0);

    for (const itemXml of itemMatches) {
      expect(itemXml).toMatch(/<title>[\s\S]*?<\/title>/);
      expect(itemXml).toMatch(/<link>https:\/\/applin\.com\.br\/(?:blog\/[a-z0-9-]+|noticias\/[a-z0-9-]+\/[a-z0-9-]+)<\/link>/);
      expect(itemXml).toMatch(/<guid[\s\S]*?>https:\/\/applin\.com\.br\/(?:blog\/[a-z0-9-]+|noticias\/[a-z0-9-]+\/[a-z0-9-]+)<\/guid>/);
      expect(itemXml).toMatch(/<pubDate>[A-Za-z]{3}, \d{2} [A-Za-z]{3} \d{4} \d{2}:\d{2}:\d{2} GMT<\/pubDate>/);
      expect(itemXml).toMatch(/<description>[\s\S]*?<\/description>/);
    }
  });

  it("suporta ETag e retorna HTTP 304 Not Modified quando If-None-Match coincidir", async () => {
    const req1 = new Request("https://applin.com.br/feed.xml");
    const res1 = await GET(req1);
    const etag = res1.headers.get("ETag");
    expect(etag).toBeTruthy();

    const req2 = new Request("https://applin.com.br/feed.xml", {
      headers: { "if-none-match": etag! },
    });
    const res2 = await GET(req2);
    expect(res2.status).toBe(304);
  });

  it("garante ausência de tags nocivas e sanitização de dados", async () => {
    const request = new Request("https://applin.com.br/feed.xml");
    const response = await GET(request);
    const xml = await response.text();

    expect(xml).not.toContain("<script");
    expect(xml).not.toContain("<iframe");
    // Sem caracteres de controle nulos ou proibidos em XML 1.0
    expect(/[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(xml)).toBe(false);
  });
});
