import { describe, expect, it } from "vitest";
import {
  APPLIN_LE_FEED_EPISODES,
  MANDATORY_LEGACY_GUIDS,
  formatRfc822Date,
  generatePodcastRssFeed,
  validateEpisodes,
  type PodcastFeedEpisode,
} from "./podcastFeedGenerator";

describe("podcastFeedGenerator (Universal RSS Feed for Applin Lê)", () => {
  it("formats valid RFC 822 dates correctly", () => {
    const formatted = formatRfc822Date("2026-11-19T17:15:19Z");
    expect(formatted).toBe("Thu, 19 Nov 2026 17:15:19 GMT");

    expect(() => formatRfc822Date("data-invalida")).toThrowError(
      "Data inválida para formato RFC 822"
    );
  });

  it("validates that all mandatory legacy GUIDs are present in the catalog", () => {
    expect(() => validateEpisodes(APPLIN_LE_FEED_EPISODES)).not.toThrow();

    const catalogGuids = APPLIN_LE_FEED_EPISODES.map((ep) => ep.guid);
    expect(catalogGuids).toContain(MANDATORY_LEGACY_GUIDS.EP01_WHATSAPP);
    expect(catalogGuids).toContain(MANDATORY_LEGACY_GUIDS.EP02_50MAIS);
    expect(catalogGuids).toContain(MANDATORY_LEGACY_GUIDS.EP03_AUTONOMO);
  });

  it("throws error if a mandatory legacy GUID is missing", () => {
    const corruptedEpisodes: PodcastFeedEpisode[] = APPLIN_LE_FEED_EPISODES.filter(
      (ep) => ep.guid !== MANDATORY_LEGACY_GUIDS.EP01_WHATSAPP
    );

    expect(() => validateEpisodes(corruptedEpisodes)).toThrowError(
      `GUID legado obrigatório ausente no feed: ${MANDATORY_LEGACY_GUIDS.EP01_WHATSAPP}`
    );
  });

  it("throws error if duplicate GUIDs are detected", () => {
    const duplicatedEpisodes: PodcastFeedEpisode[] = [
      ...APPLIN_LE_FEED_EPISODES,
      { ...APPLIN_LE_FEED_EPISODES[0] },
    ];

    expect(() => validateEpisodes(duplicatedEpisodes)).toThrowError(
      /GUID duplicado detectado no feed/
    );
  });

  it("generates a complete, well-formed RSS 2.0 XML with iTunes elements", () => {
    const xml = generatePodcastRssFeed(APPLIN_LE_FEED_EPISODES);

    // Estrutura XML raiz e namespaces
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain('<rss xmlns:dc="http://purl.org/dc/elements/1.1/"');
    expect(xml).toContain('xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd"');
    expect(xml).toContain('xmlns:atom="http://www.w3.org/2005/Atom"');

    // Metadados do Canal
    expect(xml).toContain(
      "<title><![CDATA[Applin Lê — Carreiras, Currículo e Emprego]]></title>"
    );
    expect(xml).toContain("<link>https://applin.com.br/</link>");
    expect(xml).toContain(
      '<atom:link href="https://cdn.applin.com.br/podcast/feed.xml" rel="self" type="application/rss+xml"/>'
    );
    expect(xml).toContain("<itunes:author>Applin Carreiras</itunes:author>");
    expect(xml).toContain("<itunes:owner>");
    expect(xml).toContain("<itunes:name>Applin Carreiras</itunes:name>");
    expect(xml).toContain("<itunes:email>redacao@applin.com.br</itunes:email>");
    expect(xml).toContain(
      '<itunes:category text="Business">\n\t\t\t<itunes:category text="Careers"/>\n\t\t</itunes:category>'
    );
    expect(xml).toContain(
      '<itunes:image href="https://cdn.applin.com.br/podcast/applin-le-podcast-cover-3000x3000.png"/>'
    );
    expect(xml).toContain("<itunes:explicit>false</itunes:explicit>");

    // Itens
    expect(xml).toContain("<item>");
    expect(xml).toContain("</item>");

    // Verifica presença dos 3 GUIDs legados no XML final
    expect(xml).toContain(
      `<guid isPermaLink="false">${MANDATORY_LEGACY_GUIDS.EP01_WHATSAPP}</guid>`
    );
    expect(xml).toContain(
      `<guid isPermaLink="false">${MANDATORY_LEGACY_GUIDS.EP02_50MAIS}</guid>`
    );
    expect(xml).toContain(
      `<guid isPermaLink="false">${MANDATORY_LEGACY_GUIDS.EP03_AUTONOMO}</guid>`
    );

    // Verifica inclusão dos episódios 04 e 05
    expect(xml).toContain(
      "Currículo para Serviços Gerais e Limpeza: O Que Colocar no Objetivo | Applin Lê"
    );
    expect(xml).toContain(
      "Como Colocar CNH no Currículo: 3 Regras para Não Perder a Vaga | Applin Lê"
    );

    // Verifica integridade das tags de enclosure
    expect(xml).toMatch(
      /<enclosure url="https:\/\/[^"]+" length="\d+" type="audio\/[a-z0-9-]+"\/>/
    );

    // Verifica tags iTunes de episódio
    expect(xml).toContain("<itunes:duration>");
    expect(xml).toContain("<itunes:episodeType>full</itunes:episodeType>");
  });

  it("generates an XML that is strictly well-formed without unescaped ampersands in links", () => {
    const xml = generatePodcastRssFeed(APPLIN_LE_FEED_EPISODES);

    // Verifica que não há nenhum & isolado fora de entidades ou CDATA
    // Remove todo conteúdo dentro de CDATA
    const withoutCdata = xml.replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, "");
    const invalidAmpersands = withoutCdata.match(/&(?!(amp|lt|gt|quot|apos);)/g);
    expect(invalidAmpersands).toBeNull();

    // Valida que os links com UTM usam &amp; no XML
    expect(xml).toContain("utm_source=spotify&amp;utm_medium=podcast");
  });

  it("orders episodes in reverse-chronological order (newest first) for aggregator crawlers", () => {
    const xml = generatePodcastRssFeed(APPLIN_LE_FEED_EPISODES);
    const itemTitles = [...xml.matchAll(/<title><!\[CDATA\[(.*?)\]\]><\/title>/g)]
      .map((m) => m[1])
      .filter((title) => title !== "Applin Lê — Carreiras, Currículo e Emprego");

    // O episódio mais recente deve estar no topo (primeiro <item>)
    expect(itemTitles[0]).toContain("Cuidador de Idosos");
    // O episódio mais antigo deve estar no fim (último <item>)
    expect(itemTitles[itemTitles.length - 1]).toContain("Como Mandar Currículo por WhatsApp");
  });

  it("ensures UTM parameters in episode links point to applin.com.br with valid campaigns", () => {
    for (const ep of APPLIN_LE_FEED_EPISODES) {
      expect(ep.link).toMatch(/^https:\/\/applin\.com\.br\/blog\//);
      expect(ep.link).toContain("utm_source=spotify");
      expect(ep.link).toContain("utm_medium=podcast");
      expect(ep.link).toContain("utm_campaign=applin_le");
      expect(ep.link).toContain("utm_content=");
    }
  });
});
