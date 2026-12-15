import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/checkout/", "/v1/", "/drafts/", "/*/opengraph-image"],
      },
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "Bravebot",
          "OAI-SearchBot",
          "GPTBot",
          "PerplexityBot",
          "ClaudeBot",
          "Claude-SearchBot",
          "Claude-User",
        ],
        allow: "/",
        disallow: ["/api/", "/checkout/", "/v1/", "/drafts/", "/*/opengraph-image"],
      },
    ],
    sitemap: [
      "https://applin.com.br/sitemap.xml",
      "https://applin.com.br/news-sitemap.xml",
    ],
  };
}
