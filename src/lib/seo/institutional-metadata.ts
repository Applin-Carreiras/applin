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
  alt: "Applin - AI Resume Builder & ATS Score",
};

interface InstitutionalContent {
  title: string;
  description: string;
  keywords?: string[];
}

const INSTITUTIONAL_METADATA_MAP: Record<string, Record<string, InstitutionalContent>> = {
  home: {
    pt: {
      title: "Applin — Currículo com IA para a Vaga que Você Quer",
      description:
        "Adapte seu currículo para cada vaga com inteligência artificial. Gere uma versão otimizada, veja seu score ATS e baixe em PDF ou DOCX.",
      keywords: ["currículo com ia", "currículo profissional", "score ats", "applin"],
    },
  },
  ajuda: {
    pt: {
      title: "Central de Ajuda e Dúvidas Frequentes | Applin",
      description:
        "Central de Ajuda da Applin: tire dúvidas sobre o gerador de currículo com IA, cálculo do score ATS, download em PDF/DOCX e segurança dos seus dados.",
    },
  },
  termos: {
    pt: {
      title: "Termos de Uso | Applin",
      description:
        "Consulte os Termos de Uso da Applin. Conheça as condições gerais, direitos, responsabilidades e diretrizes de uso do gerador de currículos com IA.",
    },
  },
  privacidade: {
    pt: {
      title: "Política de Privacidade | Applin",
      description:
        "Conheça a Política de Privacidade da Applin. Saiba como tratamos seus dados pessoais, respeitamos a LGPD e protegemos suas informações de currículo.",
    },
  },
  reembolso: {
    pt: {
      title: "Política de Reembolso | Applin",
      description:
        "Conheça a Política de Reembolso da Applin. Entenda os prazos, critérios e a garantia incondicional de 7 dias para assinaturas e serviços do portal.",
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
      siteName: "Applin",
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
