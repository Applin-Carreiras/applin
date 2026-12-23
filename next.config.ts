import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getSeoRedirects } from "./src/lib/seo/redirects";

const configDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  output: "standalone",
  turbopack: { root: path.resolve(configDir) },
  onDemandEntries: {
    // Libera páginas inativas da memória mais rápido em sessões longas de `next dev`
    maxInactiveAge: 30 * 1000,
    pagesBufferLength: 3,
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "radix-ui"],
  },
  images: {
    unoptimized: process.env.CLOUDFLARE_BUILD === "1",
    contentDispositionType: "inline",
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.applin.com.br",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "applin.com.br",
        pathname: "/**",
      },
    ],
  },
  async headers() {
    return [
      ...(process.env.NEXT_PUBLIC_APP_ENV === "staging"
        ? [
            {
              source: "/:path*",
              headers: [
                { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
              ],
            },
          ]
        : []),
      {
        source: "/robots.txt",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/_next/static/media/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/feed.xml",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        source: "/opengraph-image",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        source: "/:path*/opengraph-image",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
      {
        source: "/favicon.ico",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
  async redirects() {
    return [
      ...getSeoRedirects(),
      { source: "/artigo/:slug*", destination: "/blog/:slug*", permanent: true },
      { source: "/artigos/:slug*", destination: "/blog/:slug*", permanent: true },
      { source: "/blog/curriculo/:path*", destination: "/?categoria=curriculo", permanent: true },
      { source: "/blog/carreira/:path*", destination: "/?categoria=carreira", permanent: true },
      { source: "/blog/emprego/:path*", destination: "/?categoria=emprego", permanent: true },
      { source: "/blog/profissoes/:path*", destination: "/?categoria=profissoes", permanent: true },
      { source: "/blog/mercado-de-trabalho/:path*", destination: "/?categoria=mercado-de-trabalho", permanent: true },
      { source: "/sitemap-news.xml", destination: "/news-sitemap.xml", permanent: true },
      { source: "/servicos", destination: "/servicos/analisar-curriculo", permanent: false },
      { source: "/analise", destination: "/servicos/analisar-curriculo", permanent: true },
    ];
  },
  async rewrites() {
    if (process.env.NODE_ENV !== "development") {
      return [];
    }
    const target = (
      process.env.FUNNEL_DEV_PROXY_TARGET?.trim() ||
      "https://funil-staging.applin.com.br"
    ).replace(/\/+$/, "");
    return [
      {
        source: "/api/funil/:path*",
        destination: `${target}/api/funil/:path*`,
      },
    ];
  },
};

export default nextConfig;
