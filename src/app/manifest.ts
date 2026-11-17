import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Applin Carreiras — Guias Práticos de Currículo e Emprego",
    short_name: "Applin",
    description: "Portal editorial com guias práticos de carreira, modelos de currículo para sistemas ATS e direitos trabalhistas.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#112640",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
      {
        src: "/favicon-32x32.png",
        sizes: "32x32",
        type: "image/png",
      },
      {
        src: "/images/favicon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
