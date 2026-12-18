import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  // Blindagem SEO: ambiente de homologação (dev.applin.com.br) nunca deve ser indexado
  if (process.env.NEXT_PUBLIC_APP_ENV === "staging") {
    return {
      rules: [
        {
          userAgent: "*",
          disallow: "/",
        },
      ],
    };
  }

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
