import type { Metadata } from "next";
import type { RouteUiLanguage } from "./route-locale";
import {
  INSTITUTIONAL_ROUTE_MAP,
  type InstitutionalRouteId,
} from "./institutional-routes";

const ogImage = {
  url: "https://applin.com.br/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Applin Carreiras — Guias Práticos de Currículo e Emprego",
};

interface InstitutionalContent {
  title: string;
  description: string;
  keywords?: string[];
}

const INSTITUTIONAL_METADATA_MAP: Record<string, Record<string, InstitutionalContent>> = {
  home: {
    pt: {
      title: "Applin Carreiras — Guias Práticos de Currículo e Emprego",
      description:
        "Modelos práticos de currículo, mensagens para WhatsApp e orientações para profissionais maduros, autônomos e ofícios essenciais.",
      keywords: ["guias de currículo", "currículo ats", "mercado de trabalho", "modelos de currículo", "applin", "applin carreiras"],
    },
  },
  ajuda: {
    pt: {
      title: "Central de Ajuda | Applin",
      description:
        "Central de Ajuda do Applin: orientações sobre o acervo editorial, modelos gratuitos de currículo, compatibilidade com sistemas ATS e contato com a equipe.",
    },
  },
  termos: {
    pt: {
      title: "Termos de Uso | Applin",
      description:
        "Termos de Uso do Applin. Diretrizes para consulta e uso pessoal e educativo do acervo de guias, modelos e artigos editoriais do portal.",
    },
  },
  privacidade: {
    pt: {
      title: "Política de Privacidade | Applin",
      description:
        "Política de Privacidade do Applin. Saiba como tratamos seus dados pessoais, respeitamos a LGPD e garantimos transparência e segurança.",
    },
  },
  reembolso: {
    pt: {
      title: "Transparência Editorial e Gratuidade | Applin",
      description:
        "Transparência editorial do Applin. Todos os conteúdos, guias e modelos disponibilizados no portal são 100% gratuitos e de livre acesso.",
    },
  },
};

export function buildInstitutionalMetadata(routeId: InstitutionalRouteId, locale: RouteUiLanguage): Metadata {
  const content = INSTITUTIONAL_METADATA_MAP[routeId][locale];
  const canonicalPath = INSTITUTIONAL_ROUTE_MAP[routeId].pt;
  // Next.js resolves "/" against metadataBase as "https://applin.com.br" (no trailing
  // slash). Use the absolute URL explicitly so the canonical is consistent with the
  // sitemap and other absolute URLs across the site.
  const canonicalUrl = `https://applin.com.br${canonicalPath}`;

  return {
    metadataBase: new URL("https://applin.com.br"),
    title: content.title,
    description: content.description,
    ...(content.keywords ? { keywords: content.keywords } : {}),
    alternates: {
      canonical: canonicalUrl,
      types: {
        "application/rss+xml": "https://applin.com.br/feed.xml",
      },
    },
    robots: {
      index: true,
      follow: true,
    },
    openGraph: {
      title: content.title,
      description: content.description,
      url: canonicalUrl,
      type: "website",
      siteName: "Applin Carreiras",
      locale: "pt_BR",
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: content.title,
      description: content.description,
      images: [ogImage],
    },
  };
}
