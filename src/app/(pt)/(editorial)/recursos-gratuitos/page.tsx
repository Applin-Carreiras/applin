import type { Metadata } from "next";
import FreeResourcesClient from "@/components/editorial/FreeResourcesClient";
import StructuredData from "@/components/seo/StructuredData";

const pageUrl = "https://applin.com.br/recursos-gratuitos";
const title = "Modelos de Currículo DOCX e Checklist ATS Gratuitos | Applin";
const description =
  "Receba modelos de currículo profissionais em .docx otimizados para ATS e guias práticos enviados diretamente para o seu e-mail de forma 100% gratuita.";

export const metadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title,
  description,
  alternates: { canonical: pageUrl },
  openGraph: {
    title,
    description,
    url: pageUrl,
    type: "website",
    siteName: "Applin",
    locale: "pt_BR",
    images: [
      {
        url: "https://applin.com.br/opengraph-image",
        width: 1200,
        height: 630,
        alt: title,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://applin.com.br/opengraph-image"],
  },
  robots: { index: true, follow: true },
};

export default function FreeResourcesPage() {
  return (
    <>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebPage",
              "@id": `${pageUrl}#webpage`,
              url: pageUrl,
              name: title,
              description,
              isPartOf: { "@id": "https://applin.com.br/#website" },
              publisher: { "@id": "https://applin.com.br/#organization" },
              breadcrumb: {
                "@type": "BreadcrumbList",
                itemListElement: [
                  {
                    "@type": "ListItem",
                    position: 1,
                    name: "Início",
                    item: "https://applin.com.br",
                  },
                  {
                    "@type": "ListItem",
                    position: 2,
                    name: "Recursos Gratuitos",
                    item: pageUrl,
                  },
                ],
              },
            },
          ],
        }}
      />
      <FreeResourcesClient />
    </>
  );
}
