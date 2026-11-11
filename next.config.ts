import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getSeoRedirects } from "./src/lib/seo/redirects";

const configDir = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  output: "standalone",
  turbopack: { root: path.resolve(configDir) },
  images: {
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
  async redirects() {
    return [
      ...getSeoRedirects(),
      { source: "/noticias", destination: "/", permanent: true },
      { source: "/noticias/:slug*", destination: "/blog/:slug*", permanent: true },
      { source: "/artigo/:slug*", destination: "/blog/:slug*", permanent: true },
      { source: "/artigos/:slug*", destination: "/blog/:slug*", permanent: true },
      { source: "/blog/curriculo/:path*", destination: "/?categoria=curriculo", permanent: true },
      { source: "/blog/carreira/:path*", destination: "/?categoria=carreira", permanent: true },
      { source: "/blog/emprego/:path*", destination: "/?categoria=emprego", permanent: true },
      { source: "/blog/profissoes/:path*", destination: "/?categoria=profissoes", permanent: true },
      { source: "/blog/mercado-de-trabalho/:path*", destination: "/?categoria=mercado-de-trabalho", permanent: true },
      { source: "/sitemap-news.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/servicos", destination: "/", permanent: true },
      { source: "/servicos/:path*", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
