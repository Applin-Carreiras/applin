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
      { source: "/curriculo-programador-junior", destination: "/blog/curriculo-ats-o-que-e", permanent: true },
      { source: "/curriculo-para-estagio", destination: "/blog/curriculo-simples-pronto", permanent: true },
      { source: "/curriculo-primeiro-emprego", destination: "/blog/curriculo-simples-pronto", permanent: true },
      { source: "/curriculo-transicao-de-carreira", destination: "/blog/curriculo-para-transicao-de-carreira", permanent: true },
      { source: "/curriculo-em-ingles", destination: "/blog/curriculo-simples-pronto", permanent: true },
      { source: "/noticias", destination: "/blog", permanent: true },
      { source: "/noticias/:slug*", destination: "/blog/:slug*", permanent: true },
      // Hubs legados unificados para /blog?categoria=... (Issues #137 e #140)
      { source: "/blog/curriculo", destination: "/blog?categoria=curriculo", permanent: true },
      { source: "/blog/curriculo/:path*", destination: "/blog?categoria=curriculo", permanent: true },
      { source: "/blog/carreira", destination: "/blog?categoria=carreira", permanent: true },
      { source: "/blog/carreira/:path*", destination: "/blog?categoria=carreira", permanent: true },
      { source: "/blog/emprego", destination: "/blog?categoria=emprego", permanent: true },
      { source: "/blog/emprego/:path*", destination: "/blog?categoria=emprego", permanent: true },
      { source: "/blog/profissoes", destination: "/blog?categoria=profissoes", permanent: true },
      { source: "/blog/profissoes/:path*", destination: "/blog?categoria=profissoes", permanent: true },
      { source: "/blog/mercado-de-trabalho", destination: "/blog?categoria=mercado-de-trabalho", permanent: true },
      { source: "/blog/mercado-de-trabalho/:path*", destination: "/blog?categoria=mercado-de-trabalho", permanent: true },
      { source: "/sitemap-news.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/recursos-gratuitos", destination: "/blog", permanent: true },
      { source: "/servicos", destination: "/", permanent: true },
      { source: "/servicos/:path*", destination: "/", permanent: true },
      { source: "/reembolso", destination: "/termos", permanent: true },
    ];
  },
};

export default nextConfig;
