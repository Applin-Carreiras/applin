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
      { source: "/curriculos", destination: "/", permanent: true },
      { source: "/curriculos/login", destination: "/", permanent: true },
      { source: "/curriculos/cadastro", destination: "/", permanent: true },
      { source: "/curriculo-ats-gupy", destination: "/blog/como-passar-na-gupy-dicas-curriculo", permanent: true },
      { source: "/curriculo-transicao-de-carreira", destination: "/blog/curriculo-para-transicao-de-carreira", permanent: true },
      { source: "/noticias", destination: "/", permanent: true },
      { source: "/noticias/:slug*", destination: "/blog/:slug*", permanent: true },
      // Consolidação editorial: /blog, /artigo e /artigos unificados na Home (/)
      { source: "/blog", destination: "/", permanent: true },
      { source: "/artigo", destination: "/", permanent: true },
      { source: "/artigos", destination: "/", permanent: true },
      { source: "/artigo/:slug*", destination: "/blog/:slug*", permanent: true },
      { source: "/artigos/:slug*", destination: "/blog/:slug*", permanent: true },
      // Hubs legados unificados para /?categoria=...
      { source: "/blog/curriculo", destination: "/?categoria=curriculo", permanent: true },
      { source: "/blog/curriculo/:path*", destination: "/?categoria=curriculo", permanent: true },
      { source: "/blog/carreira", destination: "/?categoria=carreira", permanent: true },
      { source: "/blog/carreira/:path*", destination: "/?categoria=carreira", permanent: true },
      { source: "/blog/emprego", destination: "/?categoria=emprego", permanent: true },
      { source: "/blog/emprego/:path*", destination: "/?categoria=emprego", permanent: true },
      { source: "/blog/profissoes", destination: "/?categoria=profissoes", permanent: true },
      { source: "/blog/profissoes/:path*", destination: "/?categoria=profissoes", permanent: true },
      { source: "/blog/mercado-de-trabalho", destination: "/?categoria=mercado-de-trabalho", permanent: true },
      { source: "/blog/mercado-de-trabalho/:path*", destination: "/?categoria=mercado-de-trabalho", permanent: true },
      { source: "/sitemap-news.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/recursos-gratuitos", destination: "/", permanent: true },
      { source: "/servicos", destination: "/", permanent: true },
      { source: "/servicos/:path*", destination: "/", permanent: true },
      { source: "/reembolso", destination: "/termos", permanent: true },
    ];
  },
};

export default nextConfig;
