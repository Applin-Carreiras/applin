import type { Metadata } from "next";
import AjudaClient from "./AjudaClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";
import StructuredData from "@/components/seo/StructuredData";
import ptLocale from "@/i18n/locales/pt.json";

export const metadata: Metadata = buildInstitutionalMetadata("ajuda", "pt");

const pageUrl = "https://applin.com.br/ajuda";

export default function AjudaPage() {
  const faqs = ptLocale.ajuda.faq;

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
              name: "Central de Ajuda | Applin",
              description: "Orientações sobre o acervo editorial do Applin, modelos de currículo e dúvidas frequentes.",
              isPartOf: { "@id": "https://applin.com.br/#website" },
              publisher: { "@id": "https://applin.com.br/#organization" },
            },
            {
              "@type": "FAQPage",
              "@id": `${pageUrl}#faq`,
              isPartOf: { "@id": `${pageUrl}#webpage` },
              mainEntity: faqs.map((f) => ({
                "@type": "Question",
                name: f.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: f.answer,
                },
              })),
            },
          ],
        }}
      />
      <div className="container mx-auto max-w-4xl px-4 pb-24 pt-12 sm:px-6 lg:px-8">
        <AjudaClient />
      </div>
    </>
  );
}
