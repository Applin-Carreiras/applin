import type { Metadata } from "next";
import PrivacidadeClient from "./PrivacidadeClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";
import StructuredData from "@/components/seo/StructuredData";

export const metadata: Metadata = buildInstitutionalMetadata("privacidade", "pt");

const pageUrl = "https://applin.com.br/privacidade";

export default function PrivacidadePage() {
  return (
    <>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": `${pageUrl}#webpage`,
          url: pageUrl,
          name: "Política de Privacidade | Applin",
          description: "Política de Privacidade do Applin. Saiba como tratamos seus dados pessoais, respeitamos a LGPD e garantimos transparência e segurança.",
          isPartOf: { "@id": "https://applin.com.br/#website" },
          publisher: { "@id": "https://applin.com.br/#organization" },
        }}
      />
      <div className="container mx-auto max-w-4xl px-4 pb-24 pt-12 sm:px-6 lg:px-8">
        <PrivacidadeClient />
      </div>
    </>
  );
}
